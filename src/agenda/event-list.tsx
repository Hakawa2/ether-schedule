import { useEffect, useState } from 'react'
import { FormNotice } from '@/admin/form-field'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AppClient } from '@/lib/supabase'
import { StageRegistrationButton } from './stage-registration-button'
import type { PublicEventPage } from './types'

const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'America/Sao_Paulo' })
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function EventList({ client, slug, past = false }: { client: AppClient; slug?: string; past?: boolean }) {
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [response, setResponse] = useState<{ key: string; data: PublicEventPage | null }>()
  const key = `${page}:${revision}`
  const result = response?.key === key ? response.data : undefined
  const heading = past ? 'Histórico' : 'Próximas etapas desta semana'

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = await client.rpc('public_event_page', {
          store_slug: slug, show_past: past, page_number: page,
        }).abortSignal(controller.signal)
        if (!controller.signal.aborted) setResponse({ key, data: error ? null : data })
      } catch {
        if (!controller.signal.aborted) setResponse({ key, data: null })
      }
    })()
    return () => controller.abort()
  }, [client, key, page, past, slug])

  return (
    <section aria-label={heading} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{heading}</h2>
      {result === undefined && <p role="status" className="text-sm text-muted-foreground">Carregando etapas…</p>}
      {result === null && <div className="flex flex-col items-start gap-3">
        <FormNotice error>Não foi possível carregar as etapas.</FormNotice>
        <Button variant="outline" onClick={() => setRevision((current) => current + 1)}>Tentar novamente</Button>
      </div>}
      {result?.stages.length === 0 && <p className="text-sm text-muted-foreground">
        {past ? 'Nenhuma etapa encerrada.' : 'Nenhuma etapa agendada até sábado.'}
      </p>}
      {!!result?.stages.length && <ul className="grid gap-3">
        {result.stages.map((stage) => <li key={stage.id}>
          <Card className="gap-3">
            <CardHeader className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="break-words">{stage.title}</CardTitle>
                {!slug && <a className="text-sm text-muted-foreground underline underline-offset-4"
                  href={`/lojas/${stage.store_slug}`}>{stage.store_name}</a>}
              </div>
              <StageRegistrationButton client={client} stage={stage} initialCount={stage.participant_count} />
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                <time dateTime={stage.starts_at} className="tabular-nums">
                  {day.format(new Date(stage.starts_at))} · {stage.starts_time.slice(0, 5)}
                </time>
                <span>{stage.price_cents ? money.format(stage.price_cents / 100) : 'Gratuito'}</span>
                {!stage.open && <span>Encerrada</span>}
              </p>
              {stage.description && <p className="whitespace-pre-wrap break-words">{stage.description}</p>}
              {stage.prizes && <p className="whitespace-pre-wrap break-words"><strong>Premiações</strong> · {stage.prizes}</p>}
            </CardContent>
          </Card>
        </li>)}
      </ul>}
      {result && (page > 0 || result.has_more) && <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
        <Button size="sm" variant="outline" disabled={!result.has_more} onClick={() => setPage(page + 1)}>Próxima página</Button>
      </div>}
    </section>
  )
}
