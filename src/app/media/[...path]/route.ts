import { NextRequest, NextResponse } from 'next/server'
import { S3Client, GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { getR2Config } from '@/lib/storage/r2-config'
import fs from 'fs'
import path from 'path'

let cachedClient: S3Client | null = null

function getClient() {
  if (cachedClient) return cachedClient
  const r2 = getR2Config()
  if (!r2.isConfigured) return null

  cachedClient = new S3Client({
    region: r2.region,
    endpoint: r2.endpoint,
    credentials: {
      accessKeyId: r2.accessKeyId,
      secretAccessKey: r2.secretAccessKey,
    },
    forcePathStyle: true,
  })
  return cachedClient
}

const MIME_MAP: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  pdf: 'application/pdf',
}

function getMimeType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  return MIME_MAP[ext] || 'application/octet-stream'
}

function resolveSafeLocalPath(key: string): string | null {
  const mediaRoot = path.resolve(process.cwd(), 'media')
  const localPath = path.resolve(mediaRoot, key)
  if (localPath !== mediaRoot && !localPath.startsWith(mediaRoot + path.sep)) {
    return null
  }
  return localPath
}

function buildCommonHeaders(args: {
  contentType: string
  contentLength: number
  etag?: string
}): Headers {
  const headers = new Headers({
    'Content-Type': args.contentType,
    'Content-Length': String(args.contentLength),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  })
  if (args.etag) {
    headers.set('ETag', args.etag)
  }
  return headers
}

function parseByteRange(rangeHeader: string | null, totalSize: number): { start: number; end: number } | null {
  if (!rangeHeader || !rangeHeader.startsWith('bytes=') || totalSize <= 0) return null
  const spec = rangeHeader.replace(/^bytes=/, '').split(',')[0]?.trim()
  if (!spec || !spec.includes('-')) return null

  const [rawStart, rawEnd] = spec.split('-', 2)
  let start: number
  let end: number

  if (rawStart === '') {
    const suffixLength = Number.parseInt(rawEnd, 10)
    if (Number.isNaN(suffixLength) || suffixLength <= 0) return null
    start = Math.max(0, totalSize - suffixLength)
    end = totalSize - 1
  } else {
    start = Number.parseInt(rawStart, 10)
    end = rawEnd === '' ? totalSize - 1 : Number.parseInt(rawEnd, 10)
    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || end < start || start >= totalSize) {
      return null
    }
    end = Math.min(end, totalSize - 1)
  }
  return { start, end }
}

function extractKey(pathSegments: string[] | undefined): string | null {
  if (!pathSegments || pathSegments.length === 0) return null
  try {
    return decodeURIComponent(pathSegments.join('/'))
  } catch {
    return null
  }
}

export async function HEAD(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: pathSegments } = await context.params
  const key = extractKey(pathSegments)
  if (!key) {
    return new NextResponse(null, { status: 404 })
  }

  const client = getClient()
  const r2 = getR2Config()

  if (client && r2.isConfigured) {
    try {
      const head = await client.send(
        new HeadObjectCommand({
          Bucket: r2.bucket,
          Key: key,
        }),
      )
      const contentType =
        head.ContentType && head.ContentType !== 'application/octet-stream'
          ? head.ContentType
          : getMimeType(key)
      const contentLength = typeof head.ContentLength === 'number' ? head.ContentLength : 0
      const headers = buildCommonHeaders({
        contentType,
        contentLength,
        etag: head.ETag,
      })
      return new NextResponse(null, { status: 200, headers })
    } catch (r2Err: any) {
      if (r2Err?.name !== 'NotFound' && r2Err?.$metadata?.httpStatusCode !== 404) {
        console.warn(`[media route] R2 HEAD error for key "${key}":`, r2Err?.message)
      }
    }
  }

  const localPath = resolveSafeLocalPath(key)
  if (localPath && fs.existsSync(localPath)) {
    try {
      const stats = fs.statSync(localPath)
      if (stats.isFile()) {
        const etag = `"${stats.size}-${Math.floor(stats.mtimeMs).toString(16)}"`
        const headers = buildCommonHeaders({
          contentType: getMimeType(key),
          contentLength: stats.size,
          etag,
        })
        return new NextResponse(null, { status: 200, headers })
      }
    } catch {
      // Ignore local stat error
    }
  }

  return new NextResponse(null, { status: 404 })
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: pathSegments } = await context.params
  const key = extractKey(pathSegments)
  if (!key) {
    return new NextResponse('Media file not found', { status: 404 })
  }

  const ifNoneMatch = request.headers.get('if-none-match')
  const rangeHeader = request.headers.get('range')
  const client = getClient()
  const r2 = getR2Config()

  // 1. Try fetching from Cloudflare R2 (return concrete byte buffer so Next's internal /_next/image optimizer always sees valid bytes)
  if (client && r2.isConfigured) {
    try {
      const s3Response = await client.send(
        new GetObjectCommand({
          Bucket: r2.bucket,
          Key: key,
          ...(rangeHeader ? { Range: rangeHeader } : {}),
        }),
      )

      if (s3Response.ETag && ifNoneMatch && ifNoneMatch === s3Response.ETag) {
        return new NextResponse(null, {
          status: 304,
          headers: {
            ETag: s3Response.ETag,
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        })
      }

      if (s3Response.Body) {
        const bytes = await s3Response.Body.transformToByteArray()
        const contentType =
          s3Response.ContentType && s3Response.ContentType !== 'application/octet-stream'
            ? s3Response.ContentType
            : getMimeType(key)
        const headers = buildCommonHeaders({
          contentType,
          contentLength: bytes.byteLength,
          etag: s3Response.ETag,
        })
        const isPartial = Boolean(s3Response.ContentRange)
        if (s3Response.ContentRange) {
          headers.set('Content-Range', s3Response.ContentRange)
        }
        return new NextResponse(Buffer.from(bytes), {
          status: isPartial ? 206 : 200,
          headers,
        })
      }
    } catch (r2Err: any) {
      if (r2Err?.name !== 'NoSuchKey' && r2Err?.$metadata?.httpStatusCode !== 404) {
        console.warn(`[media route] R2 fetch error for key "${key}":`, r2Err?.message)
      }
    }
  }

  // 2. Fallback: check local media directory
  try {
    const localPath = resolveSafeLocalPath(key)
    if (localPath && fs.existsSync(localPath)) {
      const stats = fs.statSync(localPath)
      if (stats.isFile()) {
        const etag = `"${stats.size}-${Math.floor(stats.mtimeMs).toString(16)}"`
        if (ifNoneMatch && ifNoneMatch === etag) {
          return new NextResponse(null, {
            status: 304,
            headers: {
              ETag: etag,
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          })
        }

        const fileBuffer = await fs.promises.readFile(localPath)
        const contentType = getMimeType(key)
        const parsedRange = parseByteRange(rangeHeader, fileBuffer.byteLength)

        if (parsedRange) {
          const slice = fileBuffer.subarray(parsedRange.start, parsedRange.end + 1)
          const headers = buildCommonHeaders({
            contentType,
            contentLength: slice.byteLength,
            etag,
          })
          headers.set(
            'Content-Range',
            `bytes ${parsedRange.start}-${parsedRange.end}/${fileBuffer.byteLength}`,
          )
          return new NextResponse(slice, { status: 206, headers })
        }

        const headers = buildCommonHeaders({
          contentType,
          contentLength: fileBuffer.byteLength,
          etag,
        })
        return new NextResponse(fileBuffer, { status: 200, headers })
      }
    }
  } catch {
    // Ignore local check error
  }

  return new NextResponse('Media file not found', { status: 404 })
}
