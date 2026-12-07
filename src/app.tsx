import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Layers2 } from 'lucide-react'
import { FormNotice } from '@/admin/form-field'
import { EventList } from '@/agenda/event-list'
import { PublicCardList } from '@/agenda/public-card-list'
import { PublicHero } from '@/agenda/public-hero'
import { StoreDirectorySkeleton, StoreProfileSkeleton } from '@/agenda/public-skeletons'
import { StoreProfile } from '@/agenda/store-profile'
import { StoreMark, StoreProfileHeader } from '@/agenda/store-profile-header'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase, type AppClient, type Store } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const pagePath = window.location.pathname.replace(/\/$/, '') || '/'
const storeSlug = /^\/lojas\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pagePath)?.[1]
type StoreSummary = Pick<Store, 'id' | 'slug' | 'name' | 'logo_url' | 'logo_path'>
type DirectoryStore = StoreSummary & Partial<Store>
type Directory = { status: 'loading' | 'failed' } | { status: 'ready'; stores: DirectoryStore[] }

function storeLogo(client: AppClient, store: StoreSummary) {
  return store.logo_path ? client.storage.from('store-media').getPublicUrl(store.logo_path).data.publicUrl : store.logo_url
}

function StoreDirectory({ client, directory, retry }: { client: AppClient; directory: Directory; retry: () => void }) {
  return (
    <section id="lojas" tabIndex={-1} aria-labelledby="lojas-titulo" className="public-anchor border-t bg-surface">
      <div className="public-shell grid min-w-0 gap-gutter-lg py-section">
        <div className="grid gap-gutter-xs">
          <h2 id="lojas-titulo" className="type-headline-lg">Lojas parceiras</h2>
          <p className="type-body-md text-on-surface-variant">Veja a agenda, o histórico e os horários de cada loja.</p>
        </div>
        {directory.status === 'loading' && <StoreDirectorySkeleton />}
        {directory.status === 'failed' && (
          <div className="flex flex-col items-start gap-3">
            <FormNotice error>Não foi possível carregar as lojas.</FormNotice>
            <Button variant="outline" onClick={retry}>Tentar novamente</Button>
          </div>
        )}
        {directory.status === 'ready' && (directory.stores.length ? (
          <PublicCardList gridClassName="public-store-grid" label="Cards de lojas">
            {directory.stores.map((store) => (
              <a key={store.id} href={`/lojas/${store.slug}`} className="group block h-full rounded-md">
                <Card className="h-full bg-surface-container group-hover:border-outline group-hover:bg-surface-container-high group-active:bg-surface-container-highest lg:[--card-spacing:var(--spacing-gutter-lg)]">
                  <CardHeader className="flex min-w-0 items-center gap-gutter-md">
                    <div className="size-14 shrink-0"><StoreMark logo={storeLogo(client, store)} /></div>
                    <CardTitle className="min-w-0 grow wrap-anywhere">{store.name}</CardTitle>
                    <ArrowRight className="size-4 shrink-0 text-link" aria-hidden="true" />
                  </CardHeader>
                </Card>
              </a>
            ))}
          </PublicCardList>
        ) : (
          <p className="type-body-md flex min-h-20 items-center rounded-md border bg-surface-container px-gutter-md text-on-surface-variant">Nenhuma loja publicada.</p>
        ))}
      </div>
    </section>
  )
}

