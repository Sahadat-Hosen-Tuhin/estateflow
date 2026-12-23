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

const propertyTabs = ['Buy', 'Rent', 'Sell', 'New Launch'] as const
const propertyCategories = ['All', 'Apartment', 'House', 'Land', 'Office'] as const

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
    options: ['Apartment', 'House', 'Land', 'Office'],
  },
  {
    key: 'priceRange',
    label: 'Price Range',
    icon: coinIcon,
    options: ['$0 - $250k', '$250k - $500k', '$500k - $1M', '$1M+'],
  },
  {
    key: 'rooms',
    label: 'Rooms',
    icon: bedIcon,
    options: ['1+ Rooms', '2+ Rooms', '3+ Rooms', '4+ Rooms'],
  },
] as const

function Hero() {
  const [activeTab, setActiveTab] =
    useState<(typeof propertyTabs)[number]>('Buy')
  const [activeCategory, setActiveCategory] =
    useState<(typeof propertyCategories)[number]>('All')
  const [filters, setFilters] = useState({
    location: '',
    propertyType: '',
    priceRange: '',
    rooms: '',
  })
  const [searchMessage, setSearchMessage] = useState('')

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSearchMessage('Property search is coming soon.')
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[760px] overflow-hidden text-[#111718] md:min-h-[520px]"
      id="home"
    >
      <picture className="absolute inset-0 z-0">
        <source media="(max-width: 767px)" srcSet={mobileHeroImage} />
        <img
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
          src={desktopHeroImage}
        />
      </picture>
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-white/10"
      />

      <div className="relative z-10 mx-auto h-full max-w-[1400px] px-6 pt-[112px] sm:px-10 md:px-[8%] md:pt-[82px]">
        <div className="max-w-[360px]">
          <h1
            className="max-w-[350px] text-[34px] font-semibold leading-[1.08] tracking-[-1.4px] sm:text-[38px] md:text-[32px] lg:text-[40px]"
            id="hero-title"
          >
            <span className="block">Find A Place That</span>
            <span className="block">Feels Like Yours.</span>
          </h1>
          <p className="mt-2 max-w-[300px] text-[11px] leading-[1.35] text-[#253133] lg:text-[12px]">
            Discover extraordinary homes in the most desirable locations. Your
            next chapter starts with the right place.
          </p>
          <a
            className="mt-3 inline-flex h-7 items-center gap-3 rounded-full bg-[#d6f4bd] pl-3 pr-1 text-[10px] font-semibold shadow-sm transition-colors hover:bg-[#c7ecaa]"
            href="#properties"
          >
            Explore Property
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
              <ArrowUpRight aria-hidden="true" size={13} />
            </span>
          </a>
        </div>

        <article className="absolute right-5 top-[350px] z-10 w-[min(320px,calc(100vw-2.5rem))] rounded-xl bg-white/80 p-3 shadow-md backdrop-blur-md md:right-[8%] md:top-[82px] md:w-[23%] md:min-w-[174px] md:max-w-[270px] md:rounded-lg md:p-2 md:shadow-sm lg:p-3">
          <div className="flex gap-2">
            <img
              alt="Modern villa"
              className="h-14 w-20 rounded-md object-cover sm:h-16 sm:w-[86px] md:h-[43px] md:w-[58px] lg:h-[58px] lg:w-[80px]"
              src={desktopHeroImage}
            />
            <div className="min-w-0 pt-0.5">
              <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.7px] md:text-[6px] lg:text-[7px]">
                <Star
                  aria-hidden="true"
                  className="h-2 w-2 fill-[#151515] md:h-[7px] md:w-[7px] lg:h-2 lg:w-2"
                />
                Featured Property
              </p>
              <h2 className="mt-1 truncate text-[11px] font-semibold md:text-[9px] lg:text-[11px]">
                The Cedar Residence
              </h2>
              <p className="mt-0.5 text-[9px] text-[#404747] md:text-[7px] lg:text-[8px]">
                Los Angeles, California
              </p>
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <p className="text-[13px] font-bold md:text-[11px] lg:text-[12px]">
              $2,80,000
            </p>
            <div className="flex items-center gap-1">
              <span className="flex items-center gap-0.5 rounded-full bg-[#eff6e9] px-1 py-0.5 text-[8px] md:text-[6px] lg:text-[7px]">
                <img
                  alt=""
                  className="h-3 w-3 md:h-2 md:w-2 lg:h-2.5 lg:w-2.5"
                  src={bedIcon}
                />4
              </span>
              <span className="flex items-center gap-0.5 rounded-full bg-[#eff6e9] px-1 py-0.5 text-[8px] md:text-[6px] lg:text-[7px]">
                <img
                  alt=""
                  className="h-3 w-3 md:h-2 md:w-2 lg:h-2.5 lg:w-2.5"
                  src={balconyIcon}
                />3
              </span>
            </div>
          </div>
        </article>

        <div className="absolute bottom-[29%] left-[8%] hidden items-center gap-2 text-white drop-shadow sm:flex">
          <div aria-hidden="true" className="flex -space-x-2">
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#f4eadc]">
              <img alt="" className="h-3.5 w-3.5 object-contain" src={userIcon} />
            </span>
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#e7eee0]">
              <img alt="" className="h-3.5 w-3.5 object-contain" src={userIcon} />
            </span>
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[#eee2d8]">
              <img alt="" className="h-3.5 w-3.5 object-contain" src={userIcon} />
            </span>
          </div>
          <p className="text-[9px] leading-[1.2]">
            <span className="block font-semibold">10k+</span>
            Happy Clients
          </p>
        </div>
      </div>

      <div className="absolute bottom-3 left-1/2 z-20 w-[calc(100%-24px)] max-w-[1280px] -translate-x-1/2 rounded-2xl bg-white/95 p-3 shadow-[0_10px_35px_rgba(15,35,30,0.16)] backdrop-blur-md sm:w-[85%] sm:rounded-[18px] sm:p-4">
        <div aria-label="Listing type" className="mb-4 flex items-center gap-1">
          {propertyTabs.map((tab) => (
            <button
              key={tab}
              aria-pressed={activeTab === tab}
              className={`rounded-full px-3 py-2 text-[9px] transition-colors ${
                activeTab === tab
                  ? 'bg-[#d2f2bf] font-medium'
                  : 'hover:bg-[#f0f5ec]'
              }`}
              onClick={() => setActiveTab(tab)}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-2 border-y border-[#e5e9e1] sm:grid-cols-4">
            {filterFields.map((field, index) => (
              <label
                className={`flex min-w-0 items-center gap-2 py-3.5 text-[9px] ${
                  index % 2 === 0 ? 'border-r' : ''
                } ${
                  index < 2 ? 'border-b sm:border-b-0' : ''
                } ${
                  index === 1 ? 'sm:border-r' : ''
                } ${
                  index === 3 ? 'sm:border-r-0' : ''
                } border-[#e5e9e1] px-2 sm:px-3`}
                key={field.key}
              >
                <img
                  alt=""
                  className="h-3 w-3 shrink-0 object-contain"
                  src={field.icon}
                />
                <span className="sr-only">{field.label}</span>
                <select
                  aria-label={field.label}
                  className="min-w-0 flex-1 appearance-none bg-transparent text-[9px] outline-none"
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    setFilters((currentFilters) => ({
                      ...currentFilters,
                      [field.key]: value,
                    }))
                    if (field.key === 'propertyType') {
                      setActiveCategory(
                        propertyCategories.find(
                          (category) => category === value,
                        ) ?? 'All',
                      )
                    }
                  }}
                  value={filters[field.key]}
                >
                  <option value="">{field.label}</option>
                  {field.options.map((option) => (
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
            <div aria-label="Property category" className="flex flex-wrap gap-1">
              {propertyCategories.map((category) => (
                <button
                  key={category}
                  aria-pressed={activeCategory === category}
                  className={`rounded-full border px-2.5 py-1 text-[8px] transition-colors ${
                    activeCategory === category
                      ? 'border-black bg-black text-white'
                      : 'border-[#aeb5ad] bg-white hover:bg-[#eff6e9]'
                  }`}
                  onClick={() => {
                    setActiveCategory(category)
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
              className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#d2f2bf] px-3 text-[8px] font-medium transition-colors hover:bg-[#c3e9ac]"
              type="submit"
            >
              Search Property
              <Search aria-hidden="true" size={11} />
            </button>
          </div>
          <p aria-live="polite" className="pt-1 text-[9px]">
            {searchMessage}
          </p>
        </form>
      </div>
    </section>
  )
}

export default Hero
