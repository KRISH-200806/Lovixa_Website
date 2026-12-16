import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import 'dotenv/config'
import sharp from 'sharp'
import { S3Client, GetObjectCommand, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { getR2Config, buildR2PublicUrl } from '../src/lib/storage/r2-config'

const require = createRequire(import.meta.url)
const dbPkgPath = require.resolve('@payloadcms/db-mongodb')
const { MongoClient } = createRequire(dbPkgPath)('mongodb') as {
  MongoClient: new (uri: string) => {
    connect(): Promise<void>
    close(): Promise<void>
    db(): {
      collection(name: string): {
        find(q: Record<string, unknown>): { toArray(): Promise<Array<Record<string, any>>> }
        updateOne(filter: Record<string, unknown>, update: Record<string, unknown>): Promise<unknown>
      }
    }
  }
}

interface SizeSpec {
  name: 'thumbnail' | 'card' | 'hero'
  width: number
  height?: number
  quality: number
  fit: 'cover' | 'inside'
}

const SIZE_SPECS: SizeSpec[] = [
  { name: 'thumbnail', width: 400, height: 400, quality: 82, fit: 'cover' },
  { name: 'card', width: 768, height: 768, quality: 82, fit: 'cover' },
  { name: 'hero', width: 1920, quality: 85, fit: 'inside' },
]

function makeR2Key(filename: string, prefix?: string | null): string {
  const cleanPrefix = (prefix || '').replace(/^\/+|\/+$/g, '')
  const cleanName = filename.replace(/^\/+/, '')
  return cleanPrefix ? `${cleanPrefix}/${cleanName}` : cleanName
}

async function run() {
  const mongoUri = process.env.MONGODB_URI
  if (!mongoUri) throw new Error('MONGODB_URI missing')

  const r2 = getR2Config()
  const s3 = r2.isConfigured
    ? new S3Client({
        region: r2.region,
        endpoint: r2.endpoint,
        credentials: {
          accessKeyId: r2.accessKeyId,
          secretAccessKey: r2.secretAccessKey,
        },
        forcePathStyle: true,
      })
    : null

  const client = new MongoClient(mongoUri)
  await client.connect()
  const db = client.db()
  const col = db.collection('media')
  const docs = await col.find({}).toArray()

  fs.mkdirSync(path.resolve(process.cwd(), 'backups'), { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupPath = path.resolve(process.cwd(), 'backups', `media-backup-phase5-${stamp}.json`)
  fs.writeFileSync(backupPath, JSON.stringify(docs, null, 2))
  console.log(`Backed up ${docs.length} media docs -> ${backupPath}`)

  let updatedDocs = 0
  let generatedSizes = 0
  let skippedSizes = 0

  for (const doc of docs) {
    const filename = doc.filename as string | undefined
    const mimeType = doc.mimeType as string | undefined
    if (!filename || !mimeType || mimeType === 'image/svg+xml') continue

    const currentSizes: Record<string, any> = { ...(doc.sizes || {}) }
    const needsWork = SIZE_SPECS.some((spec) => {
      const existing = currentSizes[spec.name]
      return !existing?.filename || existing.mimeType !== 'image/webp'
    })

    if (!needsWork) {
      skippedSizes += SIZE_SPECS.length
      continue
    }

    // Load original bytes from R2 or local media/
    const prefix = (doc.prefix as string | undefined) || ''
    const origKey = makeR2Key(filename, prefix)
    let origBuffer: Buffer | null = null

    if (s3) {
      try {
        const res = await s3.send(new GetObjectCommand({ Bucket: r2.bucket, Key: origKey }))
        if (res.Body) {
          origBuffer = Buffer.from(await res.Body.transformToByteArray())
        }
      } catch (err: any) {
        console.warn(`R2 read skipped for ${origKey}:`, err?.message || err)
      }
    }

    if (!origBuffer) {
      const localPath = path.resolve(process.cwd(), 'media', filename)
      if (fs.existsSync(localPath)) {
        origBuffer = fs.readFileSync(localPath)
      }
    }

    if (!origBuffer) {
      console.warn(`Source bytes unavailable for ${filename}, skipping`)
      continue
    }

    const baseName = filename.replace(/\.[^/.]+$/, '')
    let docChanged = false

    for (const spec of SIZE_SPECS) {
      const existing = currentSizes[spec.name]
      if (existing?.filename && existing.mimeType === 'image/webp') {
        skippedSizes++
        continue
      }

      const targetFilename =
        spec.name === 'hero'
          ? `${baseName}-1920.webp`
          : `${baseName}-${spec.width}x${spec.height}.webp`
      const targetKey = makeR2Key(targetFilename, prefix)

      const pipeline = sharp(origBuffer).rotate()
      if (spec.height) {
        pipeline.resize(spec.width, spec.height, { fit: spec.fit, position: 'centre' })
      } else {
        pipeline.resize(spec.width, undefined, { fit: spec.fit, withoutEnlargement: true })
      }
      const outBuf = await pipeline.webp({ quality: spec.quality, effort: 4 }).toBuffer()
      const meta = await sharp(outBuf).metadata()

      if (s3) {
        let alreadyExists = false
        try {
          await s3.send(new HeadObjectCommand({ Bucket: r2.bucket, Key: targetKey }))
          alreadyExists = true
        } catch {
          alreadyExists = false
        }
        if (!alreadyExists) {
          await s3.send(
            new PutObjectCommand({
              Bucket: r2.bucket,
              Key: targetKey,
              Body: outBuf,
              ContentType: 'image/webp',
              CacheControl: 'public, max-age=31536000, immutable',
            }),
          )
        }
      } else {
        const localOut = path.resolve(process.cwd(), 'media', targetFilename)
        if (!fs.existsSync(localOut)) {
          fs.writeFileSync(localOut, outBuf)
        }
      }

      currentSizes[spec.name] = {
        filename: targetFilename,
        url: buildR2PublicUrl({ filename: targetFilename, prefix }),
        mimeType: 'image/webp',
        filesize: outBuf.byteLength,
        width: meta.width || spec.width,
        height: meta.height || spec.height || null,
      }
      generatedSizes++
      docChanged = true
      console.log(
        `  [${spec.name}] ${filename} (${Math.round(origBuffer.byteLength / 1024)}KB) -> ${targetFilename} (${Math.round(outBuf.byteLength / 1024)}KB, ${meta.width}x${meta.height})`,
      )
    }

    if (docChanged) {
      await col.updateOne({ _id: doc._id }, { $set: { sizes: currentSizes } })
      updatedDocs++
    }
  }

  await client.close()
  console.log(
    `Done: updatedDocs=${updatedDocs}, generatedSizes=${generatedSizes}, skippedSizes=${skippedSizes}`,
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
