import { useId, type ComponentProps, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'

export function FormField({ label, error, hint, suffix, icon: Icon, endAction, className, ...input }: ComponentProps<typeof Input> & {
  label: string
  error?: string
  hint?: string
  suffix?: ReactNode
  icon?: LucideIcon
  endAction?: ReactNode
}) {
  const id = useId()
  const description = [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ')
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1">
          {Icon && <Icon aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />}
          <Input {...input} id={id} className={cn(Icon && 'ps-10', endAction && 'pe-12', className)}
            aria-invalid={!!error} aria-describedby={description || undefined} />
          {endAction && <div className="absolute end-0 top-1/2 -translate-y-1/2">{endAction}</div>}
        </div>
        {suffix}
      </div>
      {hint && <FieldDescription id={id + '-hint'}>{hint}</FieldDescription>}
      {error && <FieldError id={id + '-error'}>{error}</FieldError>}
    </Field>
  )
}

export function FormNotice({ children, error = false, tone = 'default' }: {
  children: ReactNode
  error?: boolean
  tone?: 'default' | 'success' | 'warning'
}) {
  return <Alert variant={error ? 'destructive' : tone} role={error ? 'alert' : 'status'}>
    <AlertDescription>{children}</AlertDescription>
  </Alert>
}
