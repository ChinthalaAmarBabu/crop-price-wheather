import { useEffect, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './PriceTrend.css'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

const RANGES = [30, 90, 180, 365]
const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

function TrendTooltip({ active, payload, t, formatDate }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="trend-tooltip">
      <strong>{formatDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
      <div>{t('trend.modal')}: {rupees(p.modal)}</div>
      {p.min != null && <div>{t('trend.min')}: {rupees(p.min)}</div>}
      {p.max != null && <div>{t('trend.max')}: {rupees(p.max)}</div>}
      {p.markets > 1 && <div>{t('trend.marketsCount')}: {p.markets}</div>}
    </div>
  )
}

function PriceTrend({ selected }) {
  const { t, formatDate } = useLanguage()
  const [days, setDays] = useState(90)
  const [scope, setScope] = useState('market') // 'market' | 'all'
  const [state, setState] = useState({ status: 'idle', points: [] })

  const crop = selected?.crop_name
  const market = scope === 'market' ? selected?.market_name : undefined
  const stateName = selected?.state

  useEffect(() => {
    if (!crop) return undefined
    const c = new AbortController()
    setState((s) => ({ ...s, status: 'loading' }))
    api.getHistory({ crop, exact: 1, market, state: stateName, days }, { signal: c.signal })
      .then((d) => setState({ status: 'ready', points: d.points }))
      .catch((e) => { if (e.name !== 'AbortError') setState({ status: 'error', points: [] }) })
    return () => c.abort()
  }, [crop, market, stateName, days])

  const { status, points } = state
  const last = points[points.length - 1]
  const fullDate = { day: 'numeric', month: 'short', year: 'numeric' }

  return (
    <section className="price-trend" id="trend">
      <div className="trend-header">
        <div>
          <span className="section-label">{t('trend.label')}</span>
          <h2>{crop ? t('trend.title', { crop }) : t('trend.label')}</h2>
          <p>{t('trend.desc')}</p>
        </div>
        {last && (
          <div className="trend-current-price">
            <span>{t('trend.latest')}</span>
            <strong>{rupees(last.modal)}</strong>
            <small>{t('trend.on', { date: formatDate(last.date, fullDate) })}</small>
          </div>
        )}
      </div>

      {crop && (
        <div className="trend-controls">
          <label>
            {t('trend.range')}
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {RANGES.map((d) => <option key={d} value={d}>{t(`trend.days${d}`)}</option>)}
            </select>
          </label>
          <label>
            {t('trend.scope')}
            <select value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="market">{t('trend.scopeMarket')}{selected.market_name ? ` — ${selected.market_name}` : ''}</option>
              <option value="all">{t('trend.scopeAll')}</option>
            </select>
          </label>
        </div>
      )}

      <div className="chart-container">
        {!crop && <div className="status-box">{t('trend.none')}</div>}
        {crop && status === 'loading' && <div className="status-box"><div className="spinner" />{t('trend.loading')}</div>}
        {crop && status === 'error' && <div className="status-box error">{t('trend.error')}</div>}
        {crop && status === 'ready' && points.length < 2 && (
          <div className="status-box">{t('trend.insufficient', { n: points.length })}</div>
        )}
        {crop && status === 'ready' && points.length >= 2 && (
          <>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={points} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(d) => formatDate(d)} minTickGap={24} />
                <YAxis domain={['auto', 'auto']} tickFormatter={(v) => `₹${v}`} width={70} />
                <Tooltip content={<TrendTooltip t={t} formatDate={formatDate} />} />
                <Line type="monotone" dataKey="modal" stroke="#287047" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
            <p className="trend-note">
              {t('trend.coverage', { n: points.length, from: formatDate(points[0].date, fullDate), to: formatDate(last.date, fullDate) })}
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export default PriceTrend
