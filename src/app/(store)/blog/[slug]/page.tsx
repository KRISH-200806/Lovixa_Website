import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { getBlogPostBySlug, getBlogPosts, getRelatedBlogPosts } from '@/lib/cms/blog'
import { getBlogSettingsData } from '@/lib/cms/layout'
import { resolveBlogPostCta } from '@/lib/cms/blog-settings-defaults'
import { getStorefrontProducts, getStorefrontSEOSettings } from '@/lib/cms/products'
import { getStoreSettings } from '@/lib/cms/queries'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { BlogShareButtons } from '@/components/blog/BlogShareButtons'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { JsonLd } from '@/lib/seo/jsonld'
import { buildPageMetadata } from '@/lib/seo-meta'
import { getMediaUrl } from '@/utils/getMediaUrl'
import { DEFAULT_LOGO_PATH, buildCanonicalUrl } from '@/lib/seo-constants'
import {
  generateBlogPostingJsonLd,
  generateBreadcrumbJsonLd,
  generateFaqJsonLd,
  generateHowToJsonLd,
} from '@/lib/seo/schema'

export const revalidate = 300
export const dynamicParams = true

export async function generateStaticParams() {
  const result = await getBlogPosts({ limit: 500 })
  return result.docs
    .filter((post) => post.status === 'published' && post.isPublished === true && Boolean(post.slug))
    .map((post) => ({ slug: post.slug }))
}

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const [post, seoSettings] = await Promise.all([
    getBlogPostBySlug(slug),
    getStorefrontSEOSettings(),
  ])

  if (!post) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    }
  }

  const title = post.seo?.metaTitle?.trim() || `${post.title} | LOVIXA COSMETIC`
  const description = post.seo?.metaDescription?.trim() || post.excerpt || post.title

  const ogImageUrl =
    (typeof post.seo?.ogImage === 'object' && post.seo?.ogImage?.url) ||
    (typeof post.featuredImage === 'object' && post.featuredImage?.url) ||
    post.featuredImageUrl ||
    '/images/lovixa-og.jpg'

  return buildPageMetadata({
    title,
    description,
    path: `/blog/${slug}`,
    customCanonical: post.seo?.canonicalUrl,
    baseUrlOverride: seoSettings.canonicalBaseUrl,
    keywords: post.seo?.focusKeywords || post.tags?.map((t) => t.tag).join(', '),
    image: ogImageUrl,
    imageAlt: post.featuredImageAlt || post.title,
    ogTitle: post.seo?.ogTitle,
    ogDescription: post.seo?.ogDescription,
    ogType: 'article',
    twitterCard: post.seo?.twitterCard || 'summary_large_image',
    noIndex: Boolean(post.seo?.noIndex),
    publishedTime: post.publishedAt || post.createdAt,
    modifiedTime: post.updatedAt || post.publishedAt || post.createdAt,
    authors: [post.author || 'LOVIXA Botanical Research Team'],
    tags: post.tags?.map((t) => t.tag),
  })
}

