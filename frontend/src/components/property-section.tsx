import { photos, type Listing } from '../workspace/api'
import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import balconyIcon from '../assets/hero-section-icon/balcony.png'
import bathIcon from '../assets/hero-section-icon/bath.png'
import bedIcon from '../assets/hero-section-icon/bed.png'
import heartIcon from '../assets/hero-section-icon/heart.png'
import homeIcon from '../assets/hero-section-icon/home.png'
import locationIcon from '../assets/hero-section-icon/location.png'
import squareFeetIcon from '../assets/hero-section-icon/squarefeet.png'
import verifyIcon from '../assets/hero-section-icon/verify.png'
import agentImage from '../assets/property_Section/salesman-face.webp'
import houseImage from '../assets/property_Section/prop1.webp'
import villaImage from '../assets/property_Section/prop2.webp'
import apartmentImage from '../assets/property_Section/prop3.webp'

import {
  categories,
  emptySearch,
  matchesPrice,
  type SearchAction,
  type SearchCriteria,
} from '../search'
import officeImage from '../assets/exploreByLifeStyle/office_Buildings.webp'

const samples = [
  {
    id: 'casa-verde',
    name: 'Casa Verde',
    category: 'Apartment',
    location: 'Miami, Florida',
    beds: 2,
    baths: 2,
    area: '1,180 sq. ft.',
    price: 3200,
    mode: 'Rent',
    launch: false,
    image: apartmentImage,
    agent: 'Joseph Riggs',
  },
  {
    id: 'glass-house',
    name: 'The Glass House',
    category: 'Villa',
    location: 'Los Angeles, California',
    beds: 4,
    baths: 3,
    area: '2,200 sq. ft.',
    price: 2850000,
    mode: 'Buy',
    launch: true,
    image: villaImage,
    agent: 'Joseph Riggs',
  },
  {
    id: 'cedar-residence',
    name: 'The Cedar Residence',
    category: 'House',
    location: 'Los Angeles, California',
    beds: 4,
    baths: 3,
    area: '2,200 sq. ft.',
    price: 280000,
    mode: 'Buy',
    launch: false,
    image: houseImage,
    agent: 'Joseph Riggs',
  },
  {
    id: 'park-office',
    name: 'Park Avenue Studio',
    category: 'Office',
    location: 'New York, New York',
    beds: 0,
    baths: 1,
    area: '950 sq. ft.',
    price: 4500,
    mode: 'Rent',
    launch: false,
    image: officeImage,
    agent: 'Joseph Riggs',
  },
] as const

