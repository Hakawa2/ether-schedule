import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Tabs } from 'radix-ui'
import { FormField, FormNotice } from '@/admin/form-field'
import { Button } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { AppClient } from '@/lib/supabase'
import { registrationSchema } from './registration-schema'
import { RegistrationSkeleton } from './registration-skeleton'
import type { RegistrationView } from './stage-registration'
import type { RegistrationStage, StageParticipants } from './types'

type RegistrationMode = 'register' | 'cancel'

function RegistrationForm({ client, stageId, nicks, mode, onSaved, onClosed, onBack, onPendingChange }: {
  client: AppClient
  stageId: string
  nicks: string[]
  mode: RegistrationMode
  onSaved: (message: string) => void
  onClosed: () => void
  onBack?: () => void
  onPendingChange?: (pending: boolean) => void
}) {
  const nickId = useId()
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: { nick: '', email: '' },
  })
  const cancel = mode === 'cancel'

  const submit = handleSubmit(async ({ nick, email }) => {
    const args = { event_id: stageId, player_nick: nick, player_email: email }
    onPendingChange?.(true)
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
          onSaved(data === 'registered' ? 'Inscrição confirmada.' : 'Inscrição cancelada.')
          return
        case 'closed':
          onClosed()
          return
        case 'nick_taken':
          setError('nick', { message: 'Este nick já está inscrito nesta etapa.' }, { shouldFocus: true })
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
    } finally {
      onPendingChange?.(false)
    }
  })

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      {!cancel && <h3 className="type-title-lg">Inscrever-se na etapa</h3>}
      <FieldGroup>
        {cancel ? <Field data-invalid={!!errors.nick}>
          <FieldLabel htmlFor={nickId}>Seu nick na lista</FieldLabel>
          <select id={nickId} className="w-full min-w-0 rounded-md border border-input bg-surface-container-lowest px-3"
            required aria-invalid={!!errors.nick} aria-describedby={errors.nick ? nickId + '-error' : undefined}
            {...register('nick')}>
            <option value="">Selecione seu nick</option>
            {nicks.map((nick) => <option key={nick} value={nick}>{nick}</option>)}
          </select>
          {errors.nick && <FieldError id={nickId + '-error'}>{errors.nick.message}</FieldError>}
        </Field> : <FormField label="Nick" required maxLength={40} autoComplete="nickname"
          hint="Seu nick aparece na lista pública de confirmados."
          error={errors.nick?.message} {...register('nick')} />}
        <FormField label={cancel ? 'E-mail da inscrição' : 'E-mail'} type="email" autoComplete="email"
          icon={Mail} required maxLength={254} error={errors.email?.message}
          hint={cancel ? 'Informe o mesmo e-mail usado na inscrição.' : 'Seu e-mail é privado e será usado para validar o cancelamento.'}
          {...register('email')} />
        {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
      </FieldGroup>
      <DialogFooter className="m-0 flex-col border-0 bg-transparent p-0">
        {onBack ? <Button type="button" variant="outline" disabled={isSubmitting} onClick={onBack}>Voltar aos inscritos</Button>
          : <DialogClose asChild><Button type="button" variant="outline" disabled={isSubmitting}>Cancelar</Button></DialogClose>}
        <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} variant={cancel ? 'destructive' : 'default'}>
          <ButtonProgressIcon pending={isSubmitting} />
          {cancel ? 'Confirmar cancelamento' : 'Confirmar inscrição'}
        </Button>
      </DialogFooter>
    </form>
  )
}

function ConfirmedList({ nicks, onRegister }: { nicks: string[]; onRegister?: () => void }) {
  return <div className="grid min-w-0 gap-4">
    <section aria-label="Participantes confirmados" className="grid gap-2">
      <h3 className="type-label-lg">Confirmados <span className="type-mono-sm text-link">({nicks.length})</span></h3>
      {nicks.length ? <ol tabIndex={0} aria-label="Nicks dos participantes confirmados"
        className="max-h-56 list-decimal divide-y overflow-y-auto rounded-md border bg-card py-2 ps-10 pe-3">
        {nicks.map((nick) => <li className="wrap-anywhere py-2 ps-1 marker:font-mono marker:text-link" key={nick}>{nick}</li>)}
      </ol> : <p className="rounded-md border bg-card p-3 text-sm text-muted-foreground">Ainda não há participantes.</p>}
    </section>
    <DialogFooter className="m-0 flex-col border-0 bg-transparent p-0">
      <DialogClose asChild><Button type="button" variant="outline" aria-label="Fechar lista de inscritos">Fechar</Button></DialogClose>
      {onRegister && <Button type="button" onClick={onRegister}>Inscrever-se</Button>}
    </DialogFooter>
  </div>
}

