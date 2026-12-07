export interface RegistrationStage {
  id: string
  title: string
  starts_at: string
  store_name: string
  open: boolean
  price_cents?: number
}

export interface PublicStage extends RegistrationStage {
  participant_count: number
  number: number
  description: string
  price_cents: number
  prizes: string
  starts_on: string
  starts_time: string
  store_slug: string
}

export interface PublicEventPage {
  stages: PublicStage[]
  has_more: boolean
}

export interface StageParticipants {
  open: boolean
  nicks: string[]
}
