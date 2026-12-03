// WMO weather codes used by Open-Meteo -> emoji icon + translation key.
export function describeWeather(code, isDay = true) {
  if (code === 0) return { icon: isDay ? '☀️' : '🌙', key: 'wx.clear' };
  if (code === 1) return { icon: isDay ? '🌤️' : '🌙', key: 'wx.mostlyClear' };
  if (code === 2) return { icon: '⛅', key: 'wx.partlyCloudy' };
  if (code === 3) return { icon: '☁️', key: 'wx.overcast' };
  if (code === 45 || code === 48) return { icon: '🌫️', key: 'wx.fog' };
  if (code >= 51 && code <= 57) return { icon: '🌦️', key: 'wx.drizzle' };
  if (code >= 61 && code <= 67) return { icon: '🌧️', key: 'wx.rain' };
  if (code >= 71 && code <= 77) return { icon: '🌨️', key: 'wx.snow' };
  if (code >= 80 && code <= 82) return { icon: '🌦️', key: 'wx.showers' };
  if (code === 85 || code === 86) return { icon: '🌨️', key: 'wx.snow' };
  if (code >= 95) return { icon: '⛈️', key: 'wx.thunder' };
  return { icon: '🌡️', key: 'wx.unknown' };
}
