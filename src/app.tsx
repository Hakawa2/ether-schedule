import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { EventList } from '@/agenda/event-list'
import { FormNotice } from '@/admin/form-field'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase, type AppClient, type Store } from '@/lib/supabase'

const pagePath = window.location.pathname.replace(/\/$/, '') || '/'
const storeSlug = /^\/lojas\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pagePath)?.[1]
type Directory = { status: 'loading' | 'failed' } | { status: 'ready'; stores: Store[] }

function storeLogo(client: AppClient, store: Store) {
  return store.logo_path ? client.storage.from('store-media').getPublicUrl(store.logo_path).data.publicUrl : store.logo_url
}

function Catalog({ client, slug }: { client: AppClient; slug?: string }) {
  const [directory, setDirectory] = useState<Directory>({ status: 'loading' })
  const [revision, setRevision] = useState(0)
  const shop = directory.status === 'ready' ? directory.stores[0] : undefined

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      let query = client.from('stores').select('id, slug, name, logo_url, logo_path')
      if (slug) query = query.eq('slug', slug)
      try {
        const { data, error } = await query.order('name').abortSignal(controller.signal)
        if (!controller.signal.aborted) {
          setDirectory(error ? { status: 'failed' } : { status: 'ready', stores: data })
        }
      } catch {
        if (!controller.signal.aborted) setDirectory({ status: 'failed' })
      }
    })()
    return () => controller.abort()
  }, [client, revision, slug])

  if (slug && directory.status === 'ready' && !shop) {
    return <FormNotice>Loja não encontrada.</FormNotice>
  }

  const logo = shop ? storeLogo(client, shop) : null

  return (
    <>
      {slug && <header className="flex items-center gap-4">
        {logo && <img alt="" src={logo} className="size-14 rounded-lg border object-contain" />}
        <h1 className="break-words text-4xl font-semibold tracking-tight">{shop?.name ?? 'Loja'}</h1>
      </header>}
      {directory.status === 'failed' && (
        <div className="flex flex-col items-start gap-2">
          <FormNotice error>Não foi possível carregar {slug ? 'a loja' : 'as lojas'}.</FormNotice>
          <Button variant="outline" onClick={() => { setDirectory({ status: 'loading' }); setRevision((current) => current + 1) }}>
            Tentar novamente
          </Button>
        </div>
      )}
      <EventList client={client} slug={slug} />
      {slug ? <EventList client={client} slug={slug} past /> : (
        <section aria-labelledby="lojas" className="flex flex-col gap-4">
          <h2 id="lojas" className="text-xl font-semibold">Lojas</h2>
          {directory.status === 'loading' && <p role="status" className="text-sm text-muted-foreground">Carregando lojas…</p>}
          {directory.status === 'ready' && (directory.stores.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {directory.stores.map((store) => {
              const image = storeLogo(client, store)
              return <li key={store.id}>
                <a href={`/lojas/${store.slug}`} className="group block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
                  <Card className="h-full transition-colors group-hover:bg-muted">
                    <CardHeader className="flex items-center gap-3">
                      {image && <img src={image} alt="" className="size-10 rounded-md object-contain" />}
                      <CardTitle className="grow break-words">{store.name}</CardTitle>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </CardHeader>
                  </Card>
                </a>
              </li>
            })}
          </ul> : <p className="text-sm text-muted-foreground">Nenhuma loja publicada.</p>)}
        </section>
      )}
    </>
  )
}

export function App() {
  const home = pagePath === '/'
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-5 py-10 sm:px-8 sm:py-14">
      <header className="flex flex-wrap items-center justify-between gap-4">
        {home ? <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Agenda Éther</h1> :
          <a href="/" className="inline-flex items-center gap-2 text-sm font-medium hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> Agenda Éther
          </a>}
        <a href="/admin" className="text-sm font-medium underline underline-offset-4">Administração</a>
      </header>
      {!home && !storeSlug ? <FormNotice>Página não encontrada.</FormNotice> : supabase
        ? <Catalog client={supabase} slug={storeSlug} />
        : <FormNotice>A agenda ainda não foi configurada.</FormNotice>}
    </main>
  )
}
