import type { PublicEventPage, StageParticipants } from '@/agenda/types'
import type { StoreHours } from '@/agenda/store-details'
import type { EventCalendar } from '@/admin/events-types'
import type { AdminStore, Directory, Profile } from '@/admin/types'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Store = {
  id: string
  slug: string
  name: string
  logo_url: string | null
  logo_path: string | null
  banner_path: string | null
  address: string | null
  phone: string | null
  social_links: string[]
  hours: StoreHours[] | null
  color_primary: string | null
  color_secondary: string | null
  color_text: string | null
}

type Database = {
  public: {
    Tables: {
      stores: { Row: Store; Insert: never; Update: never; Relationships: [] }
    }
    Views: Record<never, never>
    Functions: {
      public_event_page: {
        Args: { store_slug?: string; show_past?: boolean; page_number?: number }
        Returns: PublicEventPage
      }
      public_stage_participants: { Args: { event_id: string }; Returns: StageParticipants | null }
      public_register_for_stage: {
        Args: { event_id: string; player_nick: string; player_email: string }
        Returns: 'registered' | 'invalid' | 'closed' | 'nick_taken'
      }
      public_cancel_stage_registration: {
        Args: { event_id: string; player_nick: string; player_email: string }
        Returns: 'cancelled' | 'unmatched' | 'closed' | 'limited'
      }
      admin_context: { Args: never; Returns: Profile | null }
      admin_store: { Args: never; Returns: AdminStore | null }
      admin_directory: { Args: never; Returns: Directory }
      admin_event_calendar: {
        Args: { filter_store?: string; page_number?: number }
        Returns: EventCalendar
      }
      admin_save_event_series: {
        Args: { event_id: string; expected_revision: number | null; details: Record<string, unknown> }
        Returns: string
      }
      admin_reschedule_event_stage: {
        Args: { stage_id: string; expected_revision: number; new_date: string }
        Returns: string
      }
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
