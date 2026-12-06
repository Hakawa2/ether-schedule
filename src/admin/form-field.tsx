import { useId, type ComponentProps, type ReactNode } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'

export function FormField({ label, error, hint, suffix, ...input }: ComponentProps<typeof Input> & {
  label: string
  error?: string
  hint?: string
  suffix?: ReactNode
}) {
  const id = useId()
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex flex-wrap items-center gap-2">
        <Input {...input} id={id} className="min-w-0 flex-1" aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : hint ? id + '-hint' : undefined} />
        {suffix}
      </div>
      {hint && <FieldDescription id={id + '-hint'}>{hint}</FieldDescription>}
      {error && <FieldError id={id + '-error'}>{error}</FieldError>}
    </Field>
  )
}

export function FormNotice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <Alert variant={error ? 'destructive' : 'default'} role={error ? 'alert' : 'status'}>
    <AlertDescription>{children}</AlertDescription>
  </Alert>
}
