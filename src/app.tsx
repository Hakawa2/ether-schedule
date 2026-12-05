import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase, type Store } from '@/lib/supabase'

type Directory = { status: 'loading' | 'failed' } | { status: 'ready'; stores: Store[] }

export function App() {
  const [directory, setDirectory] = useState<Directory>({ status: 'loading' })

  useEffect(() => {
    const client = supabase
    if (!client) return
    const controller = new AbortController()

    const loadStores = async () => {
      try {
        const { data, error } = await client
          .from('stores')
          .select('id, slug, name, logo_url')
          .returns<Store[]>()
          .order('name')
          .abortSignal(controller.signal)

        if (controller.signal.aborted) return
        setDirectory(error ? { status: 'failed' } : { status: 'ready', stores: data })
      } catch {
        if (!controller.signal.aborted) setDirectory({ status: 'failed' })
      }
    }

    void loadStores()
    return () => controller.abort()
  }, [])

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 py-14 sm:py-20">
      <header>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Agenda Éther</h1>
      </header>
      <section aria-labelledby="lojas" className="flex flex-col gap-4">
        <h2 id="lojas" className="text-xl font-semibold">Lojas</h2>
        {!supabase && (
          <Alert><AlertDescription>O catálogo de lojas ainda não foi configurado.</AlertDescription></Alert>
        )}
        {supabase && directory.status === 'loading' && <p role="status">Carregando lojas…</p>}
        {directory.status === 'failed' && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>Não foi possível carregar as lojas. Recarregue a página para tentar de novo.</AlertDescription>
          </Alert>
        )}
        {directory.status === 'ready' && (
          directory.stores.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {directory.stores.map((store) => (
                <li key={store.id} className="h-full">
                  <Card className="h-full">
                    <CardHeader className="flex items-center gap-4">
                      {store.logo_url && (
                        <img src={store.logo_url} alt="" className="size-12 rounded-md object-contain" />
                      )}
                      <CardTitle>{store.name}</CardTitle>
                    </CardHeader>
                  </Card>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground">Nenhuma loja cadastrada.</p>
        )}
      </section>
    </main>
  )
}
