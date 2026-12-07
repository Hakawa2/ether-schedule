import { CalendarDays, LogOut, Store, UsersRound } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { ButtonProgressIcon } from '@/components/ui/button-progress-icon'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { LoginForm, passwordExistsMessage, passwordSetupPath } from './auth-forms'
import { AuthLayout, AuthSkeleton } from './auth-layout'
import { FormNotice } from './form-field'
import { MasterPanel } from './master-panel'
import { EventsPanel } from './events-panel'
import { StoreForm } from './store-form'
import type { AdminStore, Profile } from './types'

type Access = { state: 'checking' } |
  { state: 'denied' | 'error'; accountId: string } |
  { state: 'ready'; profile: Profile; store: AdminStore | null }

const invitationError = new URLSearchParams(window.location.hash.slice(1)).has('error') ||
  new URLSearchParams(window.location.search).has('error')

function getAdminPath() {
  return window.location.pathname.replace(/\/$/, '')
}

export function Admin() {
  const client = supabase
  const [accountId, setAccountId] = useState<string | null>()
  const [access, setAccess] = useState<Access>({ state: 'checking' })
  const [version, setVersion] = useState(0)
  const [signOutError, setSignOutError] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [path, setPath] = useState(getAdminPath)
  const isSetup = path === passwordSetupPath

  useEffect(() => {
    const restorePath = () => setPath(getAdminPath())
    window.addEventListener('popstate', restorePath)
    return () => window.removeEventListener('popstate', restorePath)
  }, [])

  function selectSection(event: MouseEvent<HTMLAnchorElement>, section: string) {
    if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    if (section === path) return
    window.history.pushState(null, '', section)
    setPath(section)
  }

  useEffect(() => {
    if (!client) return
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null
      setAccountId((previous) => previous === id ? previous : id)
    })
    return () => subscription.unsubscribe()
  }, [client])

  useEffect(() => {
    if (!client || accountId === undefined) return
    if (!accountId) {
      setAccess({ state: 'checking' })
      return
    }

    const controller = new AbortController()
    setAccess({ state: 'checking' })
    void (async () => {
      try {
        const { data: profile, error } = await client.rpc('admin_context').abortSignal(controller.signal)
        if (controller.signal.aborted) return
        if (error) {
          setAccess({ state: 'error', accountId })
          return
        }
        if (!profile) {
          setAccess({ state: 'denied', accountId })
          return
        }
        let store: AdminStore | null = null
        if (profile.ready) {
          const result = await client.rpc('admin_store').abortSignal(controller.signal)
          if (controller.signal.aborted) return
          if (result.error) {
            setAccess({ state: 'error', accountId })
            return
          }
          store = result.data
        }
        setAccess({ state: 'ready', profile, store })
      } catch {
        if (!controller.signal.aborted) setAccess({ state: 'error', accountId })
      }
    })()
    return () => controller.abort()
  }, [accountId, client, version])

  async function signOut() {
    if (!client) return
    setSigningOut(true)
    setSignOutError(false)
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) setSignOutError(true)
      else if (isSetup) window.location.replace('/admin')
    } catch {
      setSignOutError(true)
    } finally {
      setSigningOut(false)
    }
  }

  const ready = access.state === 'ready' && access.profile.id === accountId ? access : null
  const needsStore = ready?.profile.role === 'representatives' && ready.profile.ready && !ready.store?.completed

  useEffect(() => {
    if (!needsStore || isSetup || path === '/admin') return
    window.history.replaceState(null, '', '/admin')
    setPath('/admin')
  }, [needsStore, isSetup, path])

  let content
  if (!client || accountId === null) {
    content = <AuthLayout><LoginForm client={client} message={(isSetup || invitationError) && !accountId
      ? 'Use Primeiro login com o código fornecido pelo administrador ou entre com sua senha.' : undefined} /></AuthLayout>
  } else if ((access.state === 'denied' || access.state === 'error') && access.accountId === accountId) {
    content = <AuthLayout><div className="flex w-full max-w-md flex-col gap-4">
      <FormNotice error>{access.state === 'denied' ? 'Sua conta não tem acesso ao painel administrativo.'
        : 'Não foi possível verificar seu acesso ao painel.'}</FormNotice>
      {signOutError && <FormNotice error>Não foi possível sair. Tente novamente.</FormNotice>}
      <div className="flex flex-wrap gap-2">
        {access.state === 'error' && <Button onClick={() => setVersion((current) => current + 1)}>Tentar novamente</Button>}
        <Button disabled={signingOut} aria-busy={signingOut} variant="outline" onClick={() => void signOut()}>
          <ButtonProgressIcon pending={signingOut} /> Sair da conta
        </Button>
      </div>
    </div></AuthLayout>
  } else if (!ready) {
    content = <AuthSkeleton label="Verificando acesso…" />
  } else if (isSetup && invitationError) {
    content = <AuthLayout><div className="flex w-full max-w-md flex-col gap-4">
      <FormNotice error>Peça um código ao administrador para usar a opção Primeiro login.</FormNotice>
      <a href="/admin" className={buttonVariants({ variant: 'outline' })}>Voltar ao painel</a>
    </div></AuthLayout>
  } else if (isSetup && ready.profile.ready) {
    content = <AuthLayout><div className="flex w-full max-w-md flex-col gap-4">
      <FormNotice error>{passwordExistsMessage}</FormNotice>
      {signOutError && <FormNotice error>Não foi possível sair. Tente novamente.</FormNotice>}
      <Button disabled={signingOut} aria-busy={signingOut} variant="outline" onClick={() => void signOut()}>
        <ButtonProgressIcon pending={signingOut} /> Voltar ao login
      </Button>
    </div></AuthLayout>
  } else if (ready.profile.role === 'representatives' && !ready.profile.ready) {
    content = <AuthLayout><div className="flex w-full max-w-md flex-col gap-4">
      <FormNotice>Volte ao login e use o código fornecido pelo administrador para definir a senha.</FormNotice>
      {signOutError && <FormNotice error>Não foi possível sair. Tente novamente.</FormNotice>}
      <Button disabled={signingOut} aria-busy={signingOut} variant="outline" onClick={() => void signOut()}>
        <ButtonProgressIcon pending={signingOut} /> Voltar ao login
      </Button>
    </div></AuthLayout>
  } else {
    const master = ready.profile.role === 'master'
    const completed = !!ready.store?.completed
    const nav = [
      { href: '/admin', label: master ? 'Lojas' : 'Minha loja', icon: Store },
      ...(master ? [
        { href: '/admin/minha-loja', label: 'Minha loja', icon: Store },
        { href: '/admin/representantes', label: 'Representantes', icon: UsersRound },
      ] : []),
      ...(master || completed ? [{ href: '/admin/eventos', label: 'Eventos', icon: CalendarDays }] : []),
    ]
    const current = nav.find((item) => item.href === path) ?? nav[0]
    const events = current.href === '/admin/eventos'
    const representatives = current.href === '/admin/representantes'
    const ownStore = !master || current.href === '/admin/minha-loja'

    content = <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-4 border-b bg-card p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <a href="/" className="inline-flex min-h-11 w-fit items-center gap-2 font-heading font-semibold tracking-tight">
          <CalendarDays className="size-5 text-link" aria-hidden="true" /> Agenda Éther
        </a>
        <nav aria-label="Painel administrativo" className="flex flex-wrap gap-1 lg:flex-col">
          {nav.map(({ href, label, icon: Icon }) => <a key={href} href={href}
            onClick={(event) => selectSection(event, href)}
            aria-current={current.href === href ? 'page' : undefined}
            className={cn(buttonVariants({ variant: current.href === href ? 'secondary' : 'ghost' }), 'justify-start')}>
            <Icon data-icon="inline-start" /> {label}
          </a>)}
        </nav>
        <div className="mt-auto flex flex-col items-start gap-2 border-t pt-4">
          <ThemeToggle />
          <div className="flex w-full items-center justify-between gap-2">
            <span className="min-w-0 truncate text-sm text-muted-foreground">{ready.profile.name}</span>
            <Button size="sm" variant="ghost" onClick={() => void signOut()} disabled={signingOut} aria-busy={signingOut}>
              <ButtonProgressIcon pending={signingOut} icon={LogOut} /> Sair
            </Button>
          </div>
        </div>
        {signOutError && <FormNotice error>Não foi possível sair. Tente novamente.</FormNotice>}
      </aside>
      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 p-4 sm:p-8 lg:p-12">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {!ownStore || events ? current.label : completed ? ready.store?.name : 'Cadastro da loja'}
          </h1>
          {ownStore && !events && !completed && <p className="mt-2 text-sm text-muted-foreground">
            Conclua o cadastro para publicar sua loja e liberar o acesso aos eventos.
          </p>}
        </header>
        {events ? <EventsPanel client={client} master={master} store={ready.store} /> : !ownStore
          ? <MasterPanel client={client} section={representatives ? 'representatives' : 'stores'} />
          : <StoreForm client={client} store={ready.store} onSaved={(store) => {
            setAccess((previous) => previous.state === 'ready' && previous.profile.id === accountId
              ? { ...previous, store } : previous)
          }} />}
      </main>
    </div>
  }

  return <div className="min-h-dvh bg-background text-foreground">{content}</div>
}