const tabClass = 'type-label-lg min-w-0 border-b-2 border-transparent px-2 py-2 text-start text-on-surface-variant data-[state=active]:border-link data-[state=active]:text-link disabled:opacity-50'

export function ParticipantsContent({
  client, stage, readOnly, initialView, stageClosed, onCountChange, onStageClosed, onViewChange,
}: {
  client: AppClient
  stage: RegistrationStage
  readOnly: boolean
  initialView: RegistrationView
  stageClosed: boolean
  onCountChange: (count: number) => void
  onStageClosed: () => void
  onViewChange: () => void
}) {
  const [result, setResult] = useState<StageParticipants>()
  const [failed, setFailed] = useState(false)
  const [notice, setNotice] = useState('')
  const [view, setView] = useState<RegistrationView | 'cancel'>(initialView)
  const [revision, setRevision] = useState(0)
  const [writing, setWriting] = useState(false)
  const id = stage.id
  const open = stage.open && !stageClosed
  const nicks = result?.nicks ?? []
  const showParticipants = view !== 'register'
  const canRegister = open && result?.open && !readOnly
  const canCancel = canRegister && nicks.length > 0

  function refresh() {
    setFailed(false)
    setResult(undefined)
    setRevision((current) => current + 1)
  }

  function changeView(nextView: RegistrationView | 'cancel') {
    onViewChange()
    setView(nextView)
  }

  function handleSaved(message: string) {
    setNotice(message)
    changeView('participants')
    refresh()
  }

  function handleClosed() {
    setNotice('')
    onStageClosed()
    changeView('participants')
    refresh()
  }

  useEffect(() => {
    if (!showParticipants) return

    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = await client.rpc('public_stage_participants', { event_id: id }).abortSignal(controller.signal)
        if (controller.signal.aborted) return
        setFailed(!!error || !data)
        if (!error && data) {
          setResult(data)
          onCountChange(data.nicks.length)
          if (!data.open) onStageClosed()
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      }
    })()
    return () => controller.abort()
  }, [client, id, onCountChange, onStageClosed, revision, showParticipants])

  if (view === 'register') {
    return <RegistrationForm client={client} stageId={id} nicks={[]} mode="register"
      onSaved={handleSaved} onClosed={handleClosed} />
  }

  const list = <ConfirmedList nicks={nicks} onRegister={canRegister ? () => changeView('register') : undefined} />

  return (
    <div className="grid gap-4">
      {notice && <FormNotice tone="success">{notice}</FormNotice>}
      {failed && <div className="flex flex-col items-start gap-2">
        <FormNotice error>Não foi possível carregar os participantes.</FormNotice>
        <Button variant="outline" onClick={refresh}>Tentar novamente</Button>
      </div>}
      {!result && !failed && <RegistrationSkeleton />}
      {result && (canCancel ? <Tabs.Root className="grid min-w-0 gap-4" value={view} activationMode="manual"
        onValueChange={(value) => {
          if (writing) return
          if (value === 'cancel') setNotice('')
          setView(value === 'cancel' ? 'cancel' : 'participants')
        }}>
        <Tabs.List aria-label="Inscrições da etapa" className="grid min-w-0 grid-cols-2 items-stretch gap-1 border-b">
          <Tabs.Trigger value="participants" className={tabClass} disabled={writing}>Lista de confirmados</Tabs.Trigger>
          <Tabs.Trigger value="cancel" className={tabClass}>Cancelar vaga</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="participants" className="min-w-0">{list}</Tabs.Content>
        <Tabs.Content value="cancel" className="min-w-0">
          <RegistrationForm client={client} stageId={id} nicks={nicks} mode="cancel"
            onSaved={handleSaved} onClosed={handleClosed} onPendingChange={setWriting}
            onBack={() => changeView('participants')} />
        </Tabs.Content>
      </Tabs.Root> : list)}
      {!open && <p className="text-sm text-muted-foreground">Inscrições encerradas.</p>}
    </div>
  )
}
