import { cache } from 'react'
import { getPayload } from 'payload'
import type { Payload } from 'payload'
import config from '@/payload.config'
import { ensureReliableDnsForSrv } from '@/lib/dns-fix'

export const getPayloadCached = cache(async (): Promise<Payload> => {
  await ensureReliableDnsForSrv()
  const resolvedConfig = await Promise.resolve(config)
  return getPayload({ config: resolvedConfig })
})
