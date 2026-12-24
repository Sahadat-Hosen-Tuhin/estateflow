import { photos, type Listing } from '../workspace/api'
import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import {
  categories as propertyCategories,
  prices,
  rentPrices,
  emptySearch,
  type SearchAction,
} from '../search'
import { useState, type FormEvent } from 'react'
import { ArrowUpRight, ChevronDown, Search, Star } from 'lucide-react'
import desktopHeroImage from '../assets/Hero-section-image/Futuristic Villa by the Pool.webp'
import mobileHeroImage from '../assets/Hero-section-image/Futuristic Villa in Tropical Paradise.webp'
import balconyIcon from '../assets/hero-section-icon/balcony.png'
import bedIcon from '../assets/hero-section-icon/bed.png'
import coinIcon from '../assets/hero-section-icon/coin.png'
import homeIcon from '../assets/hero-section-icon/home.png'
import locationIcon from '../assets/hero-section-icon/location.png'
import userIcon from '../assets/hero-section-icon/user.png'

const propertyTabs = ['Buy', 'Rent', 'New Launch'] as const

const filterFields = [
  {
    key: 'location',
    label: 'Location',
    icon: locationIcon,
    options: ['Los Angeles, CA', 'New York, NY', 'Miami, FL'],
  },
  {
    key: 'propertyType',
    label: 'Property Type',
    icon: homeIcon,
    options: ['Apartment', 'House', 'Villa', 'Office'],
  },
  {
    key: 'priceRange',
    label: 'Price Range',
    icon: coinIcon,
    options: prices,
  },
  {
    key: 'rooms',
    label: 'Beds',
    icon: bedIcon,
    options: ['1+ Beds', '2+ Beds', '3+ Beds', '4+ Beds'],
  },
] as const

