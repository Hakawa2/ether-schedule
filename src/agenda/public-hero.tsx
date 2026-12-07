import { ArrowDown, Swords } from 'lucide-react'
import pirate from '@/assets/stitch/carta-pirata.jpg'
import vampire from '@/assets/stitch/carta-vampira.jpg'
import voidCard from '@/assets/stitch/carta-vazio.jpg'
import { Button } from '@/components/ui/button'

const cardFrame = 'aspect-[3/5] w-[42%] min-w-0 overflow-hidden rounded-md border bg-surface-container-lowest'

export function PublicHero({ hasCatalog }: { hasCatalog: boolean }) {
  return (
    <section aria-labelledby="circuito-titulo" className="border-b bg-surface">
      <div className="public-shell grid items-center gap-gutter-xl py-10 md:py-14 lg:grid-cols-12 lg:gap-10">
        <div className="flex min-w-0 flex-col items-start gap-5 lg:col-span-7">
          <h1 id="circuito-titulo" className="type-display-lg-mobile text-balance wrap-anywhere md:type-display-lg">
            Circuito Aberto de Éther
          </h1>
          <p className="type-body-lg max-w-lg text-pretty text-on-surface-variant">
            Confira as etapas semanais e quinzenais abertas na cidade, reserve sua vaga apenas com nick e e-mail e acompanhe a lista de confirmados em tempo real.
          </p>
          {hasCatalog && <div className="flex flex-wrap gap-3 pt-gutter-xs">
            <Button asChild><a href="#etapas"><Swords data-icon="inline-start" aria-hidden="true" /> Ver etapas</a></Button>
            <Button asChild variant="outline">
              <a href="#lojas">Ver lojas <ArrowDown data-icon="inline-end" aria-hidden="true" /></a>
            </Button>
          </div>}
        </div>
        <div aria-hidden="true" className="relative isolate mx-auto grid aspect-[4/3] w-full max-w-88 place-items-center lg:col-span-5">
          <div className={`${cardFrame} absolute -translate-x-1/2 -rotate-6`}>
            <img src={pirate} alt="" width={496} height={808} decoding="async" className="size-full object-cover" />
          </div>
          <div className={`${cardFrame} absolute translate-x-1/2 rotate-6`}>
            <img src={voidCard} alt="" width={496} height={845} decoding="async" className="size-full object-cover" />
          </div>
          <div className={`${cardFrame} relative z-10 border-input`}>
            <img src={vampire} alt="" width={496} height={830} fetchPriority="high" decoding="async" className="size-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}
