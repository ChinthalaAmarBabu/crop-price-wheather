import './About.css'
import { useLanguage } from '../context/LanguageContext'

function About() {
  const { t } = useLanguage()
  const items = [['📊', 's1'], ['🌦️', 's2'], ['✅', 's3']]
  return (
    <section className="about-section" id="about">
      <div className="section-heading">
        <span className="section-label">{t('about.label')}</span>
        <h2>{t('about.title')}</h2>
        <p>{t('about.desc')}</p>
      </div>
      <div className="about-grid">
        {items.map(([icon, k]) => (
          <div className="about-card" key={k}>
            <div className="about-icon">{icon}</div>
            <h3>{t(`about.${k}.t`)}</h3>
            <p>{t(`about.${k}.d`)}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default About
