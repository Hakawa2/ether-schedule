import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn('skeleton rounded-md', className)} />
}

export function LoadingRegion({ label, className, children }: {
  label: string
  className?: string
  children: ReactNode
}) {
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    // Give assistive technology time to register the live region before its text changes.
    const timer = window.setTimeout(() => setAnnouncement(label), 100)
    return () => window.clearTimeout(timer)
  }, [label])

  return (
    <>
      <p role="status" className="sr-only">{announcement}</p>
      <div className={className} aria-hidden="true">{children}</div>
    </>
  )
}
