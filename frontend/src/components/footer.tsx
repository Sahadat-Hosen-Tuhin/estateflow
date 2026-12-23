import { useState, type FormEvent } from 'react'
import emailIcon from '../assets/footer-icon/email.png'
import locationIcon from '../assets/footer-icon/location.png'
import telephoneIcon from '../assets/footer-icon/telephone.png'
import facebookIcon from '../assets/Social-icon/facebook.png'
import instagramIcon from '../assets/Social-icon/instagram.png'
import linkedinIcon from '../assets/Social-icon/linkedin.png'
import tiktokIcon from '../assets/Social-icon/tik-tok (1).png'

const footerSections = [
  {
    title: 'Quick Links',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Properties', href: '/properties' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact Us', href: '#contact-banner' },
    ],
  },
  {
    title: 'Our Services',
    links: [
      { label: 'Property Sales', href: '/services/property-sales' },
      { label: 'Property Management', href: '/services/property-management' },
      {
        label: 'Real Estate Consultation',
        href: '/services/real-estate-consultation',
      },
      { label: 'Investment Guidance', href: '/services/investment-guidance' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Privacy & Security', href: '/privacy-security' },
      { label: 'Help & Support', href: '/help-support' },
      { label: 'Information', href: '/information' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Accessibility Statement', href: '/accessibility' },
      { label: 'Cookie Policy', href: '/cookie-policy' },
    ],
  },
]

const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/', icon: facebookIcon },
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: instagramIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/', icon: linkedinIcon },
  { label: 'TikTok', href: 'https://www.tiktok.com/', icon: tiktokIcon },
]

function Footer() {
  const [signupMessage, setSignupMessage] = useState('')

  function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSignupMessage('Newsletter signup is coming soon.')
  }

  return (
    <footer className="mx-auto flex min-h-[340px] w-full max-w-[1400px] flex-col overflow-hidden rounded-[22px] border-2 border-white bg-[#eaffdf] text-[#171717]">
      <div className="grid flex-1 grid-cols-1 gap-y-10 px-6 py-9 sm:px-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)] lg:gap-x-8 lg:px-14 lg:pb-6 lg:pt-10">
        <section aria-labelledby="estateflow-name">
          <p
            id="estateflow-name"
            className="text-[24px] font-bold leading-none tracking-[-1px]"
          >
            EstateFlow
          </p>
          <p className="mt-3 max-w-[285px] text-[12px] leading-[1.25]">
            Subscribe to receive the latest property updates, market insights,
            and exclusive project announcements.
          </p>

          <div className="mt-7" id="contact">
            <h2 className="text-[10px] font-semibold">Contact Information</h2>
            <address className="mt-2 flex flex-col gap-2 not-italic text-[10px]">
              <a
                className="flex items-center gap-2 hover:underline"
                href="tel:+001234567890"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 object-contain"
                  src={telephoneIcon}
                />
                <span>+00-1234 5678 90</span>
              </a>
              <a
                className="flex items-center gap-2 hover:underline"
                href="mailto:Mail@gmail.com"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 object-contain"
                  src={emailIcon}
                />
                <span>Mail@gmail.com</span>
              </a>
              <p className="flex items-center gap-2">
                <img
                  alt=""
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 object-contain"
                  src={locationIcon}
                />
                <span>AddressAddressAddress</span>
              </p>
            </address>
          </div>
        </section>

        <div>
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-4 sm:gap-x-4"
          >
            {footerSections.map((section, index) => (
              <section
                key={section.title}
                aria-labelledby={`footer-section-${index}`}
              >
                <h2
                  id={`footer-section-${index}`}
                  className="mb-3 text-[10px] font-semibold"
                >
                  {section.title}
                </h2>
                <ul className="flex flex-col gap-2 text-[10px] leading-[1.2]">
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
            <form className="w-full max-w-[302px]" onSubmit={handleSignup}>
              <label
                className="mb-2 block text-[10px] font-semibold"
                htmlFor="footer-email"
              >
                Sign up to best property experience
              </label>
              <div className="flex h-11 items-center rounded-full border border-[#8fe66a] bg-white/50 p-[3px]">
                <input
                  className="min-w-0 flex-1 bg-transparent px-2 text-[11px] outline-none placeholder:text-[#303030] focus-visible:ring-2 focus-visible:ring-[#74d84e]"
                  id="footer-email"
                  name="email"
                  type="email"
                  placeholder="Enter Your Gmail"
                  required
                />
                <button
                  className="h-full rounded-full bg-[#d3f2c5] px-5 text-[11px] font-semibold transition-colors hover:bg-[#c4ecb2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55bd35]"
                  type="submit"
                >
                  Submit
                </button>
              </div>
              <p aria-live="polite" className="mt-2 text-[10px]">
                {signupMessage}
              </p>
            </form>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 border-t border-[#c9f2aa] px-6 py-4 sm:px-10 md:flex-row lg:px-14">
        <nav aria-label="Social media" className="flex items-center gap-4">
          {socialLinks.map((social) => (
            <a
              key={social.label}
              aria-label={social.label}
              className="transition-opacity hover:opacity-60"
              href={social.href}
              rel="noreferrer"
              target="_blank"
            >
              <img
                alt=""
                className="h-[17px] w-[17px] object-contain"
                src={social.icon}
              />
            </a>
          ))}
        </nav>
        <p className="text-center text-[11px] text-[#20233d]">
          &copy; {new Date().getFullYear()} EstateFlow. All Rights Reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer
