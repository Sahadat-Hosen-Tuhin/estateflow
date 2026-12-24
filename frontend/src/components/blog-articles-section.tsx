import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Newspaper,
} from 'lucide-react'
import blogHomeImage from '../assets/blog_articles/blog3.webp'
import blogBuyingImage from '../assets/blog_articles/blog2.webp'
import blogNeighborhoodImage from '../assets/blog_articles/blog1.webp'

const articles = [
  {
    title: 'The Ultimate Guide to Finding Your Perfect Home',
    location: 'USA',
    date: 'Sep 22, 2026',
    summary: 'Write down three essentials before you tour. After each visit, score daylight, storage and travel time separately. Revisit your top choice at a different hour to see what changes.',
    image: blogHomeImage,
    alt: 'A warm, welcoming home at dusk',
  },
  {
    title: '5 Things to Know Before Buying a Property',
    location: 'Canada',
    date: 'Sep 22, 2026',
    summary: 'Check the total monthly cost, review the inspection, ask about recent repairs, visit during rush hour and confirm what stays with the home. Record the answers before comparing offers.',
    image: blogBuyingImage,
    alt: 'A modern home and swimming pool at sunset',
  },
  {
    title: 'How to Choose the Right Neighborhood for Your Lifestyle',
    location: 'New Jersey',
    date: 'Sep 22, 2026',
    summary: 'Walk from the front door to your nearest grocery store. Time your commute on a weekday and return after dark to compare lighting, traffic and noise.',
    image: blogNeighborhoodImage,
    alt: 'A home terrace overlooking a landscaped garden',
  },
] as const

function BlogArticlesSection() {
  const reveal = useReveal()
  const [firstArticle, setFirstArticle] = useState(0)
  const visibleArticles = articles.map(
    (_, index) => articles[(index + firstArticle) % articles.length],
  )

  function shiftArticles(direction: -1 | 1) {
    setFirstArticle(
      (current) =>
        (current + direction + articles.length) % articles.length,
    )
  }

  return (
    <section
      aria-labelledby="blog-articles-title"
      className="overflow-x-clip bg-[#f4f9ef] px-5 py-14 text-[#171918] sm:px-6 sm:py-16 lg:px-[7.5%] lg:py-20"
      id="blogs"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#a9b89f] px-2.5 py-1 text-xs font-medium">
              <Newspaper aria-hidden="true" size={12} />
              Blogs &amp; Articles
            </p>
            <h2
              className="mt-3 max-w-[560px] text-[32px] font-semibold leading-[1.08] tracking-[-1.2px] sm:text-[38px] lg:text-[40px]"
              id="blog-articles-title"
            >
              Your Guide To Smarter
              <br />
              Property Decisions
            </h2>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:max-w-[300px] sm:justify-end">
            <div className="sm:text-right">
              <p className="max-w-[250px] text-sm leading-[1.4] text-[#414742]">
                Stay informed with expert insights, market trends, property
                tips, and the latest real estate news.
              </p>
              <a
                className="mt-3 inline-flex h-8 items-center gap-2 rounded-full bg-[#d6f4bd] pl-3 pr-1 text-xs font-semibold transition-colors hover:bg-[#c7ecaa]"
                href="#faq"
              >
                Buying FAQs
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white">
                  <ArrowUpRight aria-hidden="true" size={13} />
                </span>
              </a>
            </div>
            <div
              aria-label="Blog carousel controls"
              className="flex gap-2"
              role="group"
            >
              <button
                aria-label="Previous articles"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#8c9689] transition-colors hover:bg-white"
                onClick={() => shiftArticles(-1)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={13} />
              </button>
              <button
                aria-label="Next articles"
                className="grid h-9 w-9 place-items-center rounded-full bg-black text-white transition-colors hover:bg-[#3b453c]"
                onClick={() => shiftArticles(1)}
                type="button"
              >
                <ArrowRight aria-hidden="true" size={13} />
              </button>
            </div>
          </div>
        </Reveal>

        <p className="sr-only" role="status">{visibleArticles[0].title}</p>
        <div className="-mx-5 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3">
          {visibleArticles.map((article, index) => (
            <motion.article {...reveal(index, 'zoom')} layout="position"
              className="lift-card flex min-w-[88%] snap-start flex-col rounded-[18px] border border-[#e1e7dd] bg-white/80 p-2.5 shadow-[0_5px_14px_rgba(28,43,30,0.08)] sm:min-w-0"
              key={article.title}
            >
              <img
                loading="lazy"
                alt={article.alt}
                className="zoom-photo aspect-video w-full rounded-xl object-cover"
                src={article.image}
              />

              <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 text-xs font-medium uppercase tracking-[0.35px] text-[#434943]">
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" size={10} />
                  {article.location}
                </span>
                <span aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays aria-hidden="true" size={10} />
                  {article.date}
                </span>
              </div>

              <h3 className="mt-3 min-h-[42px] text-[13px] font-medium leading-[1.35] tracking-[-0.15px] sm:text-[14px]">
                {article.title}
              </h3>

              <details className="mt-auto pt-3">
                <summary className="cursor-pointer rounded-full bg-[#d6f4bd] px-4 py-2 text-sm hover:bg-[#c7ecaa]">
                  Read tips
                </summary>
                <p className="p-3 text-sm leading-relaxed">{article.summary}</p>
              </details>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default BlogArticlesSection
