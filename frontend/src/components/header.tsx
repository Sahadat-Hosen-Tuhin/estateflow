import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import bellIcon from '../assets/hero-section-icon/bell.png'
import homeIcon from '../assets/hero-section-icon/home.png'
import userIcon from '../assets/hero-section-icon/user.png'

const navigationLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Properties', href: '#properties' },
  { label: 'Sell', href: '#sell' },
]

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="absolute inset-x-0 top-0 z-30 mx-auto max-w-[1400px] px-5 pt-5 sm:px-8 lg:px-[8%]">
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
          className="absolute left-1/2 hidden h-7 -translate-x-1/2 items-center gap-1 rounded-full bg-white/55 p-1 text-[9px] text-[#202629] shadow-sm backdrop-blur-md sm:flex"
        >
          {navigationLinks.map((link, index) => (
            <a
              key={link.label}
              aria-current={index === 0 ? 'page' : undefined}
              className={`rounded-full px-3 py-1 transition-colors hover:bg-white/70 ${
                index === 0 ? 'bg-black text-white hover:bg-black' : ''
              }`}
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <a
            aria-label="Dashboard"
            className="grid h-7 w-7 place-items-center rounded-full bg-white/55 backdrop-blur-md transition-colors hover:bg-white/85"
            href="#dashboard"
          >
            <img alt="" className="h-3 w-3 object-contain" src={homeIcon} />
          </a>
          <a
            aria-label="Notifications"
            className="grid h-7 w-7 place-items-center rounded-full bg-white/55 backdrop-blur-md transition-colors hover:bg-white/85"
            href="#notifications"
          >
            <img alt="" className="h-3 w-3 object-contain" src={bellIcon} />
          </a>
          <a
            aria-label="Profile"
            className="grid h-7 w-7 place-items-center rounded-full bg-white/55 backdrop-blur-md transition-colors hover:bg-white/85"
            href="#profile"
          >
            <img alt="" className="h-3 w-3 object-contain" src={userIcon} />
          </a>
        </div>

        <button
          aria-expanded={isMobileMenuOpen}
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-white/75 text-[#111] backdrop-blur-md sm:hidden"
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          type="button"
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mt-3 flex flex-col gap-1 rounded-2xl bg-white/90 p-2 text-sm shadow-lg backdrop-blur-md sm:hidden"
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
        </nav>
      )}
    </header>
  )
}

export default Header
