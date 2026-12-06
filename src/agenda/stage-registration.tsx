import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { AppClient } from '@/lib/supabase'
import { ParticipantsContent } from './participants-content'
import type { PublicStage } from './types'

const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Sao_Paulo' })

export function StageRegistration({ client, stage, open, onOpenChange, onCloseFocus }: {
  client: AppClient
  stage: PublicStage
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseFocus: (event: Event) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain" onCloseAutoFocus={onCloseFocus}>
        <DialogHeader>
          <DialogTitle className="break-words">{stage.title}</DialogTitle>
          <DialogDescription>{stage.store_name} · {dateTime.format(new Date(stage.starts_at))}</DialogDescription>
        </DialogHeader>
        {open && <ParticipantsContent client={client} stage={stage} />}
      </DialogContent>
    </Dialog>
  )
}
