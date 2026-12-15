import Link from 'next/link'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { LivePreviewBlocks } from '@/components/blocks/LivePreviewBlocks'
import type { PageBlockData } from '@/lib/cms/pages-utils'

export interface CmsPageShellProps {
  blocks: PageBlockData[]
  pageTitle?: string
  pageStatus?: 'draft' | 'published'
  isDraftPreview: boolean
  previewRedirectPath: string
  jsonLdScripts?: unknown[]
  wrapperClassName?: string
}

export function CmsPageShell({
  blocks,
  pageTitle,
  pageStatus,
  isDraftPreview,
  previewRedirectPath,
  jsonLdScripts = [],
  wrapperClassName = 'bg-[#FBF6F8] min-h-screen text-[#2B1822]',
}: CmsPageShellProps) {
  return (
    <div className={wrapperClassName}>
      {jsonLdScripts.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      {isDraftPreview && (
        <div className="bg-[#6B2D5C] text-white text-xs py-2 px-4 flex items-center justify-center gap-4 font-sans">
          <span>
            Draft Preview Mode ({pageStatus === 'draft' ? 'Unpublished Draft' : 'Live View'})
          </span>
          <Link
            href={`/api/exit-preview?redirect=${encodeURIComponent(previewRedirectPath)}`}
            className="underline font-bold hover:text-[#E8C4D4]"
          >
            Exit Preview
          </Link>
        </div>
      )}
      {isDraftPreview ? (
        <LivePreviewBlocks initialBlocks={blocks} pageTitle={pageTitle} />
      ) : (
        <BlockRenderer blocks={blocks} pageTitle={pageTitle} />
      )}
    </div>
  )
}
