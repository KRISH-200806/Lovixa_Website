import type { Metadata } from 'next'
import Script from 'next/script'
import { Outfit } from 'next/font/google'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { StoreSettingsProvider, type StoreSettingsData } from '@/components/providers/StoreSettingsProvider'
import { LayoutChromeProvider } from '@/components/providers/LayoutChromeProvider'
import { AuthProvider } from '@/components/providers/AuthProvider'
import { AuthModal } from '@/components/auth/AuthModal'
import { QuickViewModal } from '@/components/products/QuickViewModal'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { getStorefrontProducts, getStorefrontSEOSettings } from '@/lib/cms/products'
import { getStoreSettings } from '@/lib/cms/queries'
import {
  getAnnouncementBarData,
  getFooterData,
  getHeaderData,
  getUiCopyData,
  type LayoutSearchProduct,
} from '@/lib/cms/layout'
import {
  DEFAULT_HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  getCanonicalBaseUrl,
} from '@/lib/seo-constants'
import '../globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalBaseUrl()),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_HOME_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME, url: getCanonicalBaseUrl() }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: [{ url: '/favicon.ico' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [seo, storeSettings, announcementBar, headerData, footerData, uiCopyData, catalogProducts] =
    await Promise.all([
      getStorefrontSEOSettings(),
      getStoreSettings(),
      getAnnouncementBarData(),
      getHeaderData(),
      getFooterData(),
      getUiCopyData(),
      getStorefrontProducts({ limit: 50 }),
    ])

  const searchCatalog: LayoutSearchProduct[] = catalogProducts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.price,
    category: p.category || 'Hair Care',
    image: p.image || '/images/lovixa-duo.jpg',
  }))

  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${outfit.className} min-h-screen flex flex-col bg-[#FBF6F8] text-[#2B1822] antialiased selection:bg-[#6B2D5C] selection:text-white`}
      >
        {/* Dynamic Google Analytics (GA4) */}
        {seo.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${seo.googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${seo.googleAnalyticsId}');
              `}
            </Script>
          </>
        )}

        {/* Dynamic Meta Pixel */}
        {seo.metaPixelId && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${seo.metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}

        <AuthProvider>
          <StoreSettingsProvider initialSettings={storeSettings as unknown as StoreSettingsData}>
            <LayoutChromeProvider
              policyNavHeading={footerData.policyNavHeading}
              policyLinks={footerData.policyLinks}
              uiCopy={uiCopyData}
            >
              <AnnouncementBar data={announcementBar} />
              <Header data={headerData} catalogProducts={searchCatalog} />
              <main className="flex-1">{children}</main>
              <Footer data={footerData} />
              <CartDrawer />
              <AuthModal />
              <QuickViewModal />
              <WhatsAppButton />
            </LayoutChromeProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
