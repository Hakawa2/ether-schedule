import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
import { z } from 'npm:zod@4.6.7'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email())
  .refine((email) => email.endsWith('@ether.com.br'))
const payloadSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('register'),
    name: z.string().trim().min(1).max(120),
    email: emailSchema,
    phone: z.string().trim().max(40).regex(/^\+?[0-9() .-]+$/).refine((phone) => phone.replace(/\D/g, '').length >= 8),
  }),
  z.object({ action: z.literal('reissue'), email: emailSchema }),
  z.object({ action: z.literal('remove'), registrationId: z.uuid() }),
  z.object({
    action: z.literal('activate'),
    email: emailSchema,
    code: z.string().trim().toUpperCase().regex(/^[A-HJ-NP-Z2-9]{6}$/),
    password: z.string().min(1).max(256),
  }),
])
type Payload = z.infer<typeof payloadSchema>

const appUrl = new URL(Deno.env.get('APP_URL') ?? 'http://localhost:5173')
const headers = {
  'Access-Control-Allow-Origin': appUrl.origin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
  Vary: 'Origin',
}
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const client = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})
const encoder = new TextEncoder()
const hmacKey = crypto.subtle.importKey(
  'raw', encoder.encode(Deno.env.get('REPRESENTATIVE_CODE_SECRET') ?? serviceKey),
  { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
)

function reply(status: number, body: { error: string } | { ok: true } | { code: string }) {
  return Response.json(body, { status, headers })
}

async function digest(value: string) {
  const signed = await crypto.subtle.sign('HMAC', await hmacKey, encoder.encode(value))
  return Array.from(new Uint8Array(signed), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function generateCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => alphabet[byte % alphabet.length]).join('')
}

async function activate(input: Extract<Payload, { action: 'activate' }>, request: Request) {
  // Use the gateway-appended address. Account limits apply independently of the source bucket.
  const origin = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'
  const [codeDigest, sourceDigest] = await Promise.all([
    digest(`code:${input.email}:${input.code}`),
    digest(`origin:${origin}`),
  ])
  const reservation = await client.rpc('reserve_representative_activation', {
    target_email: input.email, digest: codeDigest, source_digest: sourceDigest,
  })
  if (reservation.error) return reply(503, { error: 'Não foi possível verificar o código. Tente novamente.' })
  const result = reservation.data
  if (result?.status === 'limited') return reply(429, { error: 'Muitas tentativas. Aguarde e tente novamente.' })
  if (result?.status === 'active') return reply(409, { error: 'Esta conta já possui senha. Volte ao login.' })
  if (result?.status === 'busy') return reply(409, { error: 'Já existe uma ativação em andamento. Aguarde e tente novamente.' })
  if (result?.status !== 'reserved') return reply(400, { error: 'E-mail ou código inválido. Confira os dados ou solicite outro código.' })

  try {
    const attributes = {
      password: input.password,
      email_confirm: true,
      app_metadata: { representative_activation_ticket: result.ticket },
    }
    const authResult = result.user_id
      ? await client.auth.admin.updateUserById(result.user_id, attributes)
      : await client.auth.admin.createUser({ ...attributes, email: input.email })

    if (!authResult.error) return reply(200, { ok: true })
    if (authResult.error.code === 'weak_password') {
      return reply(400, { error: 'A senha não atende aos requisitos do projeto. Escolha outra senha.' })
    }
    return reply(409, { error: 'Não foi possível definir a primeira senha. Tente entrar ou peça um novo código ao administrador.' })
  } finally {
    // On success the Auth trigger consumed the ticket. On failure only this reservation may be released.
    await client.rpc('release_representative_activation', { target_email: input.email, ticket: result.ticket })
      .then(() => undefined, () => undefined)
  }
}

async function manage(input: Exclude<Payload, { action: 'activate' }>, request: Request) {
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return reply(401, { error: 'Entre novamente para continuar.' })
  const { data: { user }, error } = await client.auth.getUser(token)
  if (error || !user) return reply(401, { error: 'Entre novamente para continuar.' })
  const profile = await client.from('admin_profiles').select('role').eq('user_id', user.id).maybeSingle()
  if (profile.error) return reply(503, { error: 'Não foi possível verificar o acesso.' })
  if (profile.data?.role !== 'master') return reply(403, { error: 'Seu perfil não pode gerenciar representantes.' })

  if (input.action === 'remove') return await removeRepresentative(user.id, input.registrationId)

  const code = generateCode()
  const result = await client.rpc('issue_representative_code', {
    target_email: input.email,
    digest: await digest(`code:${input.email}:${code}`),
    ...(input.action === 'register'
      ? { representative_name: input.name, representative_phone: input.phone }
      : {}),
  })
  if (result.error) return reply(503, { error: 'Não foi possível gerar o código. Tente novamente.' })
  switch (result.data) {
    case 'issued': return reply(200, { code })
    case 'duplicate': return reply(409, { error: 'Este e-mail já tem um cadastro. Consulte a lista de representantes.' })
    case 'active': return reply(409, { error: 'O e-mail já está associado a uma conta com acesso.' })
    case 'removing': return reply(409, { error: 'Conclua a exclusão deste representante antes de gerar um novo código.' })
    case 'missing': return reply(404, { error: 'Representante não encontrado.' })
    case 'busy': return reply(409, { error: 'Uma ativação está em andamento. Aguarde e tente novamente.' })
    default: return reply(503, { error: 'Não foi possível gerar o código.' })
  }
}

async function removeRepresentative(actorId: string, registrationId: string) {
  const args = { actor_id: actorId, target_registration: registrationId }
  const started = await client.rpc('begin_representative_removal', args)
  if (started.error) return reply(503, { error: 'Não foi possível confirmar a revogação. Tente novamente.' })
  switch (started.data?.status) {
    case 'forbidden': return reply(403, { error: 'A exclusão é permitida somente para cadastros de representantes.' })
    case 'removed': return reply(200, { ok: true })
    case 'revoked': break
    default: return reply(503, { error: 'Não foi possível confirmar a revogação. Tente novamente.' })
  }

  // The Auth API revokes credentials and sessions while retaining any Storage ownership references.
  // Check the durable state even when the response to the Auth call was lost.
  try {
    await client.auth.admin.deleteUser(started.data.user_id, true)
  } catch {
    // The next call confirms whether Auth committed the deletion.
  }
  const finished = await client.rpc('finish_representative_removal', args).then((result) => result, () => null)
  if (finished?.data === 'removed') return reply(200, { ok: true })
  return reply(503, { error: 'O acesso foi revogado. Tente novamente para concluir a exclusão da conta.' })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') return reply(405, { error: 'Método inválido.' })
  try {
    const parsed = payloadSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return reply(400, { error: 'Confira os campos e tente novamente.' })
    return parsed.data.action === 'activate' ? await activate(parsed.data, request) : await manage(parsed.data, request)
  } catch {
    return reply(500, { error: 'Não foi possível processar o pedido.' })
  }
})
