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
  return (
    <main className="min-h-screen bg-[#f4f9ef]">
      <div className="relative">
        <Header />
        <Hero />
      </div>
      <PropertySection />
      <FindPropertySection />
      <ExploreByLifestyle />
      <TestimonialsSection />
      <BlogArticlesSection />
      <FAQSection />
      <ContactSection />
      <div className="px-3 py-3 sm:px-6 sm:py-4">
        <Footer />
      </div>
    </main>
  )
}

export default App
