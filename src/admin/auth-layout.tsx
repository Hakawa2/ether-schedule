import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="access-surface mx-auto grid min-h-dvh w-full max-w-content grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr] px-4 md:px-6">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b py-3 sm:py-4">
        <a href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline">
          <ArrowLeft className="size-4 shrink-0" aria-hidden="true" /> Voltar à agenda
        </a>
        <ThemeToggle />
      </header>
      <div className="mx-auto grid w-full min-w-0 max-w-md content-center py-6 sm:py-10">{children}</div>
    </main>
  )
}

export function AuthSkeleton({ label }: { label: string }) {
  return <AuthLayout>
    <LoadingRegion label={label} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <div className="grid grid-cols-[minmax(0,1fr)] justify-items-center gap-2">
        <Skeleton className="size-11" />
        <Skeleton className="h-9 w-56 max-w-full" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <Card>
        <CardContent className="grid gap-4 sm:px-6">
          <div className="grid gap-2"><Skeleton className="h-4 w-16" /><Skeleton className="h-11 w-full" /></div>
          <div className="grid gap-2"><Skeleton className="h-4 w-12" /><Skeleton className="h-11 w-full" /></div>
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </CardContent>
      </Card>
    </LoadingRegion>
  </AuthLayout>
}
