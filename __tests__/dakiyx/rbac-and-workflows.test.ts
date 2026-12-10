/**
 * @jest-environment node
 */
import { describe, test, expect, beforeEach } from '@jest/globals'

// Mock Next.js server primitives cleanly before importing route modules
const mockGetUser = jest.fn<Promise<{ data: { user: { id: string; email: string } | null }; error: null }>, []>()
const mockUpload = jest.fn<Promise<{ error: null }>, []>()
const mockGetPublicUrl = jest.fn(() => ({ data: { publicUrl: 'https://example.supabase.co/storage/v1/object/public/test.png' } }))
const mockRpc = jest.fn<Promise<{ data: unknown; error: null }>, []>()

jest.mock('next/navigation', () => ({
  redirect: jest.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`)
  }),
}))

jest.mock('next/headers', () => ({
  cookies: jest.fn(async () => ({
    get: jest.fn(() => undefined),
  })),
}))

jest.mock('@/lib/dakiyx/supabaseServer', () => ({
  createServerSupabase: jest.fn(async () => ({
    auth: {
      getUser: mockGetUser,
    },
  })),
  createServiceRoleSupabase: jest.fn(() => ({
    storage: {
      from: jest.fn(() => ({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
      })),
    },
    rpc: mockRpc,
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn(async () => ({ data: null, error: null })),
      single: jest.fn(async () => ({ data: null, error: null })),
    })),
  })),
}))

import { hasPermission } from '@/lib/dakiyx/auth'
import { ALL_ADMIN_PERMISSIONS, type ViewerSession } from '@/lib/dakiyx/types'
import { POST as awardPost } from '@/app/api/dakiyx/proposals/[id]/award/route'
import { POST as uploadPost } from '@/app/api/dakiyx/uploads/route'
import { POST as retiredCalcEventPost } from '@/app/api/calculator-event/route'
import { GET as retiredCalcAnalyticsGet } from '@/app/api/calculator-analytics/route'

describe('DakiyX RBAC & Security Controls', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null })
    mockUpload.mockResolvedValue({ error: null })
  })

  test('Super Admin has all permissions while scoped admin and standard users are restricted', () => {
    const superAdmin: ViewerSession = {
      user: { id: 'sa-1', email: 'dakiybuilds@gmail.com' },
      account: null,
      professionalProfileId: null,
      professionalComplete: false,
      adminRole: 'super_admin',
      adminPermissions: [],
    }

    for (const perm of ALL_ADMIN_PERMISSIONS) {
      expect(hasPermission(superAdmin, perm.key)).toBe(true)
    }

    const scopedAdmin: ViewerSession = {
      user: { id: 'ad-1', email: 'mod@example.com' },
      account: null,
      professionalProfileId: null,
      professionalComplete: false,
      adminRole: 'admin',
      adminPermissions: ['verification.review', 'projects.moderate'],
    }

    expect(hasPermission(scopedAdmin, 'verification.review')).toBe(true)
    expect(hasPermission(scopedAdmin, 'projects.moderate')).toBe(true)
    expect(hasPermission(scopedAdmin, 'admins.manage')).toBe(false)
    expect(hasPermission(scopedAdmin, 'reviews.moderate')).toBe(false)
    expect(hasPermission(scopedAdmin, 'settings.manage')).toBe(false)

    const ordinaryUser: ViewerSession = {
      user: { id: 'u-1', email: 'pro@example.com' },
      account: null,
      professionalProfileId: 'pp-1',
      professionalComplete: true,
      adminRole: null,
      adminPermissions: [],
    }

    expect(hasPermission(ordinaryUser, 'projects.moderate')).toBe(false)
    expect(hasPermission(ordinaryUser, 'analytics.read')).toBe(false)
  })

  test('Award endpoint requires explicit contact release confirmation before any DB mutation', async () => {
    const reqWithoutConfirm = new Request('http://localhost/api/dakiyx/proposals/prop-1/award', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmContactRelease: false }),
    })

    const res = await awardPost(reqWithoutConfirm, { params: { id: 'prop-1' } })
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toMatch(/Explicit confirmation required/i)
    expect(mockRpc).not.toHaveBeenCalled()
  })

  test('Award endpoint blocks unauthenticated callers lacking guest authorization token', async () => {
    const req = new Request('http://localhost/api/dakiyx/proposals/prop-1/award', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmContactRelease: true }),
    })

    const res = await awardPost(req, { params: { id: 'prop-1' } })
    expect(res.status).toBe(401)
    expect(mockRpc).not.toHaveBeenCalled()
  })

  test('Upload endpoint enforces MIME allowlist, size bounds, and authentication on credentials', async () => {
    // 1. Disallowed executable/HTML MIME for public media
    const badForm = new FormData()
    badForm.append('scope', 'project_public')
    badForm.append('file', new File(['<script>alert(1)</script>'], 'evil.html', { type: 'text/html' }))
    const badMimeRes = await uploadPost(new Request('http://localhost/api/dakiyx/uploads', { method: 'POST', body: badForm }))
    expect(badMimeRes.status).toBe(400)
    const badMimeJson = await badMimeRes.json()
    expect(badMimeJson.error).toMatch(/Unsupported file type/i)

    // 2. Oversized public image (> 5 MB)
    const largeBytes = new Uint8Array(5 * 1024 * 1024 + 10)
    const bigForm = new FormData()
    bigForm.append('scope', 'project_public')
    bigForm.append('file', new File([largeBytes], 'huge.png', { type: 'image/png' }))
    const bigRes = await uploadPost(new Request('http://localhost/api/dakiyx/uploads', { method: 'POST', body: bigForm }))
    expect(bigRes.status).toBe(400)
    const bigJson = await bigRes.json()
    expect(bigJson.error).toMatch(/under 5 MB/i)

    // 3. Unauthenticated credential upload blocked with 401
    const credForm = new FormData()
    credForm.append('scope', 'credential')
    credForm.append('file', new File(['%PDF-1.4'], 'license.pdf', { type: 'application/pdf' }))
    const unauthCredRes = await uploadPost(new Request('http://localhost/api/dakiyx/uploads', { method: 'POST', body: credForm }))
    expect(unauthCredRes.status).toBe(401)
    expect(mockUpload).not.toHaveBeenCalled()
  })

  test('Retired DakiyCalculator endpoints return HTTP 410 Gone', async () => {
    const evRes = await retiredCalcEventPost()
    expect(evRes.status).toBe(410)
    const evJson = await evRes.json()
    expect(evJson.error).toMatch(/retired/i)

    const anRes = await retiredCalcAnalyticsGet()
    expect(anRes.status).toBe(410)
    const anJson = await anRes.json()
    expect(anJson.error).toMatch(/retired/i)
  })
})
