import dns from 'node:dns'
import net from 'node:net'

let dnsConfigured = false

function isPrivateOrLocalDns(server: string): boolean {
  const s = server.trim().toLowerCase()
  return (
    s === '::1' ||
    s.startsWith('127.') ||
    s.startsWith('192.168.') ||
    s.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(s) ||
    s.startsWith('fe80:') ||
    s.startsWith('fc') ||
    s.startsWith('fd')
  )
}

function getMongoSrvUri(): string {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.DATABASE_URL?.startsWith('mongodb+srv') ? process.env.DATABASE_URL : '')
  return uri.startsWith('mongodb+srv://') ? uri : ''
}

/**
 * Synchronously configures IPv4-first DNS and replaces flaky local router DNS
 * with reliable public resolvers for MongoDB Atlas SRV lookups.
 */
export function ensureReliableDnsForSrvSync(): void {
  if (dnsConfigured) return
  dnsConfigured = true

  try {
    dns.setDefaultResultOrder('ipv4first')
  } catch {}

  if (!getMongoSrvUri()) return

  try {
    const currentServers = dns.getServers()
    if (currentServers.length === 0 || currentServers.some(isPrivateOrLocalDns)) {
      dns.setServers(['8.8.8.8', '1.1.1.1'])
    }
  } catch {}
}

/**
 * Ensures SRV DNS and verifies MongoDB is reachable during `next build`
 * before Payload's db-mongodb adapter can call process.exit(1).
 */
export async function ensureReliableDnsForSrv(): Promise<void> {
  ensureReliableDnsForSrvSync()

  const mongoUri = getMongoSrvUri()
  if (!mongoUri || process.env.NEXT_PHASE !== 'phase-production-build') return

  let host = ''
  try {
    host = new URL(mongoUri.replace('mongodb+srv://', 'https://')).hostname
  } catch {
    return
  }
  if (!host) return

  const records = await Promise.race([
    dns.promises.resolveSrv(`_mongodb._tcp.${host}`),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('MongoDB SRV DNS timeout during build')), 3000),
    ),
  ])

  const target = records?.[0]
  if (!target?.name) {
    throw new Error('No MongoDB SRV targets resolved during build')
  }

  await new Promise<void>((resolve, reject) => {
    const socket = net.createConnection({ host: target.name, port: target.port || 27017 })
    const timer = setTimeout(() => {
      socket.destroy()
      reject(new Error('MongoDB TCP connection timeout during build'))
    }, 3000)

    socket.once('connect', () => {
      clearTimeout(timer)
      socket.end()
      resolve()
    })
    socket.once('error', (err) => {
      clearTimeout(timer)
      socket.destroy()
      reject(err)
    })
  })
}
