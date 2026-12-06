import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: 'Informe um e-mail válido.' })),
  password: z.string().min(1, 'Informe a senha.'),
})

export const passwordSchema = z.object({
  password: z.string().min(1, 'Informe a senha.'),
  confirmation: z.string().min(1, 'Confirme a senha.'),
}).refine(({ password, confirmation }) => password === confirmation, {
  path: ['confirmation'],
  error: 'As senhas devem ser iguais.',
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

export const weekdays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
const time = /^([01][0-9]|2[0-3]):[0-5][0-9]$/
const daySchema = z.object({ closed: z.boolean(), opens: z.string(), closes: z.string() })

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
})

export const completeStoreSchema = storeSchema.extend({
  name: storeSchema.shape.name.min(1, 'Informe o nome da loja.'),
  address: storeSchema.shape.address.min(1, 'Informe o endereço.'),
  hours: z.array(daySchema.refine(({ closed, opens, closes }) =>
    closed || (time.test(opens) && time.test(closes) && opens < closes),
  { error: 'Informe horários válidos ou marque o dia como fechado.' })).length(7),
})

export function splitLinks(links: string) {
  return links.split('\n').map((link) => link.trim()).filter(Boolean)
}

export type StoreValues = z.infer<typeof storeSchema>
