import { requireAdminAccess } from '@/lib/dakiyx/auth'
import { createServiceRoleSupabase } from '@/lib/dakiyx/supabaseServer'
import { AdminShell } from '@/components/dakiyx/admin/AdminShell'
import { CategoryManagerControls, CategoryToggleRow } from '@/components/dakiyx/admin/AdminSubPanels'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Category Management | DakiyX Admin',
  robots: { index: false, follow: false },
}

export default async function AdminCategoriesPage() {
  const viewer = await requireAdminAccess('taxonomy.manage')
  const adminSb = createServiceRoleSupabase()

  const [{ data: projCats }, { data: proCats }] = await Promise.all([
    adminSb.from('marketplace_project_categories').select('*').order('sort_order').order('name'),
    adminSb.from('marketplace_professional_categories').select('*').order('sort_order').order('name'),
  ])

  return (
    <AdminShell viewer={viewer} title="Categories & Marketplace Taxonomies">
      <div className="space-y-8">
        <CategoryManagerControls />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">
              Project Categories ({projCats?.length || 0})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {(projCats || []).map((c: any) => (
                <CategoryToggleRow key={c.id} id={c.id} kind="project" name={c.name} isActive={c.is_active} />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-Jakarta text-base font-bold text-slate-900">
              Professional Categories ({proCats?.length || 0})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {(proCats || []).map((c: any) => (
                <CategoryToggleRow key={c.id} id={c.id} kind="professional" name={c.name} isActive={c.is_active} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
