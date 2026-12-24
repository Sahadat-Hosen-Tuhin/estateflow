import { api, type Row, type Listing } from './workspace/api'
import { useEffect, useState, lazy, Suspense } from 'react'
import { emptySearch } from './search'
import LoginSkeleton from './workspace/LoginSkeleton'
import Footer from './components/footer'
import Header from './components/header'
import Hero from './components/hero'
import FindPropertySection from './components/find-property-section'
import ExploreByLifestyle from './components/explore-by-lifestyle'
import PropertySection from './components/property-section'
import TestimonialsSection from './components/testimonials-section'
import BlogArticlesSection from './components/blog-articles-section'
import FAQSection from './components/faq-section'
import ContactSection from './components/contact-section'

const Workspace = lazy(() => import('./workspace/Workspace'))

function App() {
  if (location.pathname.startsWith('/workspace')) {
    return (
      <Suspense fallback={<LoginSkeleton />}>
        <Workspace />
      </Suspense>
    )
  }
  return <LandingPage />
}

function LandingPage() {
  const [search, setSearch] = useState(emptySearch)

  const [listings, setListings] = useState<Listing[]>()
  const [preview, setPreview] = useState(false)
  const [content, setContent] = useState<Row[]>([])
  const [unit, selectUnit] = useState('')
  useEffect(() => {
    api<{ preview: boolean }>('public/mode')
      .then((r) => setPreview(r.preview))
      .catch(() => setPreview(false))
    api<Row[]>('public/content')
      .then(setContent)
      .catch(() => setContent([]))
    api<Listing[]>('public/properties')
      .then(setListings)
      .catch(() => setListings(undefined))
  }, [])
  return (
    <div className="min-h-screen bg-[#f4f9ef]">
      <a
        href="#properties"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to listings
      </a>
      {preview && (
        <span className="fixed bottom-2 left-2 z-40 rounded-full bg-emerald-950 px-3 py-1 text-xs text-white">
          Temporary demo
        </span>
      )}
      <Header />
      <main>
        <Hero listings={listings} onSearch={setSearch} />
        <PropertySection
          listings={listings}
          selectUnit={selectUnit}
          search={search}
          onSearch={setSearch}
        />
        <FindPropertySection />
        <ExploreByLifestyle onSearch={setSearch} />
        <TestimonialsSection />
        <BlogArticlesSection />
        <FAQSection />
        {content.length > 0 && (
          <section
            aria-label="Agency updates"
            className="mx-auto max-w-5xl px-5 py-8"
          >
            <h2 className="mb-6 text-3xl font-semibold tracking-tight">
              From EstateFlow
            </h2>
            {content.map((r) => (
              <details key={r.id} className="mb-3 rounded-2xl bg-white p-5">
                <summary className="cursor-pointer font-medium">
                  {r.kind} / {r.title}
                </summary>
                <p className="mt-3 text-sm leading-relaxed">{r.note}</p>
              </details>
            ))}
          </section>
        )}
        <ContactSection
          listings={listings}
          unit={unit}
          selectUnit={selectUnit}
        />
      </main>
      <div className="px-3 py-3 sm:px-6 sm:py-4">
        <Footer connected={!!listings} />
      </div>
    </div>
  )
}

export default App
