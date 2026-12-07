import type { AppClient } from '@/lib/supabase'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldUser } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { Card, CardContent } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { firstLoginSchema, loginSchema } from './schemas'
import { FormField, FormNotice } from './form-field'
import { representativeRequest } from './representative-request'

export const passwordSetupPath = '/admin/definir-senha'
export const passwordExistsMessage = 'Esta conta já possui senha. Entre com seu e-mail e senha.'

export function LoginForm({ client, message }: { client: AppClient | null; message?: string }) {
  const [firstLogin, setFirstLogin] = useState(false)
  const [activated, setActivated] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const hasNavigated = useRef(false)
  const Icon = firstLogin ? KeyRound : ShieldUser

  useEffect(() => {
    if (hasNavigated.current) heading.current?.focus()
  }, [firstLogin])

  function navigateToFirstLogin(value: boolean) {
    hasNavigated.current = true
    setFirstLogin(value)
  }

  return (
    <div className="grid min-w-0 gap-6">
      <header className="grid justify-items-center gap-2 text-center">
        <span className="grid size-11 place-items-center rounded-sm border bg-surface-container-high text-secondary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h1 ref={heading} tabIndex={-1} className="type-headline-lg">
          {firstLogin ? 'Primeiro login' : 'Entrar no painel'}
        </h1>
        <p className="type-body-md text-on-surface-variant">
          {firstLogin
            ? 'Use o e-mail cadastrado e o código recebido do administrador para definir sua senha.'
            : 'Acesse a Agenda Éther com sua conta de administrador ou representante.'}
        </p>
      </header>
      {firstLogin
        ? <FirstLoginForm client={client} onBack={() => navigateToFirstLogin(false)} onDone={() => {
          setActivated(true)
          navigateToFirstLogin(false)
        }} />
        : <SignInForm client={client} message={message} activated={activated} onFirstLogin={() => navigateToFirstLogin(true)} />}
    </div>
  )
}

function PasswordField(props: Omit<ComponentProps<typeof FormField>, 'type' | 'icon' | 'endAction'>) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return <FormField {...props} type={visible ? 'text' : 'password'} icon={LockKeyhole}
    autoCapitalize="none" autoCorrect="off" spellCheck={false}
    endAction={<Button type="button" variant="ghost" size="icon"
      aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisible(!visible)}>
      <Icon aria-hidden="true" />
    </Button>} />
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
    <Card>
      <CardContent className="grid gap-4 sm:px-6">
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            {(errors.root?.message || message) && <FormNotice error>{errors.root?.message ?? message}</FormNotice>}
            {activated && <FormNotice tone="success">Senha definida. Entre com seu e-mail e senha.</FormNotice>}
            {!client && <FormNotice>O acesso ao painel ainda não foi configurado.</FormNotice>}
            <FormField label="E-mail" icon={Mail} type="email" autoComplete="username" required
              error={errors.email?.message} {...register('email')} />
            <PasswordField label="Senha" autoComplete="current-password" required
              error={errors.password?.message} {...register('password')} />
            <Button disabled={isSubmitting || !client} aria-busy={isSubmitting} type="submit" className="w-full">
              Entrar <ButtonProgressIcon pending={isSubmitting} icon={ArrowRight} position="end" />
            </Button>
          </FieldGroup>
        </form>
        <div className="grid justify-items-center gap-1 border-t pt-4 text-center">
          <p className="type-body-md text-on-surface-variant">Recebeu um código de acesso?</p>
          <Button type="button" variant="link" disabled={!client || isSubmitting} onClick={onFirstLogin}>Primeiro login</Button>
        </div>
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
    <Card>
      <CardContent className="grid gap-4 sm:px-6">
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="E-mail" icon={Mail} type="email" autoComplete="username" required
              error={errors.email?.message} {...register('email')} />
            <FormField label="Código de acesso" autoComplete="one-time-code" autoCapitalize="characters"
              className="font-mono tracking-wider uppercase" hint="Código de uso único de seis caracteres."
              spellCheck={false} maxLength={6} required error={errors.code?.message} {...register('code')} />
            <PasswordField label="Nova senha" autoComplete="new-password" required
              error={errors.password?.message} {...register('password')} />
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <Button type="submit" className="w-full" disabled={!client || isSubmitting} aria-busy={isSubmitting}>
              <ButtonProgressIcon pending={isSubmitting} /> Definir senha
            </Button>
          </FieldGroup>
        </form>
        <div className="grid justify-items-center border-t pt-4">
          <Button type="button" variant="link" disabled={isSubmitting} onClick={onBack}>Voltar ao login</Button>
        </div>
      </CardContent>
    </Card>
  )
}
