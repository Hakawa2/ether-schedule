import { z } from 'zod'
import { normalizeStoreTime, storeTimePattern } from '../agenda/store-details'
import { storePaletteError } from '../agenda/store-profile-colors'

export { weekdays } from '../agenda/store-details'

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: 'Informe um e-mail válido.' })),
  password: z.string().min(1, 'Informe a senha.'),
})

export const firstLoginSchema = loginSchema.extend({
  email: loginSchema.shape.email.refine((email) => email.endsWith('@ether.com.br'), 'Informe o e-mail cadastrado.'),
  code: z.string().trim().toUpperCase().regex(/^[A-HJ-NP-Z2-9]{6}$/, 'Informe o código de seis caracteres.'),
  password: loginSchema.shape.password.max(256, 'A senha é muito longa.'),
})

export const inviteSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome.').max(120),
  identifier: z.string().trim().toLowerCase().min(1, 'Informe o e-mail.')
    .refine((value) => !value.includes('@') && z.email().safeParse(value + '@ether.com.br').success,
      'Informe a parte do e-mail antes de @ether.com.br.'),
  phone: z.string().trim().max(40).refine(
    (value) => /^\+?[0-9() .-]+$/.test(value) && value.replace(/\D/g, '').length >= 8,
    'Informe um telefone válido.',
  ),
})

const storeTime = z.string().transform(normalizeStoreTime)
const daySchema = z.object({ closed: z.boolean(), opens: storeTime, closes: storeTime }).superRefine((day, context) => {
  if (day.closed) return
  for (const field of ['opens', 'closes'] as const) {
    if (day[field] && !storeTimePattern.test(day[field])) {
      context.addIssue({ code: 'custom', path: [field], message: 'Informe uma hora entre 00:00 e 23:59.' })
    }
  }
})
const profileColors = z.object({ primary: z.string().trim(), secondary: z.string().trim(), text: z.string().trim() })
  .superRefine((colors, context) => {
    const message = storePaletteError(colors)
    if (message) context.addIssue({ code: 'custom', message })
  })

export const storeSchema = z.object({
  name: z.string().trim(),
  slug: z.string().trim().refine((value) => !value || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value),
    'Use letras minúsculas, números e hífens.'),
  address: z.string().trim(),
  phone: z.string().trim(),
  socialLinks: z.string().trim().refine((value) => splitLinks(value).every(
    (link) => z.url({ protocol: /^https?$/ }).safeParse(link).success,
  ), 'Informe links HTTP ou HTTPS, um por linha.'),
  hours: z.array(daySchema).length(7),
  colors: profileColors.optional(),
})

export const completeStoreSchema = storeSchema.extend({
  name: storeSchema.shape.name.min(1, 'Informe o nome da loja.'),
  address: storeSchema.shape.address.min(1, 'Informe o endereço.'),
  hours: z.array(daySchema.refine(({ closed, opens, closes }) =>
    closed || (storeTimePattern.test(opens) && storeTimePattern.test(closes) && opens < closes),
  { error: 'Informe horários válidos ou marque o dia como fechado.' })).length(7),
})

export function splitLinks(links: string) {
  return links.split('\n').map((link) => link.trim()).filter(Boolean)
}

export type StoreValues = z.infer<typeof storeSchema>
