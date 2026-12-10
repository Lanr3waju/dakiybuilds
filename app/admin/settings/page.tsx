import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { PlatformSettingsControls } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Platform Settings | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminSettingsPage() {
  const viewer = await requireAdminAccess('settings.manage')
  const adminSb = createServiceRoleSupabase()

  const { data: settingsRows } = await adminSb
    .from('marketplace_platform_settings')
    .select('setting_key, setting_value')

  const map = Object.fromEntries(
    (settingsRows || []).map((r: any) => [r.setting_key, r.setting_value])
  )

  return (
    <AdminShell viewer={viewer} title="Marketplace Platform Settings">
      <PlatformSettingsControls
        initialExpiryDays={Number(map.project_expiry_days?.days || 45)}
        initialRequireModeration={map.moderation_policy?.require_pre_publish_moderation !== false}
        initialAnnouncementMsg={String(map.public_announcement?.message || '')}
        initialAnnouncementEnabled={Boolean(map.public_announcement?.enabled)}
      />
    </AdminShell>
  )
}
