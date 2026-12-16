import { Suspense } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { LastUpdatedStamp } from '@/components/common/LastUpdatedStamp'
import { EditorialPageSkeleton } from '@/components/skeletons/StoreSkeletons'

const LivePreviewBlocks = dynamic(() =>
  import('@/components/blocks/LivePreviewBlocks').then((m) => m.LivePreviewBlocks),
)
import { JsonLd, type JsonLdNode } from '@/lib/seo/jsonld'
import type { PageBlockData } from '@/lib/cms/pages-utils'

export interface CmsPageShellProps {
  blocks: PageBlockData[]
  pageTitle?: string
  pageStatus?: 'draft' | 'published'
  isDraftPreview: boolean
  previewRedirectPath: string
  jsonLdScripts?: JsonLdNode[]
  wrapperClassName?: string
  updatedAt?: string | null
  showLastUpdated?: boolean
}

export function CmsPageShell({
  blocks,
  pageTitle,
  pageStatus,
  isDraftPreview,
  previewRedirectPath,
  jsonLdScripts = [],
  wrapperClassName = 'bg-[#FBF6F8] min-h-screen text-[#2B1822]',
  updatedAt,
  showLastUpdated = true,
}: CmsPageShellProps) {
  return (
    <div className={wrapperClassName}>
      <JsonLd data={jsonLdScripts} />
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
      <Suspense fallback={<EditorialPageSkeleton />}>
        {isDraftPreview ? (
          <LivePreviewBlocks initialBlocks={blocks} pageTitle={pageTitle} />
        ) : (
          <BlockRenderer blocks={blocks} pageTitle={pageTitle} />
        )}
      </Suspense>
      {showLastUpdated && updatedAt && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <LastUpdatedStamp date={updatedAt} />
        </div>
      )}
    </div>
  )
}
