import { lazy, Suspense, useRef, useState, type MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import type { AppClient } from '@/lib/supabase'
import type { RegistrationStage } from './types'

const RegistrationDialog = lazy(() => import('./stage-registration').then((module) => ({ default: module.StageRegistration })))

export function StageRegistrationButton({ client, stage, initialCount, readOnly = false }: {
  client: AppClient
  stage: RegistrationStage
  initialCount?: number
  readOnly?: boolean
}) {
  const [used, setUsed] = useState(false)
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(initialCount)
  const trigger = useRef<HTMLButtonElement>(null)
  const registrationButton = useRef<HTMLButtonElement>(null)
  const canRegister = stage.open && !readOnly

  function show(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget
    setUsed(true)
    setOpen(true)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canRegister && <Button ref={registrationButton} size="sm" aria-haspopup="dialog"
        onClick={show}>Inscrever-se</Button>}
      {(!canRegister || !!count) && <Button variant="outline" size="sm" aria-haspopup="dialog"
        onClick={show}>
        Ver participantes{count === undefined ? '' : ` (${count})`}
      </Button>}
      {used && <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Abrindo participantes…</p>}>
        <RegistrationDialog client={client} stage={stage} open={open} readOnly={readOnly}
          container={trigger.current?.closest<HTMLElement>('.admin-theme')}
          onCountChange={setCount} onOpenChange={setOpen} onCloseFocus={(event) => {
            event.preventDefault()
            const target = trigger.current?.isConnected ? trigger.current : registrationButton.current
            target?.focus()
          }} />
      </Suspense>}
    </div>
  )
}
