import { Store } from 'lucide-react'

export function StoreMark({ logo }: { logo?: string | null }) {
  return (
    <span className="relative grid size-full place-items-center overflow-hidden rounded-md border bg-accent text-link" aria-hidden="true">
      <Store className="size-5" />
      {logo && <img key={logo} alt="" src={logo} hidden decoding="async" width={64} height={64}
        className="absolute inset-0 size-full bg-card object-contain p-1"
        onLoad={(event) => { event.currentTarget.hidden = false }} />}
    </span>
  )
}

export function StoreProfileHeader({ name, logo }: { name: string; logo?: string | null }) {
  return (
    <header className="flex min-h-36 min-w-0 items-center gap-4 rounded-md border bg-card p-4 sm:gap-6 sm:p-8">
      <div className="size-14 shrink-0 sm:size-16"><StoreMark logo={logo} /></div>
      <h1 className="min-w-0 font-heading text-2xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">{name}</h1>
    </header>
  )
}
