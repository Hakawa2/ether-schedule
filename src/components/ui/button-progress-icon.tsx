import { LoaderCircle, type LucideIcon } from 'lucide-react'

export function ButtonProgressIcon({ pending, icon: Icon, position = 'start' }: {
  pending: boolean
  icon?: LucideIcon
  position?: 'start' | 'end'
}) {
  const dataIcon = position === 'start' ? 'inline-start' : 'inline-end'

  if (pending) {
    return <LoaderCircle aria-hidden="true" data-icon={dataIcon} className="motion-safe:animate-spin" />
  }

  if (Icon) return <Icon aria-hidden="true" data-icon={dataIcon} />

  return <LoaderCircle aria-hidden="true" data-icon={dataIcon} className="invisible" />
}
