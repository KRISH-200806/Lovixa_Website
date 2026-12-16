'use client'

import React, { useState } from 'react'
import { CompatImage as Image } from '@/components/common/CompatImage'
import { Package } from 'lucide-react'

export function InvoiceItemThumbnail({ image, title }: { image?: string; title: string }) {
  const [hasError, setHasError] = useState(false)

  return (
    <div className="relative w-10 h-10 rounded-lg bg-[#FBF6F8] border border-[#E8C4D4]/50 overflow-hidden shrink-0 flex items-center justify-center text-[#2B1822]/40">
      {image && !hasError ? (
        <Image
          src={image}
          alt={title}
          fill
          className="object-cover"
          sizes="40px"
          onError={() => setHasError(true)}
        />
      ) : (
        <Package className="w-4 h-4" />
      )}
    </div>
  )
}
