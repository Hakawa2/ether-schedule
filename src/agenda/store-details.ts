export const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
export const storeTimePattern = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/

export interface StoreHours {
  closed: boolean
  opens: string
  closes: string
}

export function normalizeStoreTime(value: string) {
  const time = value.trim()
  if (/^\d{3,4}$/.test(time)) return time.slice(0, -2).padStart(2, '0') + ':' + time.slice(-2)
  return /^\d:\d{2}$/.test(time) ? '0' + time : time
}

export function getStoreLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined
  } catch {
    return undefined
  }
}
