import Footer from './components/footer'
import Header from './components/header'
import Hero from './components/hero'

function App() {
  return (
    <main className="min-h-screen bg-[#f4f9ef]">
      <div className="relative">
        <Header />
        <Hero />
      </div>
      <div className="px-3 py-3 sm:px-6 sm:py-4">
        <Footer />
      </div>
    </main>
  )
}

export default App
