import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
import { z } from 'npm:zod@4.6.7'

const payloadSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('invite'),
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().pipe(z.email()).refine((email) => email.endsWith('@ether.com.br')),
    phone: z.string().trim().max(40).regex(/^\+?[0-9() .-]+$/).refine((phone) => phone.replace(/\D/g, '').length >= 8),
  }),
  z.object({ action: z.literal('resend'), email: z.email() }),
])

const appUrl = new URL(Deno.env.get('APP_URL') ?? 'http://localhost:5173')
const headers = {
  'Access-Control-Allow-Origin': appUrl.origin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
}
const redirectTo = new URL('/admin/definir-senha', appUrl).href
const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

function reply(status: number, error?: string) {
  return Response.json(error ? { error } : { ok: true }, { status, headers })
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (request.method !== 'POST') return reply(405, 'Método inválido.')

  try {
    const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
    if (!token) return reply(401, 'Entre novamente para continuar.')

    const { data: { user }, error: authError } = await client.auth.getUser(token)
    if (authError || !user) return reply(401, 'Entre novamente para continuar.')

    const { data: master, error: profileError } = await client.from('admin_profiles').select('role')
      .eq('user_id', user.id).maybeSingle()
    if (profileError) return reply(503, 'Não foi possível verificar o acesso.')
    if (master?.role !== 'master') return reply(403, 'Seu perfil não pode enviar convites.')

    const parsed = payloadSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) return reply(400, 'Confira o nome, o e-mail e o telefone.')
    const input = parsed.data

    if (input.action === 'invite') {
      const { error } = await client.from('representative_invites').insert({
        name: input.name, email: input.email, phone: input.phone,
      })
      if (error?.code === '23505') return reply(409, 'Este e-mail já tem um cadastro. Consulte a lista de representantes.')
      if (error) return reply(503, 'Não foi possível registrar o representante.')
    }

    const { data: invite, error: inviteError } = await client.from('representative_invites')
      .select('email, nonce, user_id, sent_at').eq('email', input.email).maybeSingle()
    if (inviteError) return reply(503, 'Não foi possível consultar o convite.')
    if (!invite) return reply(404, 'Convite não encontrado.')

    let sendError
    if (invite.user_id) {
      // Only the provisioned UUID may receive a new link through this endpoint.
      const { data, error } = await client.auth.admin.getUserById(invite.user_id)
      if (error || data.user?.email?.toLowerCase() !== invite.email) {
        return reply(409, 'A conta do convite não corresponde ao e-mail cadastrado.')
      }
      const active = await client.rpc('representative_invite_is_active', { account: invite.user_id })
      if (active.error) return reply(503, 'Não foi possível verificar o convite.')
      if (active.data) return reply(409, 'O representante já definiu a senha.')

      const result = await client.auth.resetPasswordForEmail(invite.email, { redirectTo })
      sendError = result.error
    } else {
      const result = await client.auth.admin.inviteUserByEmail(invite.email, {
        redirectTo,
        data: { provisioning_nonce: invite.nonce },
      })
      sendError = result.error
    }

    const update = client.from('representative_invites')
      .update(sendError ? { status: 'failed' } : { status: 'sent', sent_at: new Date().toISOString() })
      .eq('email', invite.email)
    // A concurrent successful resend takes precedence over a failed first delivery.
    if (sendError) {
      if (invite.sent_at) update.eq('sent_at', invite.sent_at)
      else update.is('sent_at', null)
    }
    const { error: updateError } = await update
    if (updateError) return reply(503, 'Não foi possível atualizar a situação do convite. Atualize a lista antes de tentar de novo.')
    if (sendError) return reply(502, 'O convite não foi enviado. Confira o e-mail e tente reenviar pela lista.')
    return reply(200)
  } catch {
    return reply(500, 'Não foi possível processar o convite.')
  }
})
