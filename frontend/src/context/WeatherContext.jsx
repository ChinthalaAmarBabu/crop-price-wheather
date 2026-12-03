import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

const WeatherContext = createContext(null)

// Default location required by the project: Ongole, Andhra Pradesh
const DEFAULT_LOCATION = { name: 'Ongole', region: 'Andhra Pradesh', latitude: 15.5057, longitude: 80.0499 }

function loadLocation() {
  try {
    const saved = JSON.parse(localStorage.getItem('cropwise-location'))
    if (saved && Number.isFinite(saved.latitude) && Number.isFinite(saved.longitude)) return saved
  } catch { /* ignore */ }
  return DEFAULT_LOCATION
}

export function WeatherProvider({ children }) {
  const [location, setLocationState] = useState(loadLocation)
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const setLocation = useCallback((loc) => {
    setLocationState(loc)
    try { localStorage.setItem('cropwise-location', JSON.stringify(loc)) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    api.getWeather(location.latitude, location.longitude, { signal: controller.signal })
      .then((data) => { setWeather(data); setLoading(false) })
      .catch((e) => {
        if (e.name === 'AbortError') return
        setError(e)
        setWeather(null)
        setLoading(false)
      })
    return () => controller.abort()
  }, [location, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  const value = useMemo(
    () => ({ location, setLocation, weather, loading, error, reload }),
    [location, setLocation, weather, loading, error, reload],
  )
  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWeather() {
  const ctx = useContext(WeatherContext)
  if (!ctx) throw new Error('useWeather must be used inside WeatherProvider')
  return ctx
}
