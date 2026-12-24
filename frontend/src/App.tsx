import { useState } from 'react'
import { emptySearch } from './search'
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

function App() {
  const [search, setSearch] = useState(emptySearch)

  return (
    <div className="min-h-screen bg-[#f4f9ef]">
      <a href="#properties" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">Skip to listings</a>
      <Header />
      <main>
        <Hero onSearch={setSearch} />
        <PropertySection search={search} onSearch={setSearch} />
        <FindPropertySection />
        <ExploreByLifestyle onSearch={setSearch} />
        <TestimonialsSection />
        <BlogArticlesSection />
        <FAQSection />
        <ContactSection />
      </main>
      <div className="px-3 py-3 sm:px-6 sm:py-4">
        <Footer />
      </div>
    </div>
  )
}

export default App
