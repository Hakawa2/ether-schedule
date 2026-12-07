import { useCallback, useRef, useState, type MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import type { AppClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { StageRegistration, type RegistrationView } from './stage-registration'
import type { RegistrationStage } from './types'

export function StageRegistrationButton({ client, stage, initialCount, readOnly = false, className }: {
  client: AppClient
  stage: RegistrationStage
  initialCount?: number
  readOnly?: boolean
  className?: string
}) {
  const [view, setView] = useState<RegistrationView>()
  const [open, setOpen] = useState(false)
  const [confirmedCount, setConfirmedCount] = useState<number>()
  const [closed, setClosed] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const participantsButton = useRef<HTMLButtonElement>(null)
  const count = confirmedCount ?? initialCount
  const canRegister = stage.open && !closed && !readOnly
  const markClosed = useCallback(() => setClosed(true), [])

  function show(event: MouseEvent<HTMLButtonElement>, nextView: RegistrationView) {
    trigger.current = event.currentTarget
    setView(nextView)
    setOpen(true)
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {canRegister && <Button className="min-h-11" aria-haspopup="dialog"
        onClick={(event) => show(event, 'register')}>Inscrever-se</Button>}
      <Button ref={participantsButton} variant="ghost" className="min-h-11" aria-haspopup="dialog"
        onClick={(event) => show(event, 'participants')}>
        Inscritos{count === undefined ? '' : <> <span className="type-mono-sm">({count})</span></>}
      </Button>
      {view && (
        <StageRegistration client={client} stage={stage} open={open} readOnly={readOnly}
          initialView={view} stageClosed={closed}
          onCountChange={setConfirmedCount} onStageClosed={markClosed}
          onOpenChange={setOpen} onCloseFocus={(event) => {
            event.preventDefault()
            const target = trigger.current?.isConnected ? trigger.current : participantsButton.current
            target?.focus()
          }} />
      )}
    </div>
  )
}