async function RelatedArticlesSection({ slug, category }: { slug: string; category?: string }) {
  const relatedPosts = await getRelatedBlogPosts(slug, category, 3)
  if (!relatedPosts || relatedPosts.length === 0) return null

  return (
    <section className="space-y-6 pt-6 border-t border-[#E8C4D4]/60">
      <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2B1822]">
        Related Hair Wellness Articles
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {relatedPosts.map((rel) => {
          const relImage =
            getMediaUrl(rel.featuredImage, 'card') ||
            rel.featuredImageUrl ||
            '/images/lovixa-hero.jpg'

          return (
            <Link
              key={rel.id}
              href={`/blog/${rel.slug}`}
              className="bg-white rounded-2xl border border-[#E8C4D4]/60 overflow-hidden shadow-2xs hover:shadow-md transition-all group flex flex-col"
            >
              <div className="relative aspect-square overflow-hidden bg-[#FBF6F8]">
                <Image
                  src={relImage}
                  alt={rel.featuredImageAlt || rel.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <span className="text-[10px] font-bold text-[#6B2D5C] uppercase tracking-wider">
                  {rel.category}
                </span>
                <h3 className="text-sm font-bold font-serif text-[#2B1822] line-clamp-2 group-hover:text-[#6B2D5C] transition-colors">
                  {rel.title}
                </h3>
                <span className="text-[11px] font-bold text-[#6B2D5C] flex items-center gap-1 pt-2">
                  <span>Read More</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default async function BlogPostDetailPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const [post, seoSettings] = await Promise.all([
    getBlogPostBySlug(slug),
    getStorefrontSEOSettings(),
  ])

  if (!post) {
    notFound()
  }

  const [featuredProducts, blogSettings, storeSettings] = await Promise.all([
    getStorefrontProducts({ limit: 3 }),
    getBlogSettingsData(),
    getStoreSettings(),
  ])
  const typedBranding = ((storeSettings || {}) as {
    branding?: { logo?: { url?: string | null } | string | null; logoUrl?: string | null } | null
  }).branding
  const cmsLogoUrl =
    (typedBranding?.logo &&
    typeof typedBranding.logo === 'object' &&
    typeof typedBranding.logo.url === 'string'
      ? typedBranding.logo.url
      : null) ||
    typedBranding?.logoUrl ||
    DEFAULT_LOGO_PATH
  const postCta = resolveBlogPostCta(post.ctaOverride, blogSettings.postCta)

  const coverImage =
    getMediaUrl(post.featuredImage, 'card') ||
    post.featuredImageUrl ||
    '/images/lovixa-hero.jpg'

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    : post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
      : 'LOVIXA Journal'

  const articleUrl = buildCanonicalUrl(`/blog/${slug}`, post.seo?.canonicalUrl, seoSettings.canonicalBaseUrl)

  const articleSchema = generateBlogPostingJsonLd({
    headline: post.title,
    description: post.excerpt,
    url: articleUrl,
    image: coverImage,
    logo: cmsLogoUrl,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    authorName: post.author || 'LOVIXA Botanical Research Team',
    keywords: post.tags?.map((t) => t.tag),
    articleSection: post.category,
  })

  const breadcrumbSchema = generateBreadcrumbJsonLd([
    { name: 'Home', item: '/' },
    { name: 'Journal', item: '/blog' },
    { name: post.title, item: articleUrl },
  ])

  const faqSchema =
    post.faqSection && post.faqSection.length > 0
      ? generateFaqJsonLd(post.faqSection)
      : null

  const howToSteps = Array.isArray(post.howToSteps)
    ? post.howToSteps
        .map((s) => ({ name: s.name, text: s.instruction }))
        .filter((s) => Boolean(s.text))
    : []
  const howToSchema =
    howToSteps.length >= 2
      ? generateHowToJsonLd({
          name: post.title,
          description: post.excerpt,
          url: articleUrl,
          image: coverImage,
          steps: howToSteps,
        })
      : null

  return (
    <>
      <JsonLd data={[articleSchema, breadcrumbSchema, faqSchema, howToSchema]} />

      <article className="bg-[#FBF6F8] min-h-[75vh] py-6 sm:py-10 text-[#2B1822]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Breadcrumbs Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-[#2B1822]/75 flex-wrap">
            <Link href="/" className="hover:text-[#6B2D5C] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#6B2D5C] flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Journal</span>
            </Link>
            <span>/</span>
            <span className="text-[#6B2D5C] font-semibold">{post.category}</span>
          </nav>

          {/* Article Header */}
          <header className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8C4D4]/30 border border-[#E8C4D4]/60 text-xs font-bold text-[#6B2D5C] uppercase tracking-wider font-sans">
              <span>{post.category}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#2B1822] leading-tight">
              {post.h1Title || post.title}
            </h1>

            <p className="text-base sm:text-lg text-[#2B1822]/80 leading-relaxed font-sans">
              {post.excerpt}
            </p>

            {/* Author, Date, Reading Time Metadata Bar */}
            <div className="pt-2 pb-4 border-b border-[#E8C4D4]/50 flex flex-wrap items-center justify-between gap-4 text-xs font-sans text-[#2B1822]/70">
              <div className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1.5 font-medium text-[#2B1822]">
                  <User className="w-3.5 h-3.5 text-[#6B2D5C]" />
                  <span>{post.author || 'LOVIXA Botanical Team'}</span>
                </span>
                <span>•</span>
                <time dateTime={post.publishedAt || post.createdAt} className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#6B2D5C]" />
                  <span>{formattedDate}</span>
                </time>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#6B2D5C]" />
                  <span>{post.readTime || '4 min read'}</span>
                </span>
                {(post.updatedAt || post.publishedAt || post.createdAt) && (
                  <>
                    <span>•</span>
                    <LastUpdatedStamp date={post.updatedAt || post.publishedAt || post.createdAt} />
                  </>
                )}
              </div>

              {/* Share Component */}
              <BlogShareButtons url={articleUrl} title={post.title} />
            </div>
          </header>

          {/* Featured Cover Image */}
          <div className="relative w-full max-w-xl mx-auto aspect-square rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E8C4D4]/60 shadow-sm bg-[#F9EFF4]">
            <Image
              src={coverImage}
              alt={post.featuredImageAlt || post.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 576px"
            />
          </div>

          {/* Article Content */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-10 shadow-xs prose prose-stone max-w-none font-sans leading-relaxed text-[#2B1822]">
            {post.content ? (
              <RichText data={post.content} />
            ) : (
              <p className="text-sm text-[#2B1822]/70">No content available.</p>
            )}
          </div>

          {/* Article Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="pt-4 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#2B1822]/70 uppercase tracking-wider mr-2 font-sans">
                Tags:
              </span>
              {post.tags.map((t, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-white border border-[#E8C4D4]/60 text-xs font-medium text-[#6B2D5C] font-sans"
                >
                  #{t.tag}
                </span>
              ))}
            </div>
          )}

          {/* Internal Links to Relevant LOVIXA Products */}
          {featuredProducts.length > 0 && (
            <section aria-labelledby="blog-shop-essentials" className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B2D5C]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {postCta.eyebrow}
                  </span>
                  <h2 id="blog-shop-essentials" className="text-lg sm:text-xl font-bold font-sans text-[#2B1822] mt-0.5">
                    {postCta.heading}
                  </h2>
                  {postCta.text && (
                    <p className="text-xs text-[#2B1822]/70 font-sans mt-1">{postCta.text}</p>
                  )}
                </div>
                <Link
                  href={postCta.buttonLink}
                  className="text-xs font-bold text-[#6B2D5C] hover:underline flex items-center gap-1"
                >
                  <span>{postCta.buttonLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {featuredProducts.map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#FBF6F8] border border-[#E8C4D4]/60 hover:border-[#6B2D5C]/50 transition-all group"
                  >
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#E8C4D4]/50 shrink-0">
                      <Image
                        src={prod.image || '/images/lovixa-duo.jpg'}
                        alt={prod.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-[#2B1822] group-hover:text-[#6B2D5C] line-clamp-2">
                        {prod.title}
                      </h3>
                      <span className="text-[11px] font-semibold text-[#6B2D5C] block mt-0.5">
                        View Product →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Optional FAQ Section */}
          {post.faqSection && post.faqSection.length > 0 && (
            <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8C4D4]/60 p-6 sm:p-8 shadow-xs space-y-4">
              <h2 className="text-xl font-bold font-sans text-[#2B1822]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3 pt-2">
                {post.faqSection.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FBF6F8] border border-[#E8C4D4]/50 space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-[#2B1822] font-sans">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2B1822]/75 font-sans leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Bottom Share Bar */}
          <div className="p-6 rounded-2xl bg-[#E8C4D4]/20 border border-[#E8C4D4]/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#2B1822] font-sans">
                {postCta.shareHeading}
              </h2>
              <p className="text-xs text-[#2B1822]/70 font-sans mt-0.5">
                {postCta.shareText}
              </p>
            </div>
            <BlogShareButtons url={articleUrl} title={post.title} />
          </div>

          {/* Related Articles (streamed below primary article & 404 boundary) */}
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="pt-6 border-t border-[#E8C4D4]/60 min-h-[320px] grid grid-cols-1 sm:grid-cols-3 gap-6"
              >
                <div className="rounded-2xl bg-[#FAF3F6] animate-pulse aspect-square" />
                <div className="rounded-2xl bg-[#FAF3F6] animate-pulse aspect-square hidden sm:block" />
                <div className="rounded-2xl bg-[#FAF3F6] animate-pulse aspect-square hidden sm:block" />
              </div>
            }
          >
            <RelatedArticlesSection slug={slug} category={post.category} />
          </Suspense>
        </div>
      </article>
    </>
  )
}
