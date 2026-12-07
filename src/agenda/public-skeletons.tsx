import { Card, CardFooter, CardHeader } from '@/components/ui/card'
import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'

function CarouselControlsSkeleton() {
  return <div className="mb-3 flex items-center justify-between lg:hidden">
    <Skeleton className="h-4 w-12" />
    <div className="flex gap-2"><Skeleton className="size-11" /><Skeleton className="size-11" /></div>
  </div>
}

export function StoreDirectorySkeleton() {
  return <LoadingRegion label="Carregando lojas…">
    <CarouselControlsSkeleton />
    <div className="public-store-grid grid gap-4 lg:gap-6">
      {[0, 1, 2].map((index) => <Card key={index}
        className={`bg-surface-container lg:[--card-spacing:var(--spacing-gutter-lg)]${index ? ' hidden lg:flex' : ''}`}>
        <CardHeader className="flex items-center gap-4">
          <Skeleton className="size-14 shrink-0" />
          <Skeleton className="h-5 w-32 max-w-full" />
          <Skeleton className="ml-auto size-4 shrink-0" />
        </CardHeader>
      </Card>)}
    </div>
  </LoadingRegion>
}

export function StoreProfileSkeleton() {
  return <LoadingRegion label="Carregando loja…" className="@container/store-profile min-w-0 rounded-md border bg-card">
    <Skeleton className="h-36 rounded-none rounded-t-md @lg/store-profile:h-56" />
    <div className="relative flex min-w-0 flex-col gap-3 px-4 pb-4 @lg/store-profile:flex-row @lg/store-profile:items-end @lg/store-profile:gap-4 @lg/store-profile:px-6 @lg/store-profile:pb-6">
      <Skeleton className="-mt-8 size-20 shrink-0 border @lg/store-profile:size-24" />
      <Skeleton className="h-8 w-56 max-w-full @lg/store-profile:h-9" />
    </div>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 border-t p-4 @lg/store-profile:p-6">
      <div className="grid min-w-0 gap-3 rounded-md border p-4"><Skeleton className="h-5 w-36 max-w-full" /><Skeleton className="h-4 w-48 max-w-full" /></div>
      <div className="grid min-w-0 gap-3 rounded-md border p-4"><Skeleton className="h-5 w-40 max-w-full" /><Skeleton className="h-4 w-44 max-w-full" /></div>
    </div>
  </LoadingRegion>
}

export function StageListSkeleton({ past, carousel = !past }: { past: boolean; carousel?: boolean }) {
  return <LoadingRegion label={past ? 'Carregando histórico…' : 'Carregando etapas…'}>
    {carousel && <CarouselControlsSkeleton />}
    <div className="public-event-grid grid gap-4 lg:gap-6">
      {[0, 1].map((index) => <Card key={index}
        className={`public-stage-card gap-gutter-md bg-surface-container-low lg:[--card-spacing:var(--spacing-gutter-lg)]${index ? ' hidden lg:flex' : ''}`}>
        <CardHeader className="gap-gutter-sm">
          <div className="flex h-11 items-center justify-between gap-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-6 w-16" /></div>
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-4 w-36" />
        </CardHeader>
        <CardFooter className="mt-auto justify-between gap-gutter-sm bg-transparent"><Skeleton className="h-11 w-28" /><Skeleton className="h-11 w-24" /></CardFooter>
      </Card>)}
    </div>
  </LoadingRegion>
}
