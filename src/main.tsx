import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import './index.css'

const Admin = lazy(() => import('./admin/admin').then((module) => ({ default: module.Admin })))
const isAdmin = /^\/admin(?:\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={<main className="dark admin-theme min-h-dvh bg-background p-8 text-foreground" role="status">
        Carregando painel…
      </main>}>
        <Admin />
      </Suspense>
    ) : <App />}
  </StrictMode>,
)
