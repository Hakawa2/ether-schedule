import { lazy, Suspense, useEffect, useRef } from 'react'
import { XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { LazyContentBoundary, LazyContentError } from '@/components/ui/lazy-content-boundary'
import type { AppClient } from '@/lib/supabase'
import { RegistrationSkeleton } from './registration-skeleton'
import type { RegistrationStage } from './types'

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo',
})
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const ParticipantsContent = lazy(() => import('./participants-content').then((module) => ({ default: module.ParticipantsContent })))

export type RegistrationView = 'register' | 'participants'

export function StageRegistration({
  client, stage, open, readOnly, initialView, stageClosed, onCountChange,
  onStageClosed, onOpenChange, onCloseFocus,
}: {
  client: AppClient
  stage: RegistrationStage
  readOnly: boolean
  initialView: RegistrationView
  stageClosed: boolean
  onCountChange: (count: number) => void
  onStageClosed: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseFocus: (event: Event) => void
}) {
  const dialog = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const scrollArea = useRef<HTMLDivElement>(null)
  const focusTitle = () => title.current?.focus({ preventScroll: true })
  const price = stage.price_cents === undefined
    ? null
    : stage.price_cents === 0 ? 'Gratuito' : currency.format(stage.price_cents / 100)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!open || !viewport) return

    const fitViewport = () => {
      const style = dialog.current?.style
      style?.setProperty('--registration-height', `${viewport.height}px`)
      style?.setProperty('--registration-top', `${viewport.offsetTop + viewport.height / 2}px`)
    }

    fitViewport()
    viewport.addEventListener('resize', fitViewport)
    viewport.addEventListener('scroll', fitViewport)
    return () => {
      viewport.removeEventListener('resize', fitViewport)
      viewport.removeEventListener('scroll', fitViewport)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent ref={dialog} showCloseButton={false}
        style={{ top: 'var(--registration-top, 50%)', maxHeight: 'calc(var(--registration-height, 100dvh) - 1.5rem)' }}
        className="access-surface grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-[32.5rem]"
        onOpenAutoFocus={(event) => { event.preventDefault(); focusTitle() }}
        onCloseAutoFocus={onCloseFocus}>
        <DialogHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 border-b p-4 sm:px-6">
          <div className="grid min-w-0 gap-1">
            <p className="type-mono-sm text-link">{stage.store_name}</p>
            <DialogTitle ref={title} tabIndex={-1} className="wrap-anywhere">{stage.title}</DialogTitle>
          </div>
          <DialogClose asChild>
            <Button variant="outline" size="icon" aria-label="Fechar">
              <XIcon aria-hidden="true" />
            </Button>
          </DialogClose>
          <DialogDescription className="type-mono-sm col-span-full">
            <time dateTime={stage.starts_at}>{dateTime.format(new Date(stage.starts_at))}</time>
            {price && <> · <span>{price}</span></>}
          </DialogDescription>
        </DialogHeader>
        <div ref={scrollArea} className="min-w-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {open && <LazyContentBoundary fallback={<LazyContentError message="Não foi possível abrir o conteúdo da etapa." />}>
            <Suspense fallback={<RegistrationSkeleton form={initialView === 'register'} />}>
              <ParticipantsContent client={client} stage={stage} readOnly={readOnly}
                initialView={initialView} stageClosed={stageClosed} onCountChange={onCountChange}
                onStageClosed={onStageClosed} onViewChange={() => {
                  focusTitle()
                  scrollArea.current?.scrollTo(0, 0)
                }} />
            </Suspense>
          </LazyContentBoundary>}
        </div>
      </DialogContent>
    </Dialog>
  )
}
