'use client'

import React from 'react'
import NextImage, { type ImageProps } from 'next/image'

const ResolvedImage =
  (NextImage as unknown as { default?: typeof NextImage }).default ?? NextImage

export function CompatImage(props: ImageProps) {
  return <ResolvedImage {...props} />
}
