import { createServerSupabase } from './supabaseServer'
import type { CategoryOption, CountryOption, CurrencyOption } from './types'

export async function getMarketplaceTaxonomies(): Promise<{
  projectCategories: CategoryOption[]
  professionalCategories: CategoryOption[]
  countries: CountryOption[]
  currencies: CurrencyOption[]
}> {
  const supabase = await createServerSupabase()

  const [projCatsRes, proCatsRes, countriesRes, currenciesRes] = await Promise.all([
    supabase
      .from('marketplace_project_categories')
      .select('id, name, slug, parent_id, description, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase
      .from('marketplace_professional_categories')
      .select('id, name, slug, description, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase
      .from('marketplace_countries')
      .select('code, name, default_currency, phone_dial_code')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    supabase
      .from('marketplace_currencies')
      .select('code, name, symbol')
      .eq('is_active', true)
      .order('code', { ascending: true }),
  ])

  return {
    projectCategories: (projCatsRes.data || []) as CategoryOption[],
    professionalCategories: (proCatsRes.data || []) as CategoryOption[],
    countries: (countriesRes.data || []) as CountryOption[],
    currencies: (currenciesRes.data || []) as CurrencyOption[],
  }
}
