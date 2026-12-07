import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex min-w-11 max-w-full items-center justify-center rounded-sm border border-transparent bg-clip-padding text-center wrap-anywhere select-none disabled:cursor-not-allowed disabled:opacity-50 aria-busy:disabled:opacity-100 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer",
  {
    variants: {
      variant: {
        default: "border-primary-container bg-primary-container text-on-primary-container enabled:hover:border-primary enabled:hover:bg-primary enabled:hover:text-on-primary enabled:active:border-primary-container-pressed enabled:active:bg-primary-container-pressed enabled:active:text-on-primary-container",
        outline: "border-input bg-surface-container text-on-surface hover:bg-accent active:bg-surface-container-high aria-expanded:bg-accent disabled:hover:bg-surface-container",
        secondary: "bg-secondary-container text-on-secondary-container hover:bg-surface-container-high active:bg-surface-container-highest aria-expanded:bg-surface-container-high disabled:hover:bg-secondary-container",
        ghost: "hover:bg-accent active:bg-surface-container-high aria-expanded:bg-accent disabled:hover:bg-transparent",
        destructive: "bg-error-container text-on-error-container enabled:hover:border-error enabled:active:border-error",
        link: "text-link underline-offset-4 hover:underline active:underline",
      },
      size: {
        default: "type-label-lg gap-2 px-4 py-2",
        xs: "type-label-sm gap-1 px-2 py-2",
        sm: "type-label-sm gap-1 px-3 py-2",
        lg: "type-label-lg min-h-12 gap-2 px-4 py-2",
        icon: "size-11",
        "icon-xs": "size-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-11",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
