export interface EventSeries {
  id: string
  store_id: string
  title: string
  cadence_days: 7 | 14
  first_on: string
  starts_time: string
  description: string
  price_cents: number
  prizes: string
  revision: number
}

export interface EventStage {
  id: string
  series_id: string
  number: number
  store_id: string
  store_name: string
  starts_on: string
  starts_time: string
  starts_at: string
  title: string
  description: string
  price_cents: number
  prizes: string
  series_revision: number
  status: 'scheduled' | 'past'
}

export interface EventCalendar {
  stages: EventStage[]
  has_more: boolean
  series: EventSeries[]
  stores: { id: string; name: string }[]
}
