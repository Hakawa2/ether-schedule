import type { AppClient } from '@/lib/supabase'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { loginSchema, passwordSchema } from './schemas'
import { FormField, FormNotice } from './form-field'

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

export function LoginForm({ client, message }: { client: AppClient | null; message?: string }) {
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
      </CardContent>
    </Card>
  )
}

export function PasswordForm({ client, onDone }: { client: AppClient; onDone: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '', confirmation: '' },
  })

  const submit = handleSubmit(async ({ password }) => {
    try {
      const { error } = await client.auth.updateUser({ password })
      if (!error) onDone()
      else setError('root', { message: 'Não foi possível definir a senha. Confira a política de senha ou solicite um novo convite.' })
    } catch {
      setError('root', { message: 'Não foi possível conectar. Tente novamente.' })
    }
  })

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl"><h1>Definir senha</h1></CardTitle>
        <CardDescription>Use esta senha junto com seu e-mail para entrar no painel.</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <FormField label="Nova senha" type="password" autoComplete="new-password" required
              error={errors.password?.message} {...register('password')} />
            <FormField label="Confirmar senha" type="password" autoComplete="new-password" required
              error={errors.confirmation?.message} {...register('confirmation')} />
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : 'Salvar senha'}</Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
