import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex max-w-full items-center rounded-sm px-2 py-1', {
  variants: {
    variant: {
      secondary: 'bg-secondary-container text-on-secondary-container',
      success: 'bg-success-container text-on-success-container',
      warning: 'bg-warning text-on-warning',
      muted: 'bg-muted text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'secondary' },
})

export function Badge({ variant, numeric = false, className, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants> & {
  numeric?: boolean
}) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), numeric ? 'type-mono-sm' : 'type-label-sm', className)} {...props} />
}
