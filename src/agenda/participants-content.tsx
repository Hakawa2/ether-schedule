import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FormField, FormNotice } from '@/admin/form-field'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { AppClient } from '@/lib/supabase'
import { registrationSchema } from './registration-schema'
import type { RegistrationStage, StageParticipants } from './types'

type RegistrationMode = 'register' | 'cancel'

function RegistrationForm({ client, stageId, nicks, mode, onSaved, onClosed }: {
  client: AppClient
  stageId: string
  nicks: string[]
  mode: RegistrationMode
  onSaved: (message: string) => void
  onClosed: () => void
}) {
  const nickId = useId()
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: { nick: '', email: '' },
  })
  const cancel = mode === 'cancel'

  const submit = handleSubmit(async ({ nick, email }) => {
    const args = { event_id: stageId, player_nick: nick, player_email: email }
    try {
      const { data, error } = cancel
        ? await client.rpc('public_cancel_stage_registration', args)
        : await client.rpc('public_register_for_stage', args)
      if (error) {
        setError('root', { message: 'Não foi possível concluir a operação. Tente novamente.' })
        return
      }
      switch (data) {
        case 'registered':
        case 'cancelled':
          reset()
          onSaved(data === 'registered' ? 'Inscrição confirmada.' : 'Inscrição cancelada.')
          return
        case 'closed':
          onClosed()
          return
        case 'nick_taken':
          setError('nick', { message: 'Este nick já está inscrito nesta etapa.' })
          return
        case 'unmatched':
          setError('root', { message: 'Confira se você selecionou seu nick e informou o e-mail usado na inscrição.' })
          return
        case 'limited':
          setError('root', { message: 'Muitas tentativas de cancelamento. Aguarde e tente novamente.' })
          return
        default:
          setError('root', { message: 'Confira o nick e o e-mail informados.' })
      }
    } catch {
      setError('root', { message: 'Não foi possível conectar. Tente novamente.' })
    }
  })

  return (
    <form noValidate onSubmit={submit}>
      <FieldGroup>
        {cancel ? <Field data-invalid={!!errors.nick}>
          <FieldLabel htmlFor={nickId}>Seu nick na lista</FieldLabel>
          <select id={nickId} className="h-9 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
            required aria-invalid={!!errors.nick} aria-describedby={errors.nick ? nickId + '-error' : undefined}
            {...register('nick')}>
            <option value="">Selecione seu nick</option>
            {nicks.map((nick) => <option key={nick} value={nick}>{nick}</option>)}
          </select>
          {errors.nick && <FieldError id={nickId + '-error'}>{errors.nick.message}</FieldError>}
        </Field> : <FormField label="Nick" required maxLength={40} autoComplete="nickname"
          error={errors.nick?.message} {...register('nick')} />}
        <FormField label={cancel ? 'E-mail da inscrição' : 'E-mail'} type="email" autoComplete="email"
          required maxLength={254} error={errors.email?.message}
          hint={cancel ? undefined : 'Seu e-mail será usado para validar o cancelamento.'} {...register('email')} />
        {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
        <Button type="submit" disabled={isSubmitting} variant={cancel ? 'destructive' : 'default'}>
          {isSubmitting ? 'Enviando…' : cancel ? 'Confirmar cancelamento' : 'Confirmar inscrição'}
        </Button>
      </FieldGroup>
    </form>
  )
}

export function ParticipantsContent({ client, stage, readOnly, onCountChange }: {
  client: AppClient
  stage: RegistrationStage
  readOnly: boolean
  onCountChange: (count: number) => void
}) {
  const [result, setResult] = useState<StageParticipants>()
  const [failed, setFailed] = useState(false)
  const [notice, setNotice] = useState('')
  const [closed, setClosed] = useState(false)
  const [mode, setMode] = useState<RegistrationMode>('register')
  const [revision, setRevision] = useState(0)
  const id = stage.id
  const open = stage.open && result?.open && !closed
  const nicks = result?.nicks ?? []

  function refresh() {
    setFailed(false)
    setRevision((current) => current + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = await client.rpc('public_stage_participants', { event_id: id }).abortSignal(controller.signal)
        if (controller.signal.aborted) return
        setFailed(!!error || !data)
        if (!error && data) {
          setResult(data)
          onCountChange(data.nicks.length)
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    })()
    return () => controller.abort()
  }, [client, id, onCountChange, revision])

  return (
    <div className="grid gap-4">
      {notice && <FormNotice>{notice}</FormNotice>}
      {failed && <div className="flex flex-col items-start gap-2">
        <FormNotice error>Não foi possível carregar os participantes.</FormNotice>
        <Button variant="outline" onClick={refresh}>Tentar novamente</Button>
      </div>}
      {!result && !failed && <p role="status" className="text-sm text-muted-foreground">Carregando participantes…</p>}
      {result && <>
        <section aria-label="Participantes confirmados" className="grid gap-2">
          <h3 className="text-sm font-semibold">Confirmados ({nicks.length})</h3>
          {nicks.length ? <ol className="max-h-36 list-decimal overflow-y-auto rounded-lg border py-2 pl-9 pr-3 text-sm">
            {nicks.map((nick) => <li className="break-words py-0.5" key={nick}>{nick}</li>)}
          </ol> : <p className="text-sm text-muted-foreground">Ainda não há participantes.</p>}
        </section>
        {!readOnly && open && !failed ? <>
          <RegistrationForm key={mode} client={client} stageId={id} nicks={nicks} mode={mode} onSaved={(message) => {
            setNotice(message)
            if (mode === 'cancel') setMode('register')
            refresh()
          }} onClosed={() => {
            setNotice('')
            setClosed(true)
            refresh()
          }} />
          {(mode === 'cancel' || nicks.length > 0) && <Button variant="ghost" className="justify-self-start"
            onClick={() => { setNotice(''); setMode(mode === 'cancel' ? 'register' : 'cancel') }}>
            {mode === 'cancel' ? 'Voltar à inscrição' : 'Cancelar minha inscrição'}
          </Button>}
        </> : !open && <p className="text-sm text-muted-foreground">Inscrições encerradas.</p>}
      </>}
    </div>
  )
}
