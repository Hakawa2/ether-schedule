import { z } from 'zod'

const dateSchema = z.iso.date({ error: 'Informe uma data válida.' })

export const eventSeriesSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título.').max(120),
  cadence: z.enum(['7', '14']),
  firstOn: dateSchema,
  startsTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Informe o horário.'),
  description: z.string().trim().max(4000),
  price: z.string().trim().regex(/^(\d{1,7}([.,]\d{1,2})?)?$/, 'Informe um valor em reais, como 20,00.'),
  prizes: z.string().trim().max(4000),
})

export const rescheduleEventSchema = z.object({ date: dateSchema })

export function priceToCents(price: string) {
  return Math.round(Number(price.replace(',', '.')) * 100)
}
