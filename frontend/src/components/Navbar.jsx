import { useEffect, useState } from 'react'
import './Navbar.css'
import { useLanguage } from '../context/LanguageContext'

const LINKS = [
  { id: 'home', key: 'nav.home' },
  { id: 'prices', key: 'nav.prices' },
  { id: 'weather', key: 'nav.weather' },
  { id: 'about', key: 'nav.about' },
]

function Navbar() {
  const { t, toggleLang } = useLanguage()
  const [active, setActive] = useState('home')

  // highlight the link of the section currently on screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <nav className="navbar">
      <div className="brand">
        <div className="brand-icon">🌾</div>
        <div className="brand-text">
          <span className="brand-name">CropWise</span>
          <span className="brand-tagline">{t('nav.tagline')}</span>
        </div>
      </div>

      <div className="nav-links">
        {LINKS.map(({ id, key }) => (
          <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>
            {t(key)}
          </a>
        ))}
      </div>

      <button className="language-btn" onClick={toggleLang} aria-label="Change language">
        {t('nav.switch')}
      </button>
    </nav>
  )
}

export default Navbar
