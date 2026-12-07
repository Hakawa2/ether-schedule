import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthLayout, AuthSkeleton } from './admin/auth-layout'
import { App } from './app'
import { LazyContentBoundary, LazyContentError } from './components/ui/lazy-content-boundary'
import './index.css'

const Admin = lazy(() => import('./admin/admin').then((module) => ({ default: module.Admin })))
const isAdmin = /^\/admin(?:\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? (
      <LazyContentBoundary fallback={<AuthLayout><LazyContentError message="Não foi possível abrir o painel." /></AuthLayout>}>
        <Suspense fallback={<AuthSkeleton label="Carregando painel…" />}>
          <Admin />
        </Suspense>
      </LazyContentBoundary>
    ) : <App />}
  </StrictMode>,
)
