import { api, type Listing } from '../workspace/api'
import { motion } from 'framer-motion'
import Reveal from './reveal'
import { useReveal } from './use-reveal'
import { useState, type FormEvent } from 'react'
import userIcon from '../assets/hero-section-icon/user.png'
import contactBannerImage from '../assets/contact_landing_page_segment/contact_banner_Image.webp'
import agentImage from '../assets/property_Section/salesman-face.webp'

function ContactSection({
  listings,
  unit,
  selectUnit,
}: {
  listings?: Listing[]
  unit: string
  selectUnit: (id: string) => void
}) {
  const reveal = useReveal()
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    if (
      !String(formData.get('name')).trim() ||
      !String(formData.get('vision')).trim()
    ) {
      setMessage('Please enter your name and a short message.')
      return
    }
    if (listings) {
      const form = event.currentTarget
      setMessage('Saving...')
      try {
        await api('public/inquiries', {
          unit,
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone'),
          note: formData.get('vision'),
        })
        form.reset()
        selectUnit('')
        setMessage('Inquiry saved in the demo workspace.')
      } catch (err) {
        setMessage((err as Error).message)
      }
      return
    }
    setMessage(
      'If no email app opens, check your mail settings. Nothing was sent.',
    )
    const subject = 'Property consultation request'
    const body = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      `Phone: ${formData.get('phone') || 'Not provided'}`,
      `Vision: ${formData.get('vision')}`,
    ].join('\n')
    const mailto = `mailto:hello@estateflow.example?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

    window.location.href = mailto
  }

  return (
    <section
      aria-labelledby="contact-banner-title"
      className="bg-[#f4f9ef] px-5 py-12 sm:px-8 sm:py-16 lg:px-[7.5%]"
      id="contact-banner"
    >
      <Reveal
        effect="zoom"
        className="relative mx-auto max-w-[1280px] overflow-hidden rounded-[22px] md:min-h-[390px]"
      >
        <img
          loading="lazy"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
          src={contactBannerImage}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[#071310]/55" />

        <div className="relative z-10 grid gap-6 p-5 sm:p-7 md:h-full md:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.9fr)] md:items-center md:gap-5 lg:gap-8 lg:p-8">
          <div className="flex min-h-[330px] flex-col text-white md:h-full md:min-h-0 md:py-1">
            <p className="text-xs font-semibold uppercase tracking-[1px] text-white/90">
              Completed Homes Thoughtfully Crafted
            </p>
            <h2
              className="mt-3 max-w-[540px] text-[27px] font-semibold leading-[1.08] tracking-[-0.8px] sm:text-[32px] lg:text-[38px]"
              id="contact-banner-title"
            >
              Whether You're Interested In Our Properties Or Upcoming Projects
              We'll Be Happy To Assist.
            </h2>
            <p className="mt-4 text-sm leading-[1.4] text-white/90">
              Ready to discover your next exceptional experience with property?
            </p>

            <div className="mt-auto flex items-center gap-2 pt-8">
              <div aria-hidden="true" className="flex -space-x-2">
                <img
                  loading="lazy"
                  alt=""
                  className="h-8 w-8 rounded-full border-2 border-white/80 object-cover"
                  src={agentImage}
                />
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white/80 bg-[#e7eee0]">
                  <img
                    alt=""
                    className="h-4 w-4 object-contain"
                    src={userIcon}
                  />
                </span>
              </div>
              <p className="text-xs leading-[1.3]">
                <span className="block font-medium">Hesvaro</span>
                <span className="text-white/85">Property Agency</span>
              </p>
            </div>
          </div>

          <motion.form
            {...reveal(1)}
            className="w-full rounded-[20px] border border-white/10 bg-[#07100f]/75 p-5 text-white shadow-[0_16px_42px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-6 md:justify-self-end"
            onInput={() => setMessage('')}
            onSubmit={handleSubmit}
          >
            <h3 className="max-w-[250px] text-[18px] font-semibold leading-[1.2] sm:text-[20px]">
              LET'S CREATE SOMETHING EXTRAORDINARY
            </h3>

            {listings && (
              <select
                aria-label="Property"
                required
                value={unit}
                onChange={(e) => selectUnit(e.target.value)}
                className="mt-3 w-full rounded-lg bg-white p-2 text-sm text-black"
              >
                <option value="">Choose a property</option>
                {listings.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            <div className="mt-3 divide-y divide-white/15">
              <label className="block">
                <span className="sr-only">Your Name</span>
                <input
                  autoComplete="name"
                  className="h-9 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/85 focus-visible:ring-1 focus-visible:ring-[#d6f4bd]"
                  name="name"
                  placeholder="Your Name"
                  required
                />
              </label>
              <label className="block">
                <span className="sr-only">Email Address</span>
                <input
                  autoComplete="email"
                  className="h-9 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/85 focus-visible:ring-1 focus-visible:ring-[#d6f4bd]"
                  name="email"
                  placeholder="Email Address"
                  required
                  type="email"
                />
              </label>
              <label className="block">
                <span className="sr-only">Phone Number</span>
                <input
                  autoComplete="tel"
                  className="h-9 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/85 focus-visible:ring-1 focus-visible:ring-[#d6f4bd]"
                  name="phone"
                  pattern="[0-9+ \-]{7,22}"
                  title="Use 7 to 22 digits, spaces, plus or dash characters"
                  placeholder="Phone Number"
                  type="tel"
                />
              </label>
              <label className="block">
                <span className="sr-only">Tell Us About Your Vision</span>
                <textarea
                  className="min-h-10 w-full resize-none bg-transparent py-2 text-sm text-white outline-none placeholder:text-white/85 focus-visible:ring-1 focus-visible:ring-[#d6f4bd]"
                  name="vision"
                  maxLength={500}
                  placeholder="Tell Us About Your Vision"
                  required
                  rows={3}
                />
              </label>
            </div>

            <button
              className="mt-4 h-9 w-full rounded-full bg-[#d6f4bd] px-4 text-sm font-medium text-[#101710] transition-colors hover:bg-[#c7ecaa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6f4bd]"
              type="submit"
            >
              {listings ? 'Send demo inquiry' : 'Open email draft'}
            </button>
            <p className="mt-3 text-xs" role="status">
              {message ||
                (listings
                  ? 'Fictional details only. No emails sent.'
                  : 'Demo address only. Opens your email app without sending.')}
            </p>
          </motion.form>
        </div>
      </Reveal>
    </section>
  )
}

export default ContactSection
