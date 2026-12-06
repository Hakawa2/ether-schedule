import { StageRegistrationButton } from '@/agenda/stage-registration-button'
import { CalendarPlus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import type { AppClient } from '@/lib/supabase'
import { EventSeriesForm, RescheduleEventForm, eventSelectClass } from './event-forms'
import type { EventCalendar, EventSeries, EventStage } from './events-types'
import { FormNotice } from './form-field'
import type { AdminStore } from './types'

const dayFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' })
const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
type Editor = { kind: 'series'; series?: EventSeries } | { kind: 'stage'; stage: EventStage }
type LoadedCalendar = { key: string; data: EventCalendar | null }

export function EventsPanel({ client, master, store }: { client: AppClient; master: boolean; store: AdminStore | null }) {
  const [storeFilter, setStoreFilter] = useState('')
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [response, setResponse] = useState<LoadedCalendar>()
  const [editor, setEditor] = useState<Editor>()
  const editorRegion = useRef<HTMLDivElement>(null)
  const [notice, setNotice] = useState('')
  const canManage = !!store?.completed
  const key = `${storeFilter}:${page}:${revision}`
  const calendar = response?.key === key ? response.data : undefined

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = await client.rpc('admin_event_calendar', {
          filter_store: storeFilter || undefined, page_number: page,
        }).abortSignal(controller.signal)
        if (!controller.signal.aborted) setResponse({ key, data: error ? null : data })
      } catch {
        if (!controller.signal.aborted) setResponse({ key, data: null })
      }
    })()
    return () => controller.abort()
  }, [client, key, page, storeFilter])

  useEffect(() => {
    if (editor) editorRegion.current?.focus()
  }, [editor])

  function refresh() {
    setRevision((version) => version + 1)
  }

  function closeEditor() {
    setEditor(undefined)
    refresh()
  }

  function saved(message: string) {
    setNotice(message)
    setPage(0)
    closeEditor()
  }

  return (
    <div className="grid gap-5">
      {notice && <FormNotice>{notice}</FormNotice>}
      {canManage && <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Séries da minha loja</CardTitle>
          <Button disabled={!!editor} onClick={() => { setEditor({ kind: 'series' }); setNotice('') }}>
            <CalendarPlus data-icon="inline-start" /> Nova série
          </Button>
        </CardHeader>
        {calendar && <CardContent>
          {calendar.series.length ? <ul className="divide-y">
            {calendar.series.map((series) => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0" key={series.id}>
                <div>
                  <p className="font-medium">{series.title}</p>
                  <p className="text-sm text-muted-foreground">{series.cadence_days === 7 ? 'Semanal' : 'Quinzenal'}</p>
                </div>
                <Button variant="outline" size="sm" disabled={!!editor} onClick={() => { setEditor({ kind: 'series', series }); setNotice('') }}>
                  Editar série
                </Button>
              </li>
            ))}
          </ul> : <p className="text-sm text-muted-foreground">Nenhuma série cadastrada.</p>}
        </CardContent>}
      </Card>}
      {master && !canManage && <FormNotice>Conclua o cadastro em Minha loja para criar suas próprias séries.</FormNotice>}
      {editor && canManage && (
        <div ref={editorRegion} tabIndex={-1}>
          {editor.kind === 'series'
            ? <EventSeriesForm key={editor.series?.id ?? 'new-series'} client={client} series={editor.series}
                onCancel={closeEditor} onSaved={saved} />
            : <RescheduleEventForm key={editor.stage.id} client={client} stage={editor.stage}
                onCancel={closeEditor} onSaved={saved} />}
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Etapas</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {master && <Field className="max-w-xs">
            <FieldLabel htmlFor="event-store-filter">Filtrar por loja</FieldLabel>
            <select id="event-store-filter" value={storeFilter} className={eventSelectClass} onChange={(event) => {
              setStoreFilter(event.target.value)
              setPage(0)
            }}>
              <option value="">Todas as lojas</option>
              {response?.data?.stores.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </Field>}
          {calendar === undefined && <p role="status" className="text-sm text-muted-foreground">Carregando etapas…</p>}
          {calendar === null && <div className="flex flex-col items-start gap-2">
            <FormNotice error>Não foi possível carregar os eventos.</FormNotice>
            <Button variant="outline" onClick={refresh}>Tentar novamente</Button>
          </div>}
          {calendar && (calendar.stages.length ? <ul className="divide-y">
            {calendar.stages.map((stage) => <li key={stage.id}
              className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
              <time dateTime={`${stage.starts_on}T${stage.starts_time}`} className="text-sm tabular-nums">
                {dayFormatter.format(new Date(stage.starts_on + 'T00:00:00Z'))}
                <span className="block text-muted-foreground">{stage.starts_time.slice(0, 5)}</span>
              </time>
              <div className="min-w-0">
                <p className="break-words font-medium">{stage.title}</p>
                <p className="text-sm text-muted-foreground">{stage.store_name} · {stage.status === 'scheduled' ? 'Agendada' : 'Encerrada'} · {
                  stage.price_cents === 0 ? 'Gratuito' : currencyFormatter.format(stage.price_cents / 100)
                }</p>
                {(stage.description || stage.prizes) && <details className="mt-2 text-sm">
                  <summary className="cursor-pointer text-muted-foreground">Detalhes</summary>
                  {stage.description && <p className="mt-2 whitespace-pre-wrap break-words">{stage.description}</p>}
                  {stage.prizes && <p className="mt-1 whitespace-pre-wrap break-words">Premiações: {stage.prizes}</p>}
                </details>}
              </div>
              <div className="flex flex-wrap items-start gap-2">
                <StageRegistrationButton client={client} stage={{ ...stage, open: stage.status === 'scheduled' }} readOnly />
                {canManage && stage.store_id === store.id && stage.status === 'scheduled' && (
                  <Button variant="outline" size="sm" className="justify-self-start" disabled={!!editor} onClick={() => {
                    setEditor({ kind: 'stage', stage })
                    setNotice('')
                  }}>Remarcar</Button>
                )}
              </div>
            </li>)}
          </ul> : <p className="text-sm text-muted-foreground">Nenhuma etapa encontrada.</p>)}
          {calendar && (page > 0 || calendar.has_more) && <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
            <Button size="sm" variant="outline" disabled={!calendar.has_more} onClick={() => setPage(page + 1)}>Próxima página</Button>
          </div>}
        </CardContent>
      </Card>
    </div>
  )
}
