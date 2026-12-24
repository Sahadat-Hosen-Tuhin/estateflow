import { api } from '../workspace/api'
import { motion } from 'framer-motion'
import { useReveal } from './use-reveal'
import { useState, type FormEvent } from 'react'
import emailIcon from '../assets/footer-icon/email.png'
import locationIcon from '../assets/footer-icon/location.png'

const footerSections = [
  {
    title: 'Quick Links',
    links: [
      { label: 'Home', href: '#home' },
      { label: 'About Us', href: '#find-property' },
      { label: 'Properties', href: '#properties' },
      { label: 'Blog', href: '#blogs' },
      { label: 'Contact Us', href: '#contact-banner' },
    ],
  },
  {
    title: 'Discover',
    links: [
      { label: 'Lifestyle', href: '#explore-by-lifestyle' },
      { label: 'Testimonials', href: '#testimonials' },
      { label: 'FAQ', href: '#faq' },
    ],
  },
]

function Footer({ connected = false }: { connected?: boolean }) {
  const reveal = useReveal()
  const [signupMessage, setSignupMessage] = useState('')

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (connected) {
      const form = event.currentTarget
      try {
        await api('public/newsletter', {
          email: new FormData(form).get('email'),
          consent: true,
        })
        form.reset()
        setSignupMessage('Demo consent recorded. No email will be sent.')
      } catch (err) {
        setSignupMessage((err as Error).message)
      }
      return
    }
    setSignupMessage('Valid format. This preview does not store your address.')
  }

  return (
    <motion.footer
      {...reveal()}
      className="mx-auto flex min-h-[340px] w-full max-w-[1400px] flex-col overflow-hidden rounded-[22px] border-2 border-white bg-[#eaffdf] text-[#171717]"
    >
      <div className="grid flex-1 grid-cols-1 gap-y-10 px-6 py-9 sm:px-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)] lg:gap-x-8 lg:px-14 lg:pb-6 lg:pt-10">
        <section aria-labelledby="estateflow-name">
          <p
            id="estateflow-name"
            className="text-[24px] font-bold leading-none tracking-[-1px]"
          >
            EstateFlow
          </p>
          <p className="mt-3 max-w-[285px] text-sm leading-[1.25]">
            Browse sample listings and discover a neighborhood that feels like
            home.
          </p>

          <div className="mt-7" id="contact">
            <h2 className="text-sm font-semibold">Contact Information</h2>
            <address className="mt-2 flex flex-col gap-2 not-italic text-sm">
              <a
                className="flex items-center gap-2 hover:underline"
                href="mailto:hello@estateflow.example"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 object-contain"
                  src={emailIcon}
                />
                <span>hello@estateflow.example</span>
              </a>
              <p className="flex items-center gap-2">
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 object-contain"
                  src={locationIcon}
                />
                <span>
                  {connected ? 'Dhaka, Bangladesh' : 'Los Angeles, CA (demo)'}
                </span>
              </p>
            </address>
          </div>
        </section>

        <div>
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-2 sm:gap-x-4"
          >
            {footerSections.map((section, index) => (
              <section
                key={section.title}
                aria-labelledby={`footer-section-${index}`}
              >
                <h2
                  id={`footer-section-${index}`}
                  className="mb-3 text-sm font-semibold"
                >
                  {section.title}
                </h2>
                <ul className="flex flex-col gap-2 text-sm leading-[1.2]">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <a className="hover:underline" href={link.href}>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>

          <div className="mt-8 flex justify-center sm:justify-end">
            <form
              className="w-full max-w-[302px]"
              onInput={() => setSignupMessage('')}
              onSubmit={handleSignup}
            >
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="footer-email"
              >
                {connected
                  ? 'Save newsletter consent (fictional email only)'
                  : 'Newsletter preview (no subscriptions yet)'}
              </label>
              <div className="flex h-11 items-center rounded-full border border-[#8fe66a] bg-white/50 p-[3px]">
                <input
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-[#303030] focus-visible:ring-2 focus-visible:ring-[#74d84e]"
                  id="footer-email"
                  name="email"
                  type="email"
                  placeholder="Your email address"
                  required
                />
                <button
                  className="h-full rounded-full bg-[#d3f2c5] px-3 text-sm font-semibold transition-colors hover:bg-[#c4ecb2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55bd35]"
                  type="submit"
                >
                  {connected ? 'Opt in' : 'Check format'}
                </button>
              </div>
              <p aria-live="polite" className="mt-2 text-sm">
                {signupMessage}
              </p>
            </form>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 border-t border-[#c9f2aa] px-6 py-4 sm:px-10 md:flex-row lg:px-14">
        <a className="text-sm underline" href="#home">
          Back to top
        </a>
        <p className="text-center text-sm text-[#20233d]">
          &copy; {new Date().getFullYear()} EstateFlow. All Rights Reserved.
        </p>
      </div>
    </motion.footer>
  )
}

export default Footer
