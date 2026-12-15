/* Guarded GraphQL route — disabled in production when Payload GraphQL is unused by the storefront. */
import config from '@payload-config'
import { GRAPHQL_POST, REST_OPTIONS } from '@payloadcms/next/routes'
import { NextResponse } from 'next/server'

const defaultPost = GRAPHQL_POST(config)

export async function POST(request: Request) {
  const resolved = await config
  if (resolved.graphQL?.disable || process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 })
  }
  return defaultPost(request)
}

export const OPTIONS = REST_OPTIONS(config)
