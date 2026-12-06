import type { AdminStore, Directory, Profile } from '@/admin/types'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Store = {
  id: string
  slug: string
  name: string
  logo_url: string | null
  logo_path: string | null
}

type Database = {
  public: {
    Tables: {
      stores: { Row: Store; Insert: never; Update: never; Relationships: [] }
    }
    Views: Record<never, never>
    Functions: {
      admin_context: { Args: never; Returns: Profile | null }
      admin_store: { Args: never; Returns: AdminStore | null }
      admin_directory: { Args: never; Returns: Directory }
      admin_save_store: {
        Args: {
          details: Record<string, unknown>
          expected_revision: number
          finish: boolean
          create_draft?: boolean
        }
        Returns: AdminStore
      }
    }
  }
}

export type AppClient = SupabaseClient<Database>

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const supabase = url && publishableKey?.startsWith('sb_publishable_')
  ? createClient<Database>(url, publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })
  : null
