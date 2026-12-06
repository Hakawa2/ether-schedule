import { useRef, useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import type { AppClient } from '@/lib/supabase'
import { FormNotice } from './form-field'
import { representativeRequest } from './representative-request'
import type { Representative } from './types'

export function RemoveRepresentativeDialog({ client, person, onRemoved, onRetryNeeded }: {
  client: AppClient
  person: Representative
  onRemoved: () => void
  onRetryNeeded: () => void
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const retry = person.status === 'removing'
  const action = retry ? 'Concluir exclusão' : 'Excluir representante'

  async function remove() {
    if (pending) return
    setPending(true)
    setError(undefined)
    const result = await representativeRequest<{ ok: true }>(client, { action: 'remove', registrationId: person.id })
    setPending(false)
    if (result.error !== undefined) {
      setError(result.error)
      onRetryNeeded()
      return
    }

    setOpen(false)
    onRemoved()
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => {
      if (pending) return
      setOpen(nextOpen)
      if (nextOpen) setError(undefined)
    }}>
      <AlertDialogTrigger asChild>
        <Button ref={trigger} variant="destructive" size="sm" aria-label={`${action} · ${person.name}`}>
          {retry ? 'Concluir exclusão' : 'Excluir'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent container={trigger.current?.closest<HTMLElement>('.admin-theme')}>
        <AlertDialogHeader>
          <AlertDialogTitle>{action}?</AlertDialogTitle>
          <AlertDialogDescription>
            {person.name} ({person.email}).{' '}
            {retry ? 'O acesso já foi revogado. Confirme para concluir a exclusão da conta.'
              : 'O acesso e os códigos pendentes serão revogados.'}{' '}
            {person.store ? `A loja ${person.store} ficará sem representante, com suas imagens e seu histórico preservados.`
              : 'As lojas e seus históricos serão preservados.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <FormNotice error>{error}</FormNotice>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={(event) => {
            event.preventDefault()
            void remove()
          }}>
            {pending ? 'Excluindo…' : action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
