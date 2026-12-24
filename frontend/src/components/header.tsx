import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
const navigationLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#find-property' },
  { label: 'Properties', href: '#properties' },
  { label: 'Contact', href: '#contact-banner' },
]

function Header() {
  const reduced = useReducedMotion()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <motion.header
      initial={reduced ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isMobileMenuOpen) {
          setIsMobileMenuOpen(false)
          event.currentTarget.querySelector('button')?.focus()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setIsMobileMenuOpen(false)
      }}
      className="absolute inset-x-0 top-0 z-30 mx-auto max-w-[1400px] px-5 pt-5 sm:px-8 lg:px-[8%]"
    >
      <div className="relative flex h-9 items-center justify-between">
        <a
          aria-label="EstateFlow home"
          className="text-[17px] font-bold tracking-[-0.7px] text-[#101313]"
          href="#home"
        >
          EstateFlow
        </a>

        <nav
          aria-label="Main navigation"
          className="absolute left-1/2 hidden h-10 -translate-x-1/2 items-center gap-1 rounded-full bg-white/55 p-1 text-xs text-[#202629] shadow-sm backdrop-blur-md md:flex"
        >
          {navigationLinks.map((link, index) => (
            <a
              key={link.label}
              aria-current={index === 0 ? 'page' : undefined}
              className={`rounded-full px-4 py-2 transition-colors hover:bg-white/70 ${
                index === 0 ? 'bg-black text-white hover:bg-black' : ''
              }`}
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="/workspace"
          className="hidden rounded-full bg-black px-5 py-2.5 text-sm text-white md:block"
        >
          Workspace
        </a>

        <button
          aria-controls="mobile-links"
          aria-expanded={isMobileMenuOpen}
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-white/75 text-[#111] backdrop-blur-md md:hidden"
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          type="button"
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <motion.nav
        id="mobile-links"
        aria-label="Mobile navigation"
        inert={!isMobileMenuOpen}
        initial={false}
        animate={{
          opacity: isMobileMenuOpen ? 1 : 0,
          y: isMobileMenuOpen ? 0 : -8,
        }}
        transition={{ duration: reduced ? 0 : 0.2 }}
        className="absolute inset-x-5 top-full mt-3 flex flex-col gap-1 rounded-2xl bg-white/90 p-2 text-sm shadow-lg backdrop-blur-md sm:inset-x-8 md:hidden"
      >
        {navigationLinks.map((link) => (
          <a
            key={link.label}
            className="rounded-xl px-4 py-2 hover:bg-[#e6f3da]"
            href={link.href}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
        <a
          className="rounded-xl px-4 py-2 hover:bg-[#e6f3da]"
          href="/workspace"
        >
          Workspace
        </a>
      </motion.nav>
    </motion.header>
  )
}

export default Header
