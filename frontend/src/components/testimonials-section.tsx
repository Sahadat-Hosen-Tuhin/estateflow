import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { MessageSquare, Star } from 'lucide-react'
import reviewerImage from '../assets/testimonials/glen_Selima.webp'
import testimonialPropertyImage from '../assets/testimonials/testimonial_Image.webp'

function TestimonialsSection() {
  const reveal = useReveal()
  return (
    <section
      aria-labelledby="testimonials-title"
      className="bg-[#f4f9ef] px-5 py-16 text-[#171918] sm:px-8 sm:py-20 md:px-[7.5%] md:py-6 lg:py-10"
      id="testimonials"
    >
      <div className="mx-auto max-w-[1200px]">
        <motion.header {...reveal()} className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#a9b89f] px-2.5 py-1 text-xs font-medium">
              <MessageSquare aria-hidden="true" size={12} />
              Testimonial
            </p>
            <h2
              className="mt-3 max-w-[520px] text-[30px] font-semibold leading-[1.08] tracking-[-1.2px] sm:text-[38px] lg:text-[40px]"
              id="testimonials-title"
            >
              Loved By Property Owners
              <br />
              &amp; Investors
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:max-w-[280px] sm:flex-col sm:items-end sm:gap-2">
            <div className="flex items-center gap-2">
              <img
                loading="lazy"
                alt=""
                aria-hidden="true"
                className="h-8 w-8 shrink-0 rounded-full border-2 border-[#f4f9ef] object-cover"
                src={reviewerImage}
              />
              <p className="text-xs font-semibold leading-[1.25]">
                <span className="block">10k+</span>
                Happy Clients
              </p>
            </div>
            <p className="max-w-[240px] text-sm leading-[1.35] text-[#414742] sm:text-right">
              Hear from the people who found their perfect property and made
              confident decisions.
            </p>
          </div>
        </motion.header>

        <div className="mt-7 grid gap-7 sm:mt-10 md:grid-cols-[0.9fr_1.1fr] md:items-center md:gap-8">
          <motion.img
            {...reveal(0, 'zoom')}
            loading="lazy"
            alt="A welcoming home surrounded by trees and landscaped grounds"
            className="zoom-photo order-1 aspect-[1.58/1] w-full rounded-[20px] object-cover shadow-[0_12px_30px_rgba(28,43,30,0.08)] md:order-2"
            src={testimonialPropertyImage}
          />

          <div className="order-2 md:order-1">
            <Reveal step={1} effect="side" className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  loading="lazy"
                  alt="Glen Selima"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  src={reviewerImage}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    Glen Selima
                  </p>
                  <p className="mt-1 text-xs text-[#414742]">
                    Property Owner
                  </p>
                </div>
              </div>
              <div
                aria-label="Rated 5 out of 5"
                className="shrink-0 text-right"
                role="img"
              >
                <div aria-hidden="true" className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      className="h-3 w-3 fill-[#86c764] text-[#86c764]"
                      key={index}
                    />
                  ))}
                </div>
                <p className="mt-0.5 text-xs font-medium">5.0 Ratings</p>
              </div>
            </Reveal>

            <motion.h3 {...reveal(2)} className="mt-4 text-[15px] font-semibold tracking-[-0.2px]">
              “Excellent Service &amp; Support”
            </motion.h3>
            <motion.blockquote {...reveal(3)} className="mt-2 text-sm leading-[1.4] text-[#252a26]">
              “From the first consultation to receiving the keys, the entire
              process was smooth and stress-free. The team was professional,
              responsive, and genuinely cared about finding the right property
              for us. Highly recommended!”
            </motion.blockquote>


          </div>
        </div>
      </div>
    </section>
  )
}

export default TestimonialsSection