function Catalog({ client, slug }: { client: AppClient; slug?: string }) {
  const [directory, setDirectory] = useState<Directory>({ status: 'loading' })
  const [revision, setRevision] = useState(0)
  const shop = directory.status === 'ready' ? directory.stores[0] : undefined

  function retry() {
    setDirectory({ status: 'loading' })
    setRevision((current) => current + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const { data, error } = slug
          ? await client.from('stores').select('id, slug, name, logo_url, logo_path, banner_path, address, phone, social_links, hours, color_primary, color_secondary, color_text')
            .eq('slug', slug).abortSignal(controller.signal)
          : await client.from('stores').select('id, slug, name, logo_url, logo_path').order('name').abortSignal(controller.signal)
        if (!controller.signal.aborted) {
          setDirectory(error ? { status: 'failed' } : { status: 'ready', stores: data })
        }
      } catch {
        if (!controller.signal.aborted) setDirectory({ status: 'failed' })
      }
    })()
    return () => controller.abort()
  }, [client, revision, slug])

  if (!slug) {
    return (
      <>
        <div className="public-shell bg-surface py-section">
          <EventList client={client} stores={directory.status === 'ready' ? directory.stores : undefined} />
        </div>
        <StoreDirectory client={client} directory={directory} retry={retry} />
      </>
    )
  }

  if (directory.status === 'ready' && !shop) {
    return (
      <>
        <StoreProfileHeader name="Loja não encontrada" />
        <a href="/#lojas" className={cn(buttonVariants({ variant: 'outline' }), 'self-start')}>
          <ArrowLeft data-icon="inline-start" aria-hidden="true" /> Ver lojas
        </a>
      </>
    )
  }

  return (
    <>
      {shop && <StoreProfile name={shop.name} logo={storeLogo(client, shop)}
        banner={shop.banner_path ? client.storage.from('store-media').getPublicUrl(shop.banner_path).data.publicUrl : null}
        address={shop.address} phone={shop.phone} socialLinks={shop.social_links} hours={shop.hours}
        colors={{ primary: shop.color_primary ?? '', secondary: shop.color_secondary ?? '', text: shop.color_text ?? '' }} />}
      {directory.status === 'loading' && <StoreProfileSkeleton />}
      {directory.status === 'failed' && (
        <div className="flex flex-col items-start gap-3">
          <FormNotice error>Não foi possível carregar a loja.</FormNotice>
          <Button variant="outline" onClick={retry}>Tentar novamente</Button>
        </div>
      )}
      <EventList client={client} slug={slug} />
      <EventList client={client} slug={slug} past />
    </>
  )
}

export function App() {
  const home = pagePath === '/'
  const valid = home || Boolean(storeSlug)
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-card focus:p-3">
        Ir para o conteúdo
      </a>
      <header className="border-b bg-surface md:sticky md:top-0 md:z-30">
        <div className="public-shell grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <a href="/" aria-label="Agenda Éther, página inicial" className="col-span-full row-start-1 inline-flex min-h-11 w-fit items-center gap-2 rounded-sm font-heading text-base font-semibold sm:col-span-1 sm:col-start-1">
            <span className="grid size-8 shrink-0 place-items-center rounded-sm border bg-surface-container-high text-secondary">
              <Layers2 className="size-4" aria-hidden="true" />
            </span>
            Agenda Éther
          </a>
          <nav aria-label="Navegação principal" className="type-label-lg col-start-1 row-start-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-gutter-xs sm:col-start-2 sm:row-start-1 sm:gap-x-gutter-md">
            {supabase && <>
              <a href={home ? '#etapas' : '/#etapas'} className="inline-flex min-h-11 items-center text-link hover:underline">Etapas</a>
              <a href={home ? '#lojas' : '/#lojas'} className="inline-flex min-h-11 items-center text-link hover:underline">Lojas</a>
            </>}
            <a href="/admin" className="inline-flex min-h-11 items-center text-link hover:underline">Administração</a>
          </nav>
          <div className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1"><ThemeToggle /></div>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="public-anchor min-w-0 flex-1">
        {home && <PublicHero hasCatalog={!!supabase} />}
        {home && supabase ? <Catalog client={supabase} /> : (
          <div className="public-shell flex min-w-0 flex-col gap-8 py-8 md:gap-12 md:py-12">
            {valid
              ? supabase
                ? <Catalog client={supabase} slug={storeSlug} />
                : <>
                  {!home && <StoreProfileHeader name="Loja" />}
                  <FormNotice>A agenda ainda não foi configurada.</FormNotice>
                </>
              : <StoreProfileHeader name="Página não encontrada" />}
          </div>
        )}
      </main>
      {supabase && <footer className="border-t">
        <div className="public-shell type-body-md flex flex-wrap items-center justify-between gap-gutter-md py-gutter-lg">
          <p className="text-muted-foreground">Inscrições sem necessidade de conta.</p>
          <a href="/admin" className="inline-flex min-h-11 items-center font-medium text-link hover:underline">Acesso dos representantes</a>
        </div>
      </footer>}
    </div>
  )
}
