import './Hero.css'
import WeatherPreview from './WeatherPreview'
import { useLanguage } from '../context/LanguageContext'

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

function Hero() {
  const { t } = useLanguage()
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="hero-label">{t('hero.label')}</span>
        <h1>
          {t('hero.title1')}
          <br />
          {t('hero.title2')}
        </h1>
        <h3>{t('hero.subtitle')}</h3>
        <div className="hero-buttons">
          <button className="primary-btn" onClick={() => scrollTo('prices')}>{t('hero.btnPrices')}</button>
          <button className="secondary-btn" onClick={() => scrollTo('weather')}>{t('hero.btnWeather')}</button>
        </div>
      </div>
      <div className="hero-preview">
        <WeatherPreview />
      </div>
    </section>
  )
}

export default Hero
