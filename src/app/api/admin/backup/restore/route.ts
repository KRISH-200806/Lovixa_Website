import { NextRequest, NextResponse } from 'next/server'
import { getPayloadCached } from '@/lib/cms/get-payload-cached'
import { restoreFullDatabase, type BackupData } from '@/lib/backup/engine'
import { authorizeApiUser, isUserAdmin, type UserWithRole } from '@/access/cms'

export const dynamic = 'force-dynamic'

const RESTORE_CONFIRM_TOKEN = 'CONFIRM_RESTORE'

export async function POST(request: NextRequest) {
  try {
    const payload = await getPayloadCached()
    const { user } = await payload.auth({ headers: request.headers })

    const authz = authorizeApiUser(user as UserWithRole, isUserAdmin, 'Forbidden. Administrator role required.')
    if (!authz.authorized) {
      return NextResponse.json({ error: authz.error }, { status: authz.status })
    }

    if (process.env.ENABLE_BACKUP_RESTORE === 'false') {
      return NextResponse.json(
        { error: 'Database restore is disabled by server configuration.' },
        { status: 403 },
      )
    }

    const confirmParam = request.nextUrl.searchParams.get('confirm')
    const confirmHeader = request.headers.get('x-confirm-restore')
    if (confirmParam !== RESTORE_CONFIRM_TOKEN && confirmHeader !== RESTORE_CONFIRM_TOKEN) {
      return NextResponse.json(
        { error: 'Explicit confirmation required (?confirm=CONFIRM_RESTORE or x-confirm-restore header).' },
        { status: 400 },
      )
    }

    let backupData: BackupData
    try {
      backupData = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 })
    }

    if (!backupData._meta || !backupData.collections || !backupData.globals) {
      return NextResponse.json(
        { error: 'Invalid backup file format. Must contain _meta, collections, and globals.' },
        { status: 400 },
      )
    }

    const summary = await restoreFullDatabase(payload, backupData)

    return NextResponse.json({
      success: true,
      message: 'Database backup restored successfully.',
      summary,
    })
  } catch (err: any) {
    console.error('[API /api/admin/backup/restore] Restore failed:', err)
    return NextResponse.json(
      { error: 'Failed to restore database from backup.', detail: err?.message },
      { status: 500 },
    )
  }
}
