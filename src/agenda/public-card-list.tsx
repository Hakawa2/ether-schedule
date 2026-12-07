import { useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react'
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

const wide = '(min-width: 64rem)'
const reduceMotion = '(prefers-reduced-motion: reduce)'
const carouselOptions = {
  align: 'start' as const,
  breakpoints: {
    [wide]: { active: false },
    [reduceMotion]: { duration: 0 },
  },
}

function subscribeToWidth(listener: () => void) {
  const media = window.matchMedia(wide)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

function isWideScreen() {
  return window.matchMedia(wide).matches
}

function ResponsiveCarousel({ children, gridClassName, label }: {
  children: ReactElement[]
  gridClassName: string
  label: string
}) {
  const desktop = useSyncExternalStore(subscribeToWidth, isWideScreen)
  const root = useRef<HTMLDivElement>(null)
  const [api, setApi] = useState<CarouselApi>()
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    const carousel = api
    if (!carousel) return

    const syncSelection = () => {
      if (isWideScreen()) return
      const next = carousel.selectedScrollSnap()
      const focusedSlide = document.activeElement?.closest('[data-slot="carousel-item"]')
      if (focusedSlide instanceof HTMLElement && root.current?.contains(focusedSlide) &&
          carousel.slideNodes()[next] !== focusedSlide) {
        root.current.focus({ preventScroll: true })
      }
      setSelected(next)
    }

    syncSelection()
    carousel.on('select', syncSelection)
    carousel.on('reInit', syncSelection)
    return () => {
      carousel.off('select', syncSelection)
      carousel.off('reInit', syncSelection)
    }
  }, [api])

  function move(direction: 'previous' | 'next', keyboard: boolean) {
    const jump = keyboard || window.matchMedia(reduceMotion).matches
    if (direction === 'previous') api?.scrollPrev(jump)
    else api?.scrollNext(jump)
  }

  const position = Math.min(selected + 1, children.length)
  const controls = 'static m-0 rounded-sm aria-disabled:opacity-50'

  return (
    <Carousel ref={root} setApi={setApi} opts={carouselOptions}
      role={desktop ? undefined : 'group'} aria-roledescription={desktop ? undefined : 'carrossel'}
      aria-label={desktop ? undefined : label} tabIndex={desktop ? undefined : 0}
      onKeyDownCapture={undefined}
      onKeyDown={(event) => {
        if (desktop || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const target = event.target
        const isNavButton = target instanceof HTMLElement &&
          (target.dataset.slot === 'carousel-previous' || target.dataset.slot === 'carousel-next')
        if (target !== event.currentTarget && !(isNavButton && event.currentTarget.contains(target))) return
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? 'previous' : 'next', true)
      }}>
      {!desktop && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-atomic="true" className="type-mono-md text-on-surface-variant">
            {position} de {children.length}
          </p>
          <div className="flex gap-2">
            <CarouselPrevious className={controls} disabled={false} aria-disabled={position === 1}
              aria-label="Card anterior" onClick={(event) => move('previous', event.detail === 0)} />
            <CarouselNext className={controls} disabled={false} aria-disabled={position === children.length}
              aria-label="Próximo card" onClick={(event) => move('next', event.detail === 0)} />
          </div>
        </div>
      )}
      <CarouselContent className={cn('ml-0 items-start gap-gutter-md lg:grid lg:items-stretch lg:gap-gutter-lg', gridClassName)}
        viewportClassName="public-carousel-viewport lg:overflow-visible" role={desktop ? 'list' : undefined}>
        {children.map((child, index) => {
          const inactive = !desktop && selected !== index
          return (
            <CarouselItem key={child.key}
              className="pl-0 max-lg:inert:h-0"
              role={desktop ? 'listitem' : 'group'} inert={inactive} aria-hidden={inactive || undefined}
              aria-roledescription={desktop ? undefined : 'card'}
              aria-label={desktop ? undefined : `${index + 1} de ${children.length}`}>
              {child}
            </CarouselItem>
          )
        })}
      </CarouselContent>
    </Carousel>
  )
}

export function PublicCardList({ children, gridClassName, label, carousel = true }: {
  children: ReactElement[]
  gridClassName: string
  label: string
  carousel?: boolean
}) {
  return carousel && children.length > 1
    ? <ResponsiveCarousel gridClassName={gridClassName} label={label}>{children}</ResponsiveCarousel>
    : (
      <ul className={cn('grid gap-gutter-md lg:gap-gutter-lg', gridClassName)}>
        {children.map((child) => <li key={child.key} className="min-w-0">{child}</li>)}
      </ul>
    )
}
