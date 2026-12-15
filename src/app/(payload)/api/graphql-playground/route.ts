/* Guarded GraphQL Playground route — disabled in production and when GraphQL is disabled. */
import config from '@payload-config'
import '@payloadcms/next/css'
import { GRAPHQL_PLAYGROUND_GET } from '@payloadcms/next/routes'
import { NextResponse } from 'next/server'

const defaultGet = GRAPHQL_PLAYGROUND_GET(config)

export async function GET(request: Request) {
  const resolved = await config
  if (resolved.graphQL?.disable || process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 })
  }
  return defaultGet(request)
}
