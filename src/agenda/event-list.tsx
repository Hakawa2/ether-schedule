import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, Trophy } from 'lucide-react'
import { FormNotice } from '@/admin/form-field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'
import type { AppClient } from '@/lib/supabase'
import { PublicCardList } from './public-card-list'
import { StageListSkeleton } from './public-skeletons'
import { StageRegistrationButton } from './stage-registration-button'
import type { PublicEventPage, PublicStage } from './types'

const timeZone = 'America/Sao_Paulo'
const day = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', timeZone })
const hour = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone })
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function EventCard({ client, stage, showStore, past }: {
  client: AppClient
  stage: PublicStage
  showStore: boolean
  past: boolean
}) {
  const startsAt = new Date(stage.starts_at)


  console.log(stage)

  return (
    <Card className="public-stage-card h-full min-w-0 gap-gutter-md bg-surface-container-low lg:[--card-spacing:var(--spacing-gutter-lg)]">
      <CardHeader className="gap-gutter-sm">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-gutter-xs">
          {showStore ? (
            <a className="type-label-sm inline-flex min-h-11 items-center text-link underline underline-offset-4 wrap-anywhere"
              href={`/lojas/${stage.store_slug}`}>{stage.store_name}</a>
          ) : <p className="type-label-sm text-link wrap-anywhere">{stage.store_name}</p>}
          <Badge numeric>{stage.price_cents ? money.format(stage.price_cents / 100) : 'Gratuito'}</Badge>
        </div>
        <h3 className="type-title-lg wrap-anywhere">{stage.title}</h3>
        <div className="flex min-w-0 flex-wrap items-center gap-gutter-sm">
          <time dateTime={stage.starts_at} className="type-mono-sm text-on-surface-variant">
            {day.format(startsAt)} · {hour.format(startsAt)}
          </time>
          {(past || !stage.open) && <Badge variant="muted">Encerrada</Badge>}
        </div>
      </CardHeader>
      {(stage.description || stage.prizes) && (
        <CardContent className="grid gap-2">
          {stage.prizes && <p className="type-body-md flex items-start gap-gutter-sm text-on-surface-variant wrap-anywhere">
            <span className="min-w-0 whitespace-pre-wrap">{stage.prizes}</span>
          </p>}
          <div className='d-flex w-full py-2 px-4 border rounded-md'>
            <span>{stage.participant_count}/8+ confirmados</span>
          </div>
        </CardContent>
      )}
      <CardFooter className="mt-auto flex-wrap justify-between gap-gutter-sm bg-transparent">
        <StageRegistrationButton client={client} stage={stage} initialCount={stage.participant_count} readOnly={past}
          className="w-full justify-between" />
      </CardFooter>
    </Card>
  )
}

type Response = { key: string; storeSlug?: string; page: number; data?: PublicEventPage; failed: boolean }
type Request = { page: number; revision: number; storeSlug?: string }

