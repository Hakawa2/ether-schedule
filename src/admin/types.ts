import type { StoreValues } from './schemas'

export interface Profile {
  id: string
  name: string
  role: 'master' | 'representatives'
  ready: boolean
}

export interface AdminStore {
  id: string
  name: string
  slug: string
  logo_url: string | null
  address: string | null
  phone: string | null
  social_links: string[]
  hours: StoreValues['hours'] | null
  logo_path: string | null
  banner_path: string | null
  color_primary: string | null
  color_secondary: string | null
  color_text: string | null
  completed: boolean
  revision: number
  published: boolean
}

export interface Representative {
  id: string
  name: string
  email: string
  phone: string
  store: string | null
  status: 'pending' | 'sent' | 'failed' | 'active' | 'removing'
}

export interface Directory {
  representatives: Representative[]
  stores: (AdminStore & { representative: string | null })[]
}
