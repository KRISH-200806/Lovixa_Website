'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { PageBlockData } from '@/lib/cms/pages-utils'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'

export function LivePreviewBlocks({
  initialBlocks,
  pageTitle,
}: {
  initialBlocks: PageBlockData[]
  pageTitle?: string
}) {
  const router = useRouter()
  const [blocks, setBlocks] = useState<PageBlockData[]>(initialBlocks)
  const [liveTitle, setLiveTitle] = useState<string | undefined>(pageTitle)

  useEffect(() => {
    setBlocks(initialBlocks)
    setLiveTitle(pageTitle)
  }, [initialBlocks, pageTitle])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      const msg = event.data
      if (!msg || typeof msg !== 'object') return

      if (msg.type === 'payload-live-preview' && msg.data && typeof msg.data === 'object') {
        const incoming = msg.data as { layout?: PageBlockData[]; title?: string }
        if (Array.isArray(incoming.layout) && incoming.layout.length > 0) {
          setBlocks(incoming.layout)
        }
        if (typeof incoming.title === 'string') {
          setLiveTitle(incoming.title)
        }
      } else if (msg.type === 'payload-document-event') {
        router.refresh()
      }
    }

    window.addEventListener('message', handleMessage)
    try {
      window.parent?.postMessage({ type: 'payload-live-preview', ready: true }, window.location.origin)
    } catch {
      // Ignore if not inside iframe
    }

    return () => window.removeEventListener('message', handleMessage)
  }, [router])

  return <BlockRenderer blocks={blocks} pageTitle={liveTitle} />
}
