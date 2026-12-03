import { useState } from 'react'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { useWeather } from '../context/WeatherContext'

function LocationPicker() {
  const { t, lang } = useLanguage()
  const { setLocation } = useWeather()
  const [text, setText] = useState('')
  const [results, setResults] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const search = async (e) => {
    e.preventDefault()
    if (text.trim().length < 2) return
    setBusy(true)
    setMessage('')
    try {
      const { results: found } = await api.geocode(text.trim(), lang)
      setResults(found)
      if (!found.length) setMessage(t('weather.noResults'))
    } catch {
      setMessage(t('weather.error'))
    }
    setBusy(false)
  }

  const choose = (r) => {
    setLocation({ name: r.name, region: r.region, latitude: r.latitude, longitude: r.longitude })
    setResults(null)
    setText('')
    setMessage('')
  }

  const useGps = () => {
    if (!('geolocation' in navigator)) return setMessage(t('weather.gpsUnsupported'))
    setBusy(true)
    setMessage(t('weather.locating'))
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ name: '', gps: true, latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setBusy(false)
        setMessage('')
        setResults(null)
      },
      (err) => {
        setBusy(false)
        setMessage(err.code === err.PERMISSION_DENIED ? t('weather.gpsDenied') : t('weather.gpsFailed'))
      },
      { timeout: 10000 },
    )
  }

  return (
    <div className="location-picker">
      <form onSubmit={search} className="location-form">
        <input
          className="filter-input"
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('weather.searchPlaceholder')}
          aria-label={t('weather.searchPlaceholder')}
        />
        <button className="small-btn solid" type="submit" disabled={busy}>{t('weather.search')}</button>
        <button className="small-btn" type="button" onClick={useGps} disabled={busy}>{t('weather.useGps')}</button>
      </form>
      {message && <p className="location-message">{message}</p>}
      {results && results.length > 0 && (
        <ul className="location-results">
          {results.map((r) => (
            <li key={`${r.latitude},${r.longitude}`}>
              <button type="button" onClick={() => choose(r)}>
                <strong>{r.name}</strong>
                <span>{[r.region, r.country].filter(Boolean).join(', ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LocationPicker
