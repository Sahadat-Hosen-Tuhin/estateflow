import Collapse from './collapse'
import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { useState } from 'react'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import findPropertyImage from '../assets/find_prop_section/findpropSection.webp'

const guidanceItems = [
  {
    title: 'Local Expertise',
    description: 'Know the neighborhoods, understand the market',
  },
  {
    title: 'Curated Selection',
    description: 'Explore homes selected around your needs and lifestyle',
  },
  {
    title: 'Personal Guidance',
    description: 'Get thoughtful support from the first visit to the final signature',
  },
] as const

function FindPropertySection() {
  const reveal = useReveal()
  const [activeItem, setActiveItem] = useState<number | null>(0)

  return (
    <section
      aria-labelledby="find-property-title"
      className="bg-[#f4f9ef] px-5 py-16 text-[#171918] sm:px-8 sm:py-20 lg:px-[8%] lg:py-24"
      id="find-property"
    >
      <div className="mx-auto max-w-[1080px]">
        <motion.header {...reveal()} className="text-center">
          <p className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#a9b89f] px-2.5 py-1 text-xs font-medium">
            <Search aria-hidden="true" size={12} />
            A better way to find property
          </p>
          <h2
            className="mx-auto mt-3 max-w-[560px] text-[30px] font-semibold leading-[1.08] tracking-[-1.2px] sm:text-[38px] lg:text-[42px]"
            id="find-property-title"
          >
            Property Is Personal.
            <br />
            Finding It Should Be Too.
          </h2>
        </motion.header>

        <Reveal effect="side" className="mt-10 grid gap-7 sm:mt-12 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-5">
          <div>
            <p className="mb-5 max-w-[320px] text-sm leading-[1.45] text-[#414742]">
              We combine local market knowledge with a thoughtful approach to
              help you find properties that genuinely fit the way you want to
              live.
            </p>

            <div
              aria-label="How we help you find a property"
              className="space-y-2"
              role="group"
            >
              {guidanceItems.map((item, index) => {
                const isExpanded = activeItem === index

                return (
                  <div key={item.title}>
                    <button
                      aria-expanded={isExpanded}
                      className={`relative flex min-h-9 w-full items-center justify-between overflow-hidden rounded-xl px-3 py-2 text-left transition-[min-height,background-color] duration-300 ${
                        isExpanded
                          ? 'min-h-[76px] bg-white/85'
                          : 'bg-[#edf4e7] hover:bg-[#e6efdf]'
                      }`}
                      onClick={() =>
                        setActiveItem(isExpanded ? null : index)
                      }
                      type="button"
                    >
                      {isExpanded && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-1 -top-5 text-[76px] font-semibold leading-none tracking-[-5px] text-[#f1f7ec]"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      )}
                      <span
                        className={`relative z-10 ${
                          isExpanded
                            ? 'ml-auto max-w-[75%] text-right'
                            : 'text-[13px]'
                        }`}
                      >
                        <span
                          className={`block font-medium ${
                            isExpanded ? 'text-[15px]' : ''
                          }`}
                        >
                          {item.title}
                        </span>
                        <Collapse open={isExpanded}>
                          <span className="block pt-1 text-sm text-[#505750]">
                            {item.description}
                          </span>
                        </Collapse>
                      </span>
                      <span className="relative z-10 ml-3 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-black text-white">
                        {isExpanded ? (
                          <ChevronUp aria-hidden="true" size={11} />
                        ) : (
                          <ChevronDown aria-hidden="true" size={11} />
                        )}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="min-w-0">
            <img
              loading="lazy"
              alt="A real estate agent helping clients choose their new home"
              className="zoom-photo aspect-[1.63/1] w-full rounded-2xl object-cover"
              src={findPropertyImage}
            />
            <h3 className="mt-3 text-[19px] font-medium tracking-[-0.4px]">
              How we help
            </h3>
            <p className="mt-1 max-w-[440px] text-sm leading-[1.4] text-[#414742]">
              From the first viewing to the final signature, we guide you
              through the process with clarity, care, and a deep understanding
              of what matters most.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default FindPropertySection
