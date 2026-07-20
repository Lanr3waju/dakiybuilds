'use client'
import { useContext, useEffect, useState } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { DakiyStore } from '@/context/context'
import { ALL_PERMISSION_KEYS } from './permissions'

const supabase = createClientComponentClient()

const allTrue = Object.fromEntries(ALL_PERMISSION_KEYS.map((k) => [k, true]))
const allFalse = Object.fromEntries(ALL_PERMISSION_KEYS.map((k) => [k, false]))

// Resolves what the current user can actually do on the active
// project. This mirrors the database's RLS logic for UI purposes only
// (hiding/disabling controls) - the real enforcement always happens
// at the database via has_project_permission(), so this hook being
// wrong in some edge case can't itself create a security hole.
export function usePermissions() {
  const { project } = useContext(DakiyStore)
  const [permissions, setPermissions] = useState(allFalse)
  const [isOrgAdmin, setIsOrgAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const resolve = async () => {
      if (!project?.id || !project?.organization_id) {
        setPermissions(allFalse)
        setIsOrgAdmin(false)
        setLoading(false)
        return
      }

      setLoading(true)

      const { data: orgAdmin } = await supabase.rpc('is_org_admin', {
        target_org_id: project.organization_id,
      })

      if (orgAdmin) {
        setIsOrgAdmin(true)
        setPermissions(allTrue)
        setLoading(false)
        return
      }

      setIsOrgAdmin(false)

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setPermissions(allFalse)
        setLoading(false)
        return
      }

      const { data: membership } = await supabase
        .from('team_members')
        .select('permissions, status')
        .eq('project_id', project.id)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle()

      setPermissions({ ...allFalse, ...(membership?.permissions || {}) })
      setLoading(false)
    }

    resolve()
  }, [project?.id, project?.organization_id])

  return { ...permissions, isOrgAdmin, loading }
}

// Project-independent org-admin check, for actions that aren't tied
// to any specific currently-selected project (e.g. "can I create a
// new project at all"). usePermissions() above needs an active
// project loaded to resolve anything; this doesn't.
export function useIsOrgAdmin() {
  const [isOrgAdmin, setIsOrgAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const resolve = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('id', user.id)
        .single()

      if (!profile?.organization_id) {
        setLoading(false)
        return
      }

      const { data: orgAdmin } = await supabase.rpc('is_org_admin', {
        target_org_id: profile.organization_id,
      })

      setIsOrgAdmin(!!orgAdmin)
      setLoading(false)
    }

    resolve()
  }, [])

  return { isOrgAdmin, loading }
}
