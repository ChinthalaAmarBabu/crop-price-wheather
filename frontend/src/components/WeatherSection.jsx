import './WeatherSection.css'
import LocationPicker from './LocationPicker'
import { useLanguage } from '../context/LanguageContext'
import { useWeather } from '../context/WeatherContext'
import { describeWeather } from '../utils/weatherCodes'

const ALERT_ICONS = { rain: '🌧️', heat: '🌡️', wind: '💨' }
const round = (n) => (n === null || n === undefined ? '--' : Math.round(n))

function WeatherSection() {
  const { t, formatDate } = useLanguage()
  const { location, weather, loading, error, reload } = useWeather()
  const cur = weather?.current
  const info = cur ? describeWeather(cur.weatherCode, cur.isDay) : null
  const place = location.gps ? t('weather.yourLocation') : [location.name, location.region].filter(Boolean).join(', ')

  return (
    <section className="weather-section" id="weather">
      <div className="weather-heading">
        <span className="section-label">{t('weather.label')}</span>
        <h2>{t('weather.title')}</h2>
        <p>{t('weather.desc')}</p>
      </div>

      <LocationPicker />

      {loading && !weather && <div className="status-box"><div className="spinner" />{t('weather.loading')}</div>}
      {error && (
        <div className="status-box error">
          {t('weather.error')}
          <div><button className="small-btn" onClick={reload}>{t('common.retry')}</button></div>
        </div>
      )}

      {weather && (
        <>
          <div className="weather-content">
            <div className="current-weather">
              <div className="weather-location">📍 {place}</div>
              <div className="current-weather-main">
                <div className="big-weather-icon">{info.icon}</div>
                <div>
                  <div className="big-temperature">{round(cur.temperature)}°C</div>
                  <div className="weather-condition">{t(info.key)}</div>
                </div>
              </div>
              <div className="weather-details">
                <div><span>{t('weather.humidity')}</span><strong>{round(cur.humidity)}%</strong></div>
                <div><span>{t('weather.wind')}</span><strong>{round(cur.windSpeed)} km/h</strong></div>
                <div><span>{t('weather.feels')}</span><strong>{round(cur.feelsLike)}°C</strong></div>
              </div>
            </div>

            <h3 className="forecast-title">{t('weather.forecast')}</h3>
            <div className="forecast-grid">
              {weather.daily.map((d, i) => {
                const day = describeWeather(d.weatherCode)
                return (
                  <div className="forecast-card" key={d.date} style={{ animationDelay: `${i * 60}ms` }}>
                    <span>{i === 0 ? t('weather.today') : formatDate(d.date, { weekday: 'short', day: 'numeric' })}</span>
                    <div className="forecast-icon" title={t(day.key)}>{day.icon}</div>
                    <strong>{round(d.tempMax)}°</strong>
                    <small>{round(d.tempMin)}°</small>
                    <small className="forecast-rain">💧 {d.rainProbability === null ? '--' : `${d.rainProbability}%`}</small>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="weather-alerts">
            <div className="alert-header">
              <span className="section-label">{t('alerts.label')}</span>
              <h3>{t('alerts.title')}</h3>
            </div>
            {weather.alerts.length === 0 ? (
              <div className="alert-none">✅ {t('alerts.none')}</div>
            ) : (
              <div className="alert-grid">
                {weather.alerts.map((a) => (
                  <div className={`weather-alert ${a.type}-alert`} key={a.type}>
                    <div className="alert-icon">{ALERT_ICONS[a.type]}</div>
                    <div>
                      <strong>{t(`alerts.${a.type}.title`)}</strong>
                      <p>{t(`alerts.${a.type}.body`, { value: Math.round(a.peakValue) })}</p>
                      <p className="alert-days">
                        {t('alerts.days', { days: a.days.map((d) => formatDate(d.date, { weekday: 'short', day: 'numeric', month: 'short' })).join(', ') })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}

export default WeatherSection