function Hero({
  onSearch,
  listings,
}: {
  onSearch: SearchAction
  listings?: Listing[]
}) {
  const featured = listings?.find((r) => r.featured) || listings?.[0]
  const reveal = useReveal()
  const [activeTab, setActiveTab] =
    useState<(typeof propertyTabs)[number]>('Buy')
  const [filters, setFilters] = useState(emptySearch)
  const activeCategory = filters.propertyType || 'All'

  function options(field: (typeof filterFields)[number]) {
    if (listings && field.key === 'location')
      return [...new Set(listings.map((p) => p.branch))]
    if (listings && field.key === 'priceRange')
      return activeTab === 'Rent'
        ? ['Under 30k', '30k - 40k', '40k - 60k', '60k+']
        : ['Under 7M', '7M - 9M', '9M - 12M', '12M+']
    return field.key === 'priceRange' && activeTab === 'Rent'
      ? rentPrices
      : field.options
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch({ ...filters, mode: activeTab })
    const results = document.getElementById('properties')
    results?.focus({ preventScroll: true })
    results?.scrollIntoView()
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col justify-between gap-8 overflow-hidden text-[#111718] md:min-h-[max(620px,100svh)]"
      id="home"
    >
      <picture className="absolute inset-0 z-0">
        <source media="(max-width: 767px)" srcSet={mobileHeroImage} />
        <img
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
          src={desktopHeroImage}
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-linear-to-b from-white/65 via-white/10 to-black/15"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pt-24 sm:px-10 md:px-[8%] md:pt-28">
        <Reveal effect="side" className="max-w-[420px]">
          <h1
            className="max-w-[420px] text-[clamp(28px,8vw,34px)] font-semibold leading-[1.08] tracking-[-1.4px] sm:text-[38px] md:text-[34px] lg:text-[46px]"
            id="hero-title"
          >
            <span className="block">Find A Place That</span>
            <span className="block">Feels Like Yours.</span>
          </h1>
          <p className="mt-2 max-w-[300px] rounded-lg bg-white/55 p-2 text-sm leading-[1.35] text-[#253133]">
            Discover extraordinary homes in the most desirable locations. Your
            next chapter starts with the right place.
          </p>
          <a
            className="mt-3 inline-flex h-10 items-center gap-3 rounded-full bg-[#d6f4bd] pl-3 pr-1 text-sm font-semibold shadow-sm transition-colors hover:bg-[#c7ecaa]"
            href="#properties"
          >
            Explore Property
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
              <ArrowUpRight aria-hidden="true" size={13} />
            </span>
          </a>
        </Reveal>

        {(!listings || featured) && (
          <motion.article
            {...reveal(1, 'zoom')}
            className="lift-card relative ml-auto mt-14 md:absolute md:mt-0 z-10 w-[min(320px,calc(100vw-2.5rem))] rounded-xl bg-white/80 p-3 shadow-md backdrop-blur-md md:right-[8%] md:top-28 md:w-[265px] md:rounded-lg md:p-2 md:shadow-sm lg:p-3"
          >
            <div className="flex gap-2">
              <img
                alt="Modern villa"
                className="h-14 w-20 rounded-md object-cover sm:h-16 sm:w-[86px] md:h-[43px] md:w-[58px] lg:h-[58px] lg:w-[80px]"
                src={featured ? photos[featured.image] : desktopHeroImage}
              />
              <div className="min-w-0 pt-0.5">
                <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.7px]">
                  <Star
                    aria-hidden="true"
                    className="h-2 w-2 fill-[#151515] md:h-[7px] md:w-[7px] lg:h-2 lg:w-2"
                  />
                  Featured Property
                </p>
                <h2 className="mt-1 truncate text-sm font-semibold md:text-xs">
                  {featured?.name || 'The Cedar Residence'}
                </h2>
                <p className="mt-0.5 text-xs text-[#404747]">
                  {featured
                    ? featured.branch + ', Dhaka'
                    : 'Los Angeles, California'}
                </p>
              </div>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <p className="text-[13px] font-bold md:text-sm">
                {featured
                  ? 'BDT ' + featured.price.toLocaleString('en-IN')
                  : '$280,000'}
              </p>
              <div className="flex items-center gap-1">
                <span className="flex items-center gap-0.5 rounded-full bg-[#eff6e9] px-1 py-0.5 text-xs">
                  <img
                    alt="Beds"
                    className="h-3 w-3 md:h-2 md:w-2 lg:h-2.5 lg:w-2.5"
                    src={bedIcon}
                  />
                  {featured?.beds ?? 4}
                </span>
                <span className="flex items-center gap-0.5 rounded-full bg-[#eff6e9] px-1 py-0.5 text-xs">
                  <img
                    alt="Balconies"
                    className="h-3 w-3 md:h-2 md:w-2 lg:h-2.5 lg:w-2.5"
                    src={balconyIcon}
                  />
                  2
                </span>
              </div>
            </div>
          </motion.article>
        )}

        <div className="mt-12 hidden w-fit items-center gap-2 rounded-full bg-black/60 p-2 pr-4 text-white md:flex">
          <div aria-hidden="true" className="flex -space-x-2">
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#f4eadc]">
              <img
                alt=""
                className="h-3.5 w-3.5 object-contain"
                src={userIcon}
              />
            </span>
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#e7eee0]">
              <img
                alt=""
                className="h-3.5 w-3.5 object-contain"
                src={userIcon}
              />
            </span>
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#eee2d8]">
              <img
                alt=""
                className="h-3.5 w-3.5 object-contain"
                src={userIcon}
              />
            </span>
          </div>
          <p className="text-xs leading-[1.2]">
            <span className="block font-semibold">10k+</span>
            Happy Clients
          </p>
        </div>
      </div>

      <Reveal
        step={2}
        className="relative mx-auto mb-5 z-20 w-[calc(100%-24px)] max-w-[1280px] rounded-2xl bg-white/95 p-3 shadow-[0_10px_35px_rgba(15,35,30,0.16)] backdrop-blur-md lg:w-[85%] sm:rounded-[18px] sm:p-4"
      >
        <div
          aria-label="Listing type"
          role="group"
          className="mb-4 flex flex-wrap items-center gap-1"
        >
          {propertyTabs.map((tab) => (
            <button
              key={tab}
              aria-pressed={activeTab === tab}
              className={`rounded-full px-3 py-2 text-xs transition-colors ${
                activeTab === tab
                  ? 'bg-[#d2f2bf] font-medium'
                  : 'hover:bg-[#f0f5ec]'
              }`}
              onClick={() => {
                setActiveTab(tab)
                setFilters({ ...filters, priceRange: '' })
              }}
              type="button"
            >
              {tab}
            </button>
          ))}
          <a
            className="rounded-full px-3 py-2 text-xs hover:bg-[#f0f5ec]"
            href="#contact-banner"
          >
            Sell
          </a>
        </div>

        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-2 border-y border-[#e5e9e1] md:grid-cols-4">
            {filterFields.map((field, index) => (
              <label
                className={`flex min-w-0 items-center gap-1 sm:gap-2 py-3.5 text-xs ${
                  index % 2 === 0 ? 'border-r' : ''
                } ${index < 2 ? 'border-b md:border-b-0' : ''} ${
                  index === 1 ? 'md:border-r' : ''
                } ${
                  index === 3 ? 'md:border-r-0' : ''
                } border-[#e5e9e1] px-2 md:px-3`}
                key={field.key}
              >
                <img
                  alt=""
                  className="hidden h-3 w-3 shrink-0 object-contain sm:block"
                  src={field.icon}
                />
                <span className="sr-only">{field.label}</span>
                <select
                  aria-label={field.label}
                  className="min-w-0 flex-1 appearance-none bg-transparent text-xs focus-visible:ring-2"
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    setFilters((currentFilters) => ({
                      ...currentFilters,
                      [field.key]: value,
                    }))
                  }}
                  value={filters[field.key]}
                >
                  <option value="">{field.label}</option>
                  {options(field).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="shrink-0"
                  size={10}
                />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
            <div
              role="group"
              aria-label="Property category"
              className="flex flex-wrap gap-1"
            >
              {propertyCategories.map((category) => (
                <button
                  key={category}
                  aria-pressed={activeCategory === category}
                  className={`rounded-full border px-2.5 py-2 text-xs transition-colors ${
                    activeCategory === category
                      ? 'border-black bg-black text-white'
                      : 'border-[#aeb5ad] bg-white hover:bg-[#eff6e9]'
                  }`}
                  onClick={() => {
                    setFilters((currentFilters) => ({
                      ...currentFilters,
                      propertyType: category === 'All' ? '' : category,
                    }))
                  }}
                  type="button"
                >
                  {category}
                </button>
              ))}
            </div>
            <button
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#d2f2bf] px-3 text-xs font-medium transition-colors hover:bg-[#c3e9ac]"
              type="submit"
            >
              Search Property
              <Search aria-hidden="true" size={11} />
            </button>
          </div>
        </form>
      </Reveal>
    </section>
  )
}

export default Hero
