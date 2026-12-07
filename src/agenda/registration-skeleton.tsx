import { LoadingRegion, Skeleton } from '@/components/ui/skeleton'

export function RegistrationSkeleton({ form = false }: { form?: boolean }) {
  return <LoadingRegion label={form ? 'Carregando inscrição…' : 'Carregando participantes…'} className="grid gap-4">
    {form ? <>
      <Skeleton className="h-6 w-48 max-w-full" />
      <div className="grid gap-2">
        <Skeleton className="h-4 w-12" /><Skeleton className="h-11 w-full" /><Skeleton className="h-4 w-44 max-w-full" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-4 w-16" /><Skeleton className="h-11 w-full" /><Skeleton className="h-4 w-52 max-w-full" />
      </div>
      <div className="grid gap-2 sm:flex sm:justify-end">
        <Skeleton className="h-11 sm:w-20" /><Skeleton className="h-11 sm:w-44" />
      </div>
    </> : <div className="grid gap-2">
      <Skeleton className="h-5 w-28" />
      <div className="grid gap-3 rounded-lg border p-3 pl-9">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>}
  </LoadingRegion>
}
