import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { emptySearch, type SearchAction } from '../search'
import { ArrowRight, Grid2X2 } from 'lucide-react'
import apartmentOfficeImage from '../assets/exploreByLifeStyle/appartment_offices.webp'
import familyHouseImage from '../assets/exploreByLifeStyle/family_houses.webp'
import officeBuildingImage from '../assets/exploreByLifeStyle/office_Buildings.webp'
import introImage from '../assets/exploreByLifeStyle/small image.webp'

const lifestyleCards = [
  {
    category: 'House',
    title: 'Family Houses',
    description: 'More room for life to happen',
    image: familyHouseImage,
    alt: 'A modern family home surrounded by a garden',
  },
  {
    category: 'Apartment',
    title: 'Apartments',
    description: 'Contemporary homes close to everything',
    image: apartmentOfficeImage,
    alt: 'A contemporary apartment building against a blue sky',
  },
  {
    category: 'Office',
    title: 'Office Buildings',
    description: 'Distinctive spaces for your business',
    image: officeBuildingImage,
    alt: 'A modern office building in a natural landscape',
  },
] as const

function ExploreByLifestyle({ onSearch }: { onSearch: SearchAction }) {
  const reveal = useReveal()
  return (
    <section
      aria-labelledby="explore-lifestyle-title"
      className="bg-[#f4f9ef] px-5 py-16 text-[#171918] sm:px-8 sm:py-20 lg:px-[8%] lg:py-24"
      id="explore-by-lifestyle"
    >
      <div className="mx-auto max-w-[1080px]">
        <motion.header {...reveal()} className="text-center">
          <p className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#a9b89f] px-2.5 py-1 text-xs font-medium">
            <Grid2X2 aria-hidden="true" size={12} />
            Explore by lifestyle
          </p>
          <h2
            className="mx-auto mt-3 max-w-[500px] text-[28px] font-semibold leading-[1.08] tracking-[-1.1px] sm:text-[34px] lg:text-[38px]"
            id="explore-lifestyle-title"
          >
            Find Somewhere That
            <br />
            Fits Your Life.
          </h2>
        </motion.header>

        <Reveal effect="side" className="mt-7 grid gap-4 sm:mt-8 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.9fr)] sm:items-center sm:gap-5">
          <img
            loading="lazy"
            alt="Modern apartment buildings in a city"
            className="aspect-[3/2] w-full rounded-2xl object-cover"
            src={introImage}
          />

          <div className="flex flex-col justify-between gap-7 sm:min-h-[137px]">
            <p className="ml-auto max-w-[260px] text-sm leading-[1.4] text-[#414742] sm:text-right">
              Explore apartments, houses, villas, and office spaces in locations
              chosen for living, working, and investing.
            </p>
            <p className="text-[15px] font-medium leading-[1.25] tracking-[-0.25px] sm:text-[16px] lg:text-[18px]">
              “We Bring You The Right Properties For Every Need - From Modern
              Apartments And Family Houses To Villas And Professional
              Office Spaces.”
            </p>
          </div>
        </Reveal>

        <ul
          aria-label="Explore property types"
          className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {lifestyleCards.map((card, index) => (
            <motion.li {...reveal(index, 'zoom')}
              className="min-w-[72%] snap-start sm:min-w-0"
              key={card.title}
            >
              <article className="lift-card group relative aspect-[3/4] overflow-hidden rounded-[18px] bg-[#dfe8d8]">
                <img
                  loading="lazy"
                  alt={card.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  src={card.image}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <h3 className="text-[15px] font-medium text-white sm:text-[16px]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/85">
                    {card.description}
                  </p>
                  <a
                    className="mt-3 flex h-9 items-center justify-between rounded-full bg-white/35 px-3 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/50"
                    aria-label={'Explore ' + card.title}
                    onClick={() => onSearch({ ...emptySearch, propertyType: card.category })}
                    href="#properties"
                  >
                    Explore Now
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#171918]">
                      <ArrowRight aria-hidden="true" size={13} />
                    </span>
                  </a>
                </div>
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default ExploreByLifestyle
