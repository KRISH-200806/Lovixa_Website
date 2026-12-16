import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'
import {
  revalidateCollectionDocTags,
  revalidateGlobalTags,
} from '@/lib/cms/payload-revalidate'

export const createRevalidateGlobalHook =
  (slug: string): GlobalAfterChangeHook =>
  async ({ doc }) => {
    revalidateGlobalTags(slug)
    return doc
  }

export const createRevalidateCollectionHook =
  (collectionSlug: string): CollectionAfterChangeHook =>
  async ({ doc }) => {
    revalidateCollectionDocTags(collectionSlug, doc)
    return doc
  }

export const createRevalidateCollectionDeleteHook =
  (collectionSlug: string): CollectionAfterDeleteHook =>
  async ({ doc }) => {
    if (doc) revalidateCollectionDocTags(collectionSlug, doc)
    return doc
  }
