import Collapse from './collapse'
import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { useState } from 'react'
import closeIcon from '../assets/need_Help_Section/close.png'
import helpImage from '../assets/need_Help_Section/Need_Help_Segment.webp'
import plusIcon from '../assets/need_Help_Section/plus.png'

const questions = [
  {
    question: 'How do I get started with buying a property?',
    answer:
      'Schedule a free consultation on our site, and our team will guide you through listings, financing, and the buying process.',
  },
  {
    question: 'Do you help with mortgage pre-approval?',
    answer:
      'We can connect you with trusted lending partners and help you prepare for the pre-approval process.',
  },
  {
    question: 'What fees are involved in closing a deal?',
    answer:
      'Closing costs vary by property and location. We will outline the expected fees before you move forward.',
  },
  {
    question: 'How do I schedule a property viewing or open house?',
    answer:
      'Contact our team to arrange a property viewing at a time that works for you.',
  },
  {
    question: 'Can I sell my current home while buying a new one?',
    answer:
      'Yes. Our team can help coordinate the sale and purchase timelines for a smoother transition.',
  },
] as const

function FAQSection() {
  const reveal = useReveal()
  const [activeQuestion, setActiveQuestion] = useState<number | null>(0)

  return (
    <section
      aria-labelledby="faq-title"
      className="bg-[#f4f9ef] px-5 py-10 text-[#171918] sm:px-8 sm:py-12 lg:px-[7.5%]"
      id="faq"
    >
      <div className="mx-auto max-w-[1120px]">
        <motion.header {...reveal()} className="text-center">
          <h2
            className="text-[30px] font-semibold leading-tight tracking-[-1px] sm:text-[38px]"
            id="faq-title"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-[#414742]">
            We've heard it all. Here's everything you need to know before
            working with us.
          </p>
        </motion.header>

        <div className="mt-8 grid gap-4 md:grid-cols-[1.25fr_0.9fr] md:items-stretch">
          <Reveal effect="side" className="space-y-3">
            {questions.map((item, index) => {
              const isOpen = activeQuestion === index
              const answerId = `faq-answer-${index}`

              return (
                <article
                  className={`rounded-2xl border border-white px-4 py-3.5 shadow-[0_5px_14px_rgba(28,43,30,0.07)] transition-colors ${
                    isOpen ? 'bg-[#def8d4]' : 'bg-[#f7fbf4]'
                  }`}
                  key={item.question}
                >
                  <button
                    aria-controls={answerId}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 text-left"
                    onClick={() =>
                      setActiveQuestion(isOpen ? null : index)
                    }
                    type="button"
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                        isOpen ? 'bg-white' : 'bg-[#e2f8d7]'
                      }`}
                    >
                      <img
                        alt=""
                        className="h-4 w-4 object-contain"
                        src={isOpen ? closeIcon : plusIcon}
                      />
                    </span>
                    <span className="text-[13px] font-medium sm:text-[14px]">
                      {item.question}
                    </span>
                  </button>
                  <Collapse open={isOpen} id={answerId}>
                    <span className="ml-[52px] block max-w-[440px] pt-2 text-sm leading-[1.4] text-[#3f4640]">
                      {item.answer}
                    </span>
                  </Collapse>
                </article>
              )
            })}
          </Reveal>

          <motion.aside {...reveal(1, 'zoom')} className="relative min-h-[390px] overflow-hidden rounded-2xl border border-white shadow-[0_5px_14px_rgba(28,43,30,0.07)] md:min-h-[470px]">
            <img
              loading="lazy"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-bottom"
              src={helpImage}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#f4f9ef]/10 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-5 sm:bottom-8 sm:left-7 sm:right-6">
              <h3 className="text-[20px] font-medium tracking-[-0.4px] sm:text-[22px]">
                <span className="text-[#45683b]">Still Need</span> Help?
              </h3>
              <p className="mt-2 max-w-[320px] text-sm leading-[1.4] text-[#343a35]">
                Can't find your answer? Draft a question for our property team.
              </p>
              <a
                className="mt-5 inline-flex h-9 items-center rounded-xl bg-[#d6f4bd] px-4 text-sm font-semibold transition-colors hover:bg-[#c7ecaa]"
                href="#contact-banner"
              >
                Prepare inquiry
              </a>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  )
}

export default FAQSection
