import { FunctionsHttpError } from '@supabase/supabase-js'
import type { AppClient } from '@/lib/supabase'

export async function representativeRequest<T>(client: AppClient, body: object):
Promise<{ data: T; error?: never } | { data?: never; error: string }> {
  try {
    const { data, error } = await client.functions.invoke<T>('manage-representatives', { body })
    if (error instanceof FunctionsHttpError) {
      const result = await error.context.json().catch(() => null)
      if (typeof result?.error === 'string') return { error: result.error }
    }
    if (!error && data) return { data }
  } catch {
    // Network and malformed responses use the same retry message.
  }
  return { error: 'Não foi possível concluir a operação. Tente novamente.' }
}
