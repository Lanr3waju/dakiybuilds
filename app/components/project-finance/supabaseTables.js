'use client'
import { createClient } from '@/app/components/utils/supabase/client'

const supabase = createClient()
const EVIDENCE_BUCKET = 'expenditure-evidence'

export const registerExpenditure = async (
  { amount, category, description, beneficiary, evidence },
  projectId
) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const demoEmail = (process.env.NEXT_PUBLIC_DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  if (
    (user?.email && user.email.toLowerCase() === demoEmail) ||
    (typeof window !== 'undefined' && (window.__DAKIY_IS_DEMO || document.cookie.includes('dakiy-is-demo=true') || window.localStorage?.getItem('dakiy-is-demo') === 'true'))
  ) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'record an expenditure',
            trigger: 'mutation',
          },
        })
      )
    }
    return {
      error: {
        message: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
        code: 'DEMO_RESTRICTED',
      },
    }
  }

  let addedByName = user?.email || null
  if (user?.id) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()
    if (profile?.full_name) addedByName = profile.full_name
  }

  let evidencePath = null
  let evidenceUrl = null

  if (evidence) {
    evidencePath = `${projectId}/${Date.now()}-${evidence.name}`
    const { error: uploadError } = await supabase.storage
      .from(EVIDENCE_BUCKET)
      .upload(evidencePath, evidence)

    if (uploadError) {
      return { error: uploadError }
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(EVIDENCE_BUCKET).getPublicUrl(evidencePath)
    evidenceUrl = publicUrl
  }

  const { data, error } = await supabase
    .from('expenditures')
    .insert([
      {
        amount,
        category,
        description,
        beneficiary,
        user_id: user?.id,
        project_id: projectId,
        added_by: user?.id,
        added_by_name: addedByName,
        evidence_path: evidencePath,
        evidence_url: evidenceUrl,
      },
    ])
    .select()
    .single()

  if (error) {
    console.error('Error registering expenditure:', error)
    return { error }
  }

  return { data }
}

export const getExpendituresByProjectId = async (projectId) => {
  const { data: expenditures, error } = await supabase
    .from('expenditures')
    .select('*')
    .eq('project_id', projectId)

  if (error) {
    console.error('Error fetching expenditures:', error)
    return []
  }
  return expenditures
}

export const setBudget = async (
  { Labor, Material, Equipment, Subcontractor, Others },
  projectId
) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const demoEmail = (process.env.NEXT_PUBLIC_DEMO_USER_EMAIL || 'dakiybuilds@gmail.com').toLowerCase()
  if (
    (user?.email && user.email.toLowerCase() === demoEmail) ||
    (typeof window !== 'undefined' && (window.__DAKIY_IS_DEMO || document.cookie.includes('dakiy-is-demo=true') || window.localStorage?.getItem('dakiy-is-demo') === 'true'))
  ) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'update project budget',
            trigger: 'mutation',
          },
        })
      )
    }
    return {
      error: {
        message: 'Demo Sandbox is read-only. Please create an account or request a demo to save your changes.',
        code: 'DEMO_RESTRICTED',
      },
    }
  }

  const { data, error } = await supabase
    .from('budgets')
    .upsert(
      [
        {
          Labor,
          Material,
          Equipment,
          Subcontractor,
          Others,
          user_id: user?.id,
          project_id: projectId,
        },
      ],
      { onConflict: 'project_id' }
    )
    .select()
    .single()

  if (error) {
    console.error('Error setting budget:', error)
    return { error }
  }
  return { data }
}

export const getBudgetsByProjectId = async (projectId) => {
  const { data: budgets, error } = await supabase
    .from('budgets')
    .select('Labor, Material, Equipment, Subcontractor, Others')
    .eq('project_id', projectId)

  if (error) {
    console.error('Error fetching budgets:', error)
    return []
  }
  return budgets
}
