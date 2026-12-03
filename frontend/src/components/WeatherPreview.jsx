import './WeatherPreview.css'
import { useLanguage } from '../context/LanguageContext'
import { useWeather } from '../context/WeatherContext'
import { describeWeather } from '../utils/weatherCodes'

function WeatherPreview() {
  const { t } = useLanguage()
  const { location, weather, loading } = useWeather()
  const cur = weather?.current
  const info = cur ? describeWeather(cur.weatherCode, cur.isDay) : null

  return (
    <div className="weather-preview">
      <div className="weather-location">
        <span>📍</span>
        <span>{location.gps ? t('weather.yourLocation') : location.name}</span>
      </div>

      <div className="weather-main">
        <div className="weather-icon">{info ? info.icon : '🌡️'}</div>
        <div>
          <div className="temperature">{cur ? `${Math.round(cur.temperature)}°` : loading ? '…' : '--'}</div>
          <div className="weather-condition">{info ? t(info.key) : ''}</div>
        </div>
      </div>

      <div className="weather-divider"></div>

      <div className="weather-footer">
        <span>{t('hero.overview')}</span>
        <span>{t('hero.weather')}</span>
      </div>
    </div>
  )
}

export default WeatherPreview
