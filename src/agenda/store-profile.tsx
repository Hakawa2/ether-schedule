import { Clock3, ExternalLink, MapPin, Phone } from 'lucide-react'
import type { CSSProperties } from 'react'
import { getStoreLink, normalizeStoreTime, storeTimePattern, weekdays, type StoreHours } from './store-details'
import { storePaletteError, type StoreProfileColors } from './store-profile-colors'
import { StoreMark } from './store-profile-header'

export function StoreProfile({ name, address, phone, socialLinks = [], hours, colors, logo, banner, preview = false }: {
  name: string
  address?: string | null
  phone?: string | null
  socialLinks?: string[]
  hours?: StoreHours[] | null
  colors?: StoreProfileColors
  logo?: string | null
  banner?: string | null
  preview?: boolean
}) {
  const palette = colors && !storePaletteError(colors) ? colors : undefined
  const style = {
    backgroundColor: palette?.secondary || 'var(--card)',
    color: palette?.text || 'var(--card-foreground)',
    '--profile-link': palette?.primary || 'var(--link)',
    ...(palette?.text && { '--ring': palette.text }),
    '--border': 'color-mix(in srgb, currentColor 20%, transparent)',
  } as CSSProperties
  const Title = preview ? 'h3' : 'h1'
  const Subtitle = preview ? 'h4' : 'h2'
  const links = new Map(socialLinks.flatMap((value) => {
    const url = getStoreLink(value)
    return url ? [[url.href, url] as const] : []
  }))
  const phoneDigits = phone?.replace(/[^\d+]/g, '') ?? ''
  const phoneHref = /^\+?\d{8,15}$/.test(phoneDigits) ? `tel:${phoneDigits}` : undefined
  const schedule = weekdays.flatMap((day, index) => {
    const interval = hours?.[index]
    if (!interval) return []
    if (interval.closed) return [{ day, value: 'Fechado' }]
    const opens = normalizeStoreTime(interval.opens ?? '')
    const closes = normalizeStoreTime(interval.closes ?? '')
    return storeTimePattern.test(opens) && storeTimePattern.test(closes) && opens < closes
      ? [{ day, value: `${opens} às ${closes}` }]
      : []
  })
  const hasContact = address || phone || links.size > 0

  return (
    <article style={style} className="@container/store-profile min-w-0 rounded-md border wrap-anywhere">
      <div aria-hidden="true" className="relative h-36 overflow-hidden rounded-t-md border-b bg-accent @lg/store-profile:h-56">
        {banner && <img key={banner} src={banner} alt="" hidden width={1200} height={360} decoding="async"
          onLoad={(event) => { event.currentTarget.hidden = false }}
          className="absolute inset-0 size-full object-cover" />}
      </div>
      <header className="relative flex min-w-0 flex-col gap-3 px-4 pb-4 @lg/store-profile:flex-row @lg/store-profile:items-end @lg/store-profile:gap-4 @lg/store-profile:px-6 @lg/store-profile:pb-6">
        <div className="-mt-8 size-20 shrink-0 @lg/store-profile:size-24"><StoreMark logo={logo} /></div>
        <Title className={preview ? 'type-headline-md min-w-0' : 'type-headline-lg min-w-0'}>{name}</Title>
      </header>
      {(hasContact || schedule.length > 0) && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 border-t p-4 @lg/store-profile:p-6">
          {hasContact && (
            <section className="flex min-w-0 flex-col gap-2 rounded-md border p-4">
              <Subtitle className="type-title-md flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-(--profile-link)" aria-hidden="true" /> Contato e endereço
              </Subtitle>
              {address && <p>{address}</p>}
              {phone && (
                <p className="flex items-start gap-2">
                  <Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  {phoneHref
                    ? <a href={phoneHref} className="text-(--profile-link) underline underline-offset-4">{phone}</a>
                    : phone}
                </p>
              )}
              {links.size > 0 && <ul className="flex flex-col gap-1">
                {[...links.values()].map((link) => <li key={link.href}>
                  <a href={link.href} className="inline-flex min-h-11 max-w-full items-center gap-2 text-(--profile-link) underline underline-offset-4">
                    <ExternalLink className="size-4 shrink-0" aria-hidden="true" /><span>{link.host}{link.pathname === '/' ? '' : link.pathname}</span>
                  </a>
                </li>)}
              </ul>}
            </section>
          )}
          {schedule.length > 0 && (
            <section className="min-w-0 rounded-md border p-4">
              <Subtitle className="type-title-md flex items-center gap-2">
                <Clock3 className="size-4 shrink-0 text-(--profile-link)" aria-hidden="true" /> Horário de funcionamento
              </Subtitle>
              <dl className="mt-2 divide-y tabular-nums">
                {schedule.map(({ day, value }) => (
                  <div key={day} className="flex flex-wrap justify-between gap-x-2 py-2">
                    <dt>{day}</dt><dd className="type-mono-md">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      )}
    </article>
  )
}
