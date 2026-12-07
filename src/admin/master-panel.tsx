import { zodResolver } from '@hookform/resolvers/zod'
import type { AppClient } from '@/lib/supabase'
import { UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'
import { FormField, FormNotice } from './form-field'
import { inviteSchema, weekdays } from './schemas'
import type { Directory, Representative } from './types'
import { representativeRequest } from './representative-request'
import { RemoveRepresentativeDialog } from './remove-representative-dialog'

const statuses = { pending: 'Aguardando primeiro acesso', sent: 'Aguardando primeiro acesso', failed: 'Código necessário', active: 'Ativo', removing: 'Acesso revogado · exclusão pendente' }

function AccessCode({ code }: { code: string }) {
  const [feedback, setFeedback] = useState('')
  const [copying, setCopying] = useState(false)
  async function copy() {
    setCopying(true)
    try {
      await navigator.clipboard.writeText(code)
      setFeedback('Código copiado.')
    } catch {
      setFeedback('Copie o código manualmente.')
    } finally {
      setCopying(false)
    }
  }
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border p-3">
      <p className="text-sm">Compartilhe o código com o representante. Ele vale por 24 horas.</p>
      <div className="flex flex-wrap items-center gap-3">
        <code className="text-lg font-semibold tracking-widest">{code}</code>
        <Button type="button" size="sm" variant="outline" disabled={copying} aria-busy={copying} onClick={() => void copy()}>
          <ButtonProgressIcon pending={copying} /> Copiar código
        </Button>
      </div>
      {feedback && <p role="status" className="text-sm text-muted-foreground">{feedback}</p>}
    </div>
  )
}

