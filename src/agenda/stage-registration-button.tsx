import { lazy, Suspense, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { AppClient } from '@/lib/supabase'
import type { PublicStage } from './types'

const RegistrationDialog = lazy(() => import('./stage-registration').then((module) => ({ default: module.StageRegistration })))

export function StageRegistrationButton({ client, stage }: { client: AppClient; stage: PublicStage }) {
  const [used, setUsed] = useState(false)
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Button ref={trigger} variant={stage.open ? 'default' : 'outline'} size="sm" aria-haspopup="dialog"
        onClick={() => { setUsed(true); setOpen(true) }}>
        {stage.open ? 'Inscrever-se' : 'Ver participantes'}
      </Button>
      {used && <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Abrindo inscrições…</p>}>
        <RegistrationDialog client={client} stage={stage} open={open} onOpenChange={setOpen} onCloseFocus={(event) => {
          event.preventDefault()
          trigger.current?.focus()
        }} />
      </Suspense>}
    </>
  )
}
