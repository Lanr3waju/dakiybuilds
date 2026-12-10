import { NextResponse } from 'next/server'
import { createServerSupabase, createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'

const PUBLIC_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const PRIVATE_DOC_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/vnd.dwg',
  'application/acad',
  'application/dxf',
])

const PUBLIC_MAX_BYTES = 5 * 1024 * 1024
const PRIVATE_MAX_BYTES = 20 * 1024 * 1024

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')
    const scope = String(formData.get('scope') || 'project_public')
    const visibility = scope === 'project_public' || scope === 'portfolio' || scope === 'avatar'
      ? 'public'
      : 'private'

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File upload is required' }, { status: 400 })
    }

    const bucket = visibility === 'public' ? 'marketplace-public-media' : 'marketplace-private-docs'
    const maxSize = visibility === 'public' ? PUBLIC_MAX_BYTES : PRIVATE_MAX_BYTES
    const allowedMimes = visibility === 'public' ? PUBLIC_IMAGE_MIMES : PRIVATE_DOC_MIMES

    if (file.size <= 0 || file.size > maxSize) {
      return NextResponse.json(
        { error: `File size must be under ${visibility === 'public' ? 5 : 20} MB` },
        { status: 400 }
      )
    }

    if (!allowedMimes.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type (${file.type || 'unknown'}) for ${visibility} storage` },
        { status: 400 }
      )
    }

    const supabase = await createServerSupabase()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Only credentials/portfolios/proposals strictly require an authenticated professional user
    if (
      (scope === 'credential' || scope === 'portfolio' || scope === 'avatar' || scope === 'proposal') &&
      !user
    ) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const safeExt = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
    const ownerPrefix = user?.id || 'guest-staging'
    const objectPath = `${scope}/${ownerPrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`

    const adminSb = createServiceRoleSupabase()
    const buffer = Buffer.from(await file.arrayBuffer())

    const { error: uploadErr } = await adminSb.storage
      .from(bucket)
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 })
    }

    const publicUrl =
      visibility === 'public'
        ? adminSb.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl
        : null

    return NextResponse.json({
      bucket,
      filePath: objectPath,
      fileName: file.name.slice(0, 200),
      mimeType: file.type,
      fileSize: file.size,
      visibility,
      publicUrl,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
