import './App.css'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import CropPrices from './components/CropPrices'
import WeatherSection from './components/WeatherSection'
import About from './components/About'
import { useLanguage } from './context/LanguageContext'

function App() {
  const { t } = useLanguage()
  return (
    <div className="app">
      <Navbar />
      <main>
        <Hero />
        <CropPrices />
        <WeatherSection />
        <About />
      </main>
      <footer className="site-footer">{t('footer.text')}</footer>
    </div>
  )
}

export default App
