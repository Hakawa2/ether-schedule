export interface PublicStage {
  id: string
  number: number
  title: string
  description: string
  price_cents: number
  prizes: string
  starts_on: string
  starts_time: string
  starts_at: string
  store_name: string
  store_slug: string
  open: boolean
}

export interface PublicEventPage {
  stages: PublicStage[]
  has_more: boolean
}

export interface StageParticipants {
  open: boolean
  nicks: string[]
}
