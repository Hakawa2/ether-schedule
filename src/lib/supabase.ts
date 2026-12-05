import { createClient } from '@supabase/supabase-js'

export interface Store {
  id: string
  slug: string
  name: string
  logo_url: string | null
}

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const supabase = url && publishableKey?.startsWith('sb_publishable_')
  ? createClient(url, publishableKey)
  : null
