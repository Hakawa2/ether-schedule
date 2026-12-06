import type { AppClient } from '@/lib/supabase'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { firstLoginSchema, loginSchema } from './schemas'
import { FormField, FormNotice } from './form-field'
import { representativeRequest } from './representative-request'

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(22rem,0.85fr)_1fr]">
      <aside className="flex flex-col overflow-hidden border-b bg-card p-6 sm:p-10 lg:border-r lg:border-b-0 lg:p-14">
        <a href="/" className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Voltar à agenda
        </a>
        <div className="mt-12 lg:mt-auto">
          <CalendarDays className="mb-4 size-6 text-primary" aria-hidden="true" />
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">Agenda Éther</p>
          <p className="mt-3 text-sm text-muted-foreground">Administração de lojas e eventos</p>
        </div>
        <div aria-hidden="true" className="admin-calendar mt-12 hidden h-40 lg:block" />
      </aside>
      <div className="grid place-items-center px-5 py-10 sm:px-10 lg:py-20">{children}</div>
    </main>
  )
}

export const passwordSetupPath = '/admin/definir-senha'
export const passwordExistsMessage = 'Esta conta já possui senha. Entre com seu e-mail e senha.'

export function LoginForm({ client, message }: { client: AppClient | null; message?: string }) {
  const [firstLogin, setFirstLogin] = useState(false)
  const [activated, setActivated] = useState(false)

  return firstLogin
    ? <FirstLoginForm client={client} onBack={() => setFirstLogin(false)} onDone={() => {
      setActivated(true)
      setFirstLogin(false)
    }} />
    : <SignInForm client={client} message={message} activated={activated} onFirstLogin={() => setFirstLogin(true)} />
}

function SignInForm({ client, message, activated, onFirstLogin }: {
  client: AppClient | null
  message?: string
  activated: boolean
  onFirstLogin: () => void
}) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const submit = handleSubmit(async (values) => {
    if (!client) return
    try {
      const { error } = await client.auth.signInWithPassword(values)
      if (error) setError('root', { message: 'Confira o e-mail e a senha e tente novamente.' })
    } catch {
      setError('root', { message: 'Não foi possível conectar. Tente novamente.' })
    }
  })

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl"><h1>Entrar no painel</h1></CardTitle>
        <CardDescription>Acesse com a sua conta de administrador ou representante.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            {(errors.root?.message || message) && <FormNotice error>{errors.root?.message ?? message}</FormNotice>}
            {activated && <FormNotice>Senha definida. Entre com seu e-mail e senha.</FormNotice>}
            {!client && <FormNotice>O acesso ao painel ainda não foi configurado.</FormNotice>}
            <FormField label="E-mail" type="email" autoComplete="username" required
              error={errors.email?.message} {...register('email')} />
            <FormField label="Senha" type="password" autoComplete="current-password" required
              error={errors.password?.message} {...register('password')} />
            <Button disabled={isSubmitting || !client} type="submit" className="w-full">
              {isSubmitting ? 'Entrando…' : 'Entrar'} <ArrowRight data-icon="inline-end" />
            </Button>
          </FieldGroup>
        </form>
        <Button type="button" variant="outline" className="mt-3 w-full"
          disabled={!client || isSubmitting} onClick={onFirstLogin}>Primeiro login</Button>
      </CardContent>
    </Card>
  )
}

function FirstLoginForm({ client, onBack, onDone }: {
  client: AppClient | null; onBack: () => void; onDone: () => void
}) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(firstLoginSchema),
    defaultValues: { email: '', code: '', password: '' },
  })

  const submit = handleSubmit(async (values) => {
    if (!client) return
    const result = await representativeRequest<{ ok: true }>(client, { action: 'activate', ...values })
    if (result.error) setError('root', { message: result.error })
    else onDone()
  })

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl"><h1>Primeiro login</h1></CardTitle>
        <CardDescription>Use o código recebido do administrador para definir sua senha.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="E-mail" type="email" autoComplete="username" required
              error={errors.email?.message} {...register('email')} />
            <FormField label="Código de acesso" autoComplete="one-time-code" autoCapitalize="characters"
              spellCheck={false} maxLength={6} required error={errors.code?.message} {...register('code')} />
            <FormField label="Nova senha" type="password" autoComplete="new-password" required
              error={errors.password?.message} {...register('password')} />
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <Button type="submit" disabled={!client || isSubmitting}>
              {isSubmitting ? 'Salvando…' : 'Definir senha'}
            </Button>
          </FieldGroup>
        </form>
        <Button type="button" variant="ghost" disabled={isSubmitting} className="mt-3" onClick={onBack}>Voltar ao login</Button>
      </CardContent>
    </Card>
  )
}
