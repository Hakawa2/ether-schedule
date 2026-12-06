import { z } from 'zod'

export const registrationSchema = z.object({
  nick: z.string().trim().min(1, 'Informe seu nick.').max(40, 'Use até 40 caracteres.'),
  email: z.string().trim().max(254).toLowerCase().pipe(z.email({ error: 'Informe um e-mail válido.' })),
})