function RegisterRepresentativeForm({ client, onRegistered }: {
  client: AppClient; onRegistered: (email: string, code: string) => void
}) {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: '', identifier: '', phone: '' },
  })
  const submit = handleSubmit(async ({ name, identifier, phone }) => {
    const email = identifier + '@ether.com.br'
    const result = await representativeRequest<{ code: string }>(client, {
      action: 'register', name, email, phone,
    })
    if (result.error !== undefined) setError('root', { message: result.error })
    else {
      reset()
      onRegistered(email, result.data.code)
    }
  })

  return (
    <Card>
      <CardHeader><CardTitle>Novo representante</CardTitle></CardHeader>
      <CardContent>
        <form noValidate onSubmit={submit}>
          <FieldGroup>
            <FormField label="Nome" required autoComplete="name" {...register('name')} error={errors.name?.message} />
            <FormField label="E-mail" required inputMode="email" autoCapitalize="none"
              suffix={<span className="text-sm text-muted-foreground">@ether.com.br</span>}
              {...register('identifier')} error={errors.identifier?.message} />
            <FormField label="Telefone" required type="tel" autoComplete="tel"
              {...register('phone')} error={errors.phone?.message} />
            {errors.root?.message && <FormNotice error>{errors.root.message}</FormNotice>}
            <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              <ButtonProgressIcon pending={isSubmitting} icon={UserPlus} /> Cadastrar e gerar código
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export function MasterPanel({ client, section }: { client: AppClient; section: 'stores' | 'representatives' }) {
  const [directory, setDirectory] = useState<Directory>()
  const [loadError, setLoadError] = useState(false)
  const [revision, setRevision] = useState(0)
  const [settledRevision, setSettledRevision] = useState(-1)
  const [issuing, setIssuing] = useState<string>()
  const [issueError, setIssueError] = useState<string>()
  const [removedName, setRemovedName] = useState<string>()
  const [issuedCode, setIssuedCode] = useState<{ email: string; code: string }>()
  const loading = settledRevision !== revision
  const refresh = () => setRevision((current) => current + 1)

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = await client.rpc('admin_directory').abortSignal(controller.signal)
        if (controller.signal.aborted) return
        setLoadError(!!error || !data)
        if (data) setDirectory(data)
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      } finally {
        if (!controller.signal.aborted) setSettledRevision(revision)
      }
    })()
    return () => controller.abort()
  }, [client, revision])

  async function reissue(email: string) {
    setIssueError(undefined)
    setIssuedCode(undefined)
    setIssuing(email)
    try {
      const result = await representativeRequest<{ code: string }>(client, { action: 'reissue', email })
      if (result.error !== undefined) setIssueError(result.error)
      else setIssuedCode({ email, code: result.data.code })
      refresh()
    } finally {
      setIssuing(undefined)
    }
  }

  function representativeRemoved(person: Representative) {
    setIssuedCode((current) => current?.email === person.email ? undefined : current)
    setDirectory((current) => current && {
      ...current,
      representatives: current.representatives.filter((representative) => representative.id !== person.id),
    })
    setRemovedName(person.name)
    refresh()
  }

  return (
    <div className={section === 'representatives' ? 'grid items-start gap-5 xl:grid-cols-[1fr_22rem]' : 'grid gap-5'}>
      <Card className="min-w-0">
        <CardHeader><CardTitle>{section === 'stores' ? 'Lojas cadastradas' : 'Representantes cadastrados'}</CardTitle></CardHeader>
        <CardContent className="relative flex flex-col gap-4">
          {!loading && loadError && <><FormNotice error>Não foi possível carregar o cadastro.</FormNotice>
            <Button variant="outline" onClick={refresh} className="self-start">Tentar novamente</Button></>}
          {loading && <LoadingRegion label={section === 'stores' ? 'Carregando lojas cadastradas…' : 'Carregando representantes…'}
            className={directory ? 'pointer-events-none absolute inset-x-4 top-0' : undefined}>
            {directory ? <Skeleton className="h-1 w-full" /> : <div className="divide-y">
              {[0, 1, 2].map((index) => <div key={index} className="grid gap-2 py-4 first:pt-0 last:pb-0">
                <Skeleton className="h-5 w-48 max-w-full" />
                {section === 'representatives' && <Skeleton className="h-4 w-40" />}
              </div>)}
            </div>}
          </LoadingRegion>}
          {issueError && <FormNotice error>{issueError}</FormNotice>}
          {section === 'representatives' && removedName && <FormNotice tone="success">{removedName} foi excluído do painel.</FormNotice>}
          {section === 'representatives' && issuedCode && <div className="flex flex-col gap-2">
            <p className="break-all text-sm font-medium">{issuedCode.email}</p>
            <AccessCode key={issuedCode.code} code={issuedCode.code} />
          </div>}
          {section === 'stores' && directory && (
            directory.stores.length ? <div className="divide-y">
              {directory.stores.map((store) => {
                const bucket = client.storage.from('store-media')
                const logo = store.logo_path ? bucket.getPublicUrl(store.logo_path).data.publicUrl : store.logo_url
                const banner = store.banner_path ? bucket.getPublicUrl(store.banner_path).data.publicUrl : null
                return (
                  <details key={store.id} className="py-4 first:pt-0 last:pb-0">
                    <summary className="cursor-pointer font-medium">{store.name} <Badge className="ms-2" variant={store.published ? 'success' : 'muted'}>
                      {store.published ? 'Publicada' : 'Rascunho'}
                    </Badge></summary>
                    <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[8rem_1fr]">
                      <dt className="text-muted-foreground">Responsável</dt><dd>{store.representative ?? 'Sem vínculo'}</dd>
                      <dt className="text-muted-foreground">Slug</dt><dd className="break-all">{store.slug}</dd>
                      <dt className="text-muted-foreground">Endereço</dt><dd>{store.address || '—'}</dd>
                      <dt className="text-muted-foreground">Telefone</dt><dd>{store.phone || '—'}</dd>
                      {store.hours && <>
                        <dt className="text-muted-foreground">Horários</dt>
                        <dd>{store.hours.map((day, index) => <div key={weekdays[index]}>
                          {weekdays[index]} · {day.closed ? 'Fechado' : `${day.opens || '—'} a ${day.closes || '—'}`}
                        </div>)}</dd>
                      </>}
                      {!!store.social_links.length && <>
                        <dt className="text-muted-foreground">Redes sociais</dt>
                        <dd className="flex flex-col gap-1">{store.social_links.map((link, index) =>
                          <a key={index} href={link} className="break-all text-link underline">{link}</a>,
                        )}</dd>
                      </>}
                      {(logo || banner) && <><dt className="text-muted-foreground">Imagens</dt>
                        <dd className="flex flex-wrap gap-2">
                          {logo && <img src={logo} alt="Logo da loja" className="h-16 max-w-full rounded-md object-contain" />}
                          {banner && <img src={banner} alt="Banner da loja" className="h-16 max-w-full rounded-md object-contain" />}
                        </dd></>}
                    </dl>
                  </details>
                )
              })}
            </div> : <p className="text-sm text-muted-foreground">Nenhuma loja cadastrada.</p>
          )}
          {section === 'representatives' && directory && (
            directory.representatives.length ? <ul className="divide-y">
              {directory.representatives.map((person) => (
                <li key={person.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-medium">{person.name}</p>
                    <p className="break-all text-sm text-muted-foreground">{person.email} · {person.phone}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                      <Badge variant={person.status === 'active' ? 'success' : 'warning'}>{statuses[person.status]}</Badge>
                      {person.store ?? 'Sem loja vinculada'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {person.status !== 'active' && person.status !== 'removing' &&
                      <Button variant="outline" size="sm" disabled={!!issuing} aria-busy={issuing === person.email}
                        onClick={() => void reissue(person.email)}>
                        <ButtonProgressIcon pending={issuing === person.email} /> Gerar novo código
                      </Button>}
                    <RemoveRepresentativeDialog client={client} person={person}
                      onRemoved={() => representativeRemoved(person)}
                      onRetryNeeded={() => {
                        setIssuedCode((current) => current?.email === person.email ? undefined : current)
                        refresh()
                      }} />
                  </div>
                </li>
              ))}
            </ul> : <p className="text-sm text-muted-foreground">Nenhum representante cadastrado.</p>
          )}
        </CardContent>
      </Card>
      {section === 'representatives' && <RegisterRepresentativeForm client={client} onRegistered={(email, code) => {
        setIssueError(undefined)
        setIssuedCode({ email, code })
        refresh()
      }} />}
    </div>
  )
}