function PropertySection({
  search,
  onSearch,
  listings,
  selectUnit,
}: {
  listings?: Listing[]
  selectUnit: (id: string) => void
  search: SearchCriteria
  onSearch: SearchAction
}) {
  const reveal = useReveal()
  const activeCategory = search.propertyType || 'All'
  const [savedProperties, setSavedProperties] = useState<string[]>([])
  const [firstProperty, setFirstProperty] = useState(0)

  const properties =
    listings?.map((r) => ({
      ...r,
      location: r.branch + ', Dhaka',
      image: photos[r.image],
      agent: 'EstateFlow',
      area: r.area + ' sq. ft.',
    })) ?? samples
  const filteredProperties = properties.filter(
    (property) =>
      (!search.propertyType || property.category === search.propertyType) &&
      (!search.mode ||
        (search.mode === 'New Launch'
          ? property.launch
          : property.mode === search.mode)) &&
      property.location.startsWith(search.location.split(',')[0]) &&
      property.beds >= Number.parseInt(search.rooms || '0') &&
      matchesPrice(property.price, search, !!listings),
  )
  const visibleProperties =
    filteredProperties.length > 0
      ? filteredProperties.map(
          (_, index) =>
            filteredProperties[
              (index + firstProperty) % filteredProperties.length
            ],
        )
      : []

  function shiftProperties(direction: -1 | 1) {
    setFirstProperty((current) => {
      const count = filteredProperties.length
      return count === 0 ? 0 : (current + direction + count) % count
    })
  }

  function selectCategory(category: (typeof categories)[number]) {
    onSearch({
      ...emptySearch,
      propertyType: category === 'All' ? '' : category,
    })
    setFirstProperty(0)
  }

  function toggleSaved(propertyId: string) {
    setSavedProperties((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId],
    )
  }

  return (
    <section
      aria-labelledby="properties-title"
      className="overflow-x-clip bg-[#f4f9ef] px-5 py-12 text-[#111718] sm:px-8 sm:py-16 lg:px-[9.5%] lg:py-[72px]"
      tabIndex={-1}
      id="properties"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#a9b89f] px-2.5 py-1 text-xs font-medium">
              <img alt="" className="h-3 w-3 object-contain" src={homeIcon} />
              Property Listings
            </p>
            <h2
              className="max-w-[430px] text-[30px] font-semibold leading-[1.05] tracking-[-1.3px] sm:text-[38px]"
              id="properties-title"
            >
              Places Worth Taking A Closer Look At.
            </h2>
          </div>

          <div className="flex items-end justify-between gap-5 sm:max-w-[250px] sm:flex-col sm:items-end sm:gap-2">
            <p className="max-w-[230px] text-sm leading-[1.45] text-[#505750] sm:text-right">
              A curated selection of properties currently available through our
              network.
            </p>
            <a
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#d6f4bd] pl-3 pr-1 text-xs font-semibold transition-colors hover:bg-[#c7ecaa]"
              href="#home"
            >
              Edit search
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
                <ArrowUpRight aria-hidden="true" size={13} />
              </span>
            </a>
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Browse by category"
            className="flex flex-wrap gap-1.5"
          >
            {categories.map((category) => (
              <button
                key={category}
                aria-pressed={!search.mode && activeCategory === category}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  !search.mode && activeCategory === category
                    ? 'border-black bg-black text-white'
                    : 'border-[#aeb5ad] bg-transparent hover:bg-white'
                }`}
                onClick={() => selectCategory(category)}
                type="button"
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              disabled={filteredProperties.length < 2}
              aria-label="Previous properties"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#aeb5ad] transition-colors hover:bg-white"
              onClick={() => shiftProperties(-1)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={13} />
            </button>
            <button
              disabled={filteredProperties.length < 2}
              aria-label="Next properties"
              className="grid h-9 w-9 place-items-center rounded-full bg-black text-white transition-colors hover:bg-[#3b453c]"
              onClick={() => shiftProperties(1)}
              type="button"
            >
              <ArrowRight aria-hidden="true" size={13} />
            </button>
          </div>
        </div>

        <p role="status" className="mt-4 text-sm text-[#414742]">
          {visibleProperties.length} matched |{' '}
          {Object.values(search).filter(Boolean).join(' / ') || 'All listings'}
          {Object.values(search).some(Boolean) && (
            <button
              className="ml-3 underline"
              onClick={() => selectCategory('All')}
            >
              Clear filters
            </button>
          )}
        </p>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {visibleProperties.slice(0, 4).map((property, index) => {
            const isSaved = savedProperties.includes(property.id)

            return (
              <motion.article
                {...reveal(index, 'zoom')}
                layout="position"
                className="lift-card group overflow-hidden rounded-[17px] border border-[#d9e2d4] bg-white shadow-[0_8px_24px_rgba(36,52,34,0.07)]"
                key={property.id}
              >
                <div className="relative h-[220px] overflow-hidden sm:h-[235px] lg:h-[225px]">
                  <img
                    loading="lazy"
                    alt={property.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    src={property.image}
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium">
                    <img
                      alt=""
                      className="h-2.5 w-2.5 object-contain"
                      src={verifyIcon}
                    />
                    {property.mode === 'Rent'
                      ? 'For Rent'
                      : property.launch
                        ? 'New Launch'
                        : 'For Sale'}
                  </span>
                  <button
                    aria-label={
                      isSaved
                        ? `Remove ${property.name} from saved properties`
                        : `Save ${property.name}`
                    }
                    aria-pressed={isSaved}
                    className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 aria-pressed:bg-rose-200 transition-colors hover:bg-white"
                    onClick={() => toggleSaved(property.id)}
                    type="button"
                  >
                    <img
                      alt=""
                      className={`h-3.5 w-3.5 object-contain ${
                        isSaved ? 'opacity-100' : 'opacity-60'
                      }`}
                      src={heartIcon}
                    />
                  </button>
                </div>

                <div className="relative -mt-7 rounded-t-[15px] bg-white/95 p-3 pt-2.5 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-medium tracking-[-0.3px]">
                        {property.name}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#596258]">
                        <img
                          alt=""
                          className="h-2.5 w-2.5 object-contain"
                          src={homeIcon}
                        />
                        {property.category}
                      </p>
                    </div>
                    <a
                      aria-label={`Ask about ${property.name}`}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eff6e9] transition-colors hover:bg-[#d6f4bd]"
                      onClick={() => selectUnit(property.id)}
                      href="#contact-banner"
                    >
                      <ArrowUpRight aria-hidden="true" size={15} />
                    </a>
                  </div>

                  <p className="mt-1 flex items-center gap-1 text-xs text-[#4e554f]">
                    <img
                      alt=""
                      className="h-3 w-3 object-contain"
                      src={locationIcon}
                    />
                    {property.location}
                  </p>

                  <ul
                    aria-label="Property features"
                    className="mt-2 flex flex-wrap gap-1"
                  >
                    <li className="flex items-center gap-1 rounded-full bg-[#eff6e9] px-1.5 py-1 text-xs">
                      <img alt="" className="h-2.5 w-2.5" src={bedIcon} />
                      {property.beds || 'Open plan'}{' '}
                      {property.beds > 0 && 'Beds'}
                    </li>
                    <li className="flex items-center gap-1 rounded-full bg-[#eff6e9] px-1.5 py-1 text-xs">
                      <img alt="" className="h-2.5 w-2.5" src={bathIcon} />
                      {property.baths} {property.baths === 1 ? 'Bath' : 'Baths'}
                    </li>
                    <li className="flex items-center gap-1 rounded-full bg-[#eff6e9] px-1.5 py-1 text-xs">
                      <img
                        alt=""
                        className="h-2.5 w-2.5"
                        src={squareFeetIcon}
                      />
                      {property.area}
                    </li>
                    <li className="flex items-center gap-1 rounded-full bg-[#eff6e9] px-1.5 py-1 text-xs">
                      <img alt="" className="h-2.5 w-2.5" src={balconyIcon} />2
                      Balconies
                    </li>
                  </ul>

                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#e5e9e1] pt-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <img
                        loading="lazy"
                        alt=""
                        className="h-6 w-6 shrink-0 rounded-full object-cover"
                        src={agentImage}
                      />
                      <span className="truncate text-xs font-medium">
                        {property.agent}
                      </span>
                    </div>
                    <p className="shrink-0 text-[13px] font-semibold tracking-[-0.3px]">
                      {listings ? 'BDT ' : '$'}
                      {property.price.toLocaleString('en-IN')}
                      {property.mode === 'Rent' && '/mo'}
                    </p>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
        {visibleProperties.length === 0 && (
          <p
            aria-live="polite"
            className="mt-6 rounded-xl border border-dashed border-[#aeb5ad] py-10 text-center text-sm text-[#505750]"
          >
            No properties are available for this search. Try another category or
            clear the filters.
          </p>
        )}
      </div>
    </section>
  )
}

export default PropertySection