export function EventList({ client, slug, past = false, stores }: {
  client: AppClient
  slug?: string
  past?: boolean
  stores?: ReadonlyArray<{ name: string; slug: string }>
}) {
  const [request, setRequest] = useState<Request>({ page: 0, revision: 0 })
  const [response, setResponse] = useState<Response>()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pagination = useRef<HTMLElement>(null)
  const storeSlug = slug ?? request.storeSlug
  const key = `${storeSlug ?? ''}:${request.page}:${request.revision}`
  const current = response?.storeSlug === storeSlug ? response : undefined
  const loading = current?.key !== key
  const failed = !loading && current?.failed
  const data = current?.data
  const page = current?.page ?? 0
  const showSkeleton = loading && (!data || request.page !== page)
  const heading = past ? 'Histórico' : 'ETAPAS ATIVAS'
  const titleId = past ? 'historico-titulo' : 'etapas-titulo'

  function loadPage(nextPage: number) {
    if (!loading) setRequest((current) => ({ ...current, page: nextPage, revision: current.revision + 1 }))
  }

  function selectStore(nextStore?: string) {
    setRequest((current) => current.storeSlug === nextStore ? current : {
      page: 0, storeSlug: nextStore, revision: current.revision + 1,
    })
  }

  useEffect(() => {
    const controller = new AbortController()

    function finish(result?: PublicEventPage) {
      if (controller.signal.aborted) return
      setResponse((previous) => result
        ? { key, storeSlug, page: request.page, data: result, failed: false }
        : {
          key, storeSlug, page: previous?.storeSlug === storeSlug ? previous?.page ?? 0 : 0,
          data: previous?.storeSlug === storeSlug ? previous?.data : undefined, failed: true
        })
    }

    void (async () => {
      try {
        const { data, error } = await client.rpc('public_event_page', {
          store_slug: storeSlug, show_past: past, page_number: request.page,
        }).abortSignal(controller.signal)
        finish(!error && data ? data : undefined)
      } catch {
        finish()
      }
    })()

    return () => controller.abort()
  }, [client, key, past, request.page, storeSlug])

  useEffect(() => {
    if (pagination.current?.contains(document.activeElement)) headingRef.current?.focus()
  }, [page])

  return (
    <section id={past ? 'historico' : 'etapas'} tabIndex={-1} aria-labelledby={titleId} className="public-anchor relative flex min-w-0 flex-col gap-gutter-lg bg-surface">
      <header className="grid min-w-0 gap-gutter-md border-b pb-5 lg:flex lg:flex-wrap lg:items-end lg:justify-between">
        <div>
          <h2 ref={headingRef} id={titleId} tabIndex={-1} className="type-headline-lg">{heading}</h2>
          <p className='type-body-lg max-w-lg text-pretty text-on-surface-variant'>Inscriçoes abertas em todas as séries semanais e quinzenais</p>
        </div>
        {!!stores?.length &&
          <div role="group" aria-label="Filtrar etapas por loja" className="flex min-w-0 flex-wrap gap-2">
            {[{ slug: undefined, name: 'Todas as lojas' }, ...stores].map((store) => (
              <Button key={store.slug === undefined ? 'all' : `store:${store.slug}`} type="button" size="xs" aria-pressed={store.slug === storeSlug}
                variant={store.slug === storeSlug ? 'secondary' : 'outline'}
                className={store.slug === storeSlug ? 'border-link' : undefined} onClick={() => selectStore(store.slug)}>
                {store.name}
              </Button>
            ))}
          </div>}
      </header>
      {showSkeleton && <StageListSkeleton past={past} carousel={!past && (!data || data.stages.length > 1)} />}
      {loading && !showSkeleton && <LoadingRegion label={past ? 'Atualizando histórico…' : 'Atualizando etapas…'}
        className="pointer-events-none absolute inset-x-0 top-0">
        <Skeleton className="h-1 w-full" />
      </LoadingRegion>}
      {!data && failed && (
        <div className="public-stage-card flex flex-col items-start justify-center gap-3 rounded-md border bg-surface-container-low p-gutter-md">
          <p role="alert">Não foi possível carregar as etapas.</p>
          <Button variant="outline" onClick={() => loadPage(request.page)}>Tentar novamente</Button>
        </div>
      )}
      {!showSkeleton && data?.stages.length === 0 && (
        <p className="public-stage-card type-body-md flex items-center rounded-md border bg-surface-container-low p-gutter-md text-on-surface-variant">
          {past ? 'Nenhuma etapa encerrada.' : 'Nenhuma etapa agendada até sábado.'}
        </p>
      )}
      {!showSkeleton && !!data?.stages.length && (
        <PublicCardList key={`${storeSlug ?? ''}:${page}`} gridClassName="public-event-grid" label="Cards das próximas etapas" carousel={!past}>
          {data.stages.map((stage) => (
            <EventCard key={stage.id} client={client} stage={stage} showStore={!slug} past={past} />
          ))}
        </PublicCardList>
      )}
      {data && (page > 0 || data.has_more) && (
        <nav ref={pagination} aria-label={`Paginação: ${heading}`} className="flex flex-col gap-3">
          {failed && <div className="grid justify-items-start gap-2">
            <FormNotice error>Não foi possível carregar essa página. Tente novamente.</FormNotice>
            <Button variant="outline" onClick={() => loadPage(request.page)}>Tentar novamente</Button>
          </div>}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" disabled={page === 0} aria-disabled={loading || undefined}
              onClick={() => loadPage(page - 1)}>Página anterior</Button>
            <span role="status" className="type-mono-md border-l px-gutter-sm text-on-surface-variant">
              Página {page + 1}
            </span>
            <Button size="sm" variant="outline" disabled={!data.has_more} aria-disabled={loading || undefined}
              onClick={() => loadPage(page + 1)}>Próxima página</Button>
          </div>
        </nav>
      )}
    </section>
  )
}
