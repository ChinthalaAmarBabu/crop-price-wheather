import { useCallback, useEffect, useState } from 'react'
import './CropPrices.css'
import PriceTrend from './PriceTrend'
import { api } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { useDebounce } from '../hooks/useDebounce'
import { cropIcon } from '../utils/cropIcons'

const QUICK_CROPS = ['Chilli', 'Cotton', 'Tomato', 'Bengal Gram', 'Kabuli Chickpea', 'Maize', 'Tobacco']
const PAGE_SIZE = 9
const DEFAULT_FILTERS = { search: '', state: 'Andhra Pradesh', district: '', market: '' }

const rupees = (n) => (n === null || n === undefined ? '—' : `₹${Number(n).toLocaleString('en-IN')}`)

function CropPrices() {
  const { t, formatDate } = useLanguage()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [options, setOptions] = useState({ states: [], districts: [], markets: [], coverage: null })
  const [result, setResult] = useState({ items: [], total: 0, totalPages: 1 })
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [retryKey, setRetryKey] = useState(0)
  const [selected, setSelected] = useState(null)

  const search = useDebounce(filters.search, 400)

  // dropdown options (states, districts, markets) depend on the chosen state / district
  useEffect(() => {
    const c = new AbortController()
    api.getFilters({ state: filters.state, district: filters.district }, { signal: c.signal })
      .then(setOptions)
      .catch(() => {})
    return () => c.abort()
  }, [filters.state, filters.district, retryKey])

  // the price cards
  useEffect(() => {
    const c = new AbortController()
    setStatus('loading')
    api.getCropPrices(
      { crop: search, state: filters.state, district: filters.district, market: filters.market, page, limit: PAGE_SIZE },
      { signal: c.signal },
    )
      .then((data) => {
        setResult(data)
        setStatus('ready')
        // chart follows the first card until the user picks another one
        setSelected((cur) => cur ?? data.items[0] ?? null)
      })
      .catch((e) => { if (e.name !== 'AbortError') setStatus('error') })
    return () => c.abort()
  }, [search, filters.state, filters.district, filters.market, page, retryKey])

  const update = useCallback((patch) => {
    setPage(1)
    setFilters((f) => ({ ...f, ...patch }))
  }, [])

  const pick = (item) => {
    setSelected(item)
    document.getElementById('trend')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const noDataAtAll = options.coverage && options.coverage.records === 0

  return (
    <section className="crop-prices" id="prices">
      <div className="section-heading">
        <span className="section-label">{t('prices.label')}</span>
        <h2>{t('prices.title')}</h2>
        <p>{t('prices.desc')}</p>
        {options.coverage && options.coverage.records > 0 && (
          <p className="coverage-note">
            {t('prices.coverage', { from: formatDate(options.coverage.firstDate, { day: 'numeric', month: 'short', year: 'numeric' }), to: formatDate(options.coverage.lastDate, { day: 'numeric', month: 'short', year: 'numeric' }) })}
          </p>
        )}
      </div>

      <div className="filter-bar">
        <input
          className="filter-input filter-search"
          type="search"
          value={filters.search}
          placeholder={t('filters.search')}
          aria-label={t('filters.search')}
          onChange={(e) => update({ search: e.target.value })}
        />
        <select className="filter-input" value={filters.state} aria-label={t('filters.state')}
          onChange={(e) => update({ state: e.target.value, district: '', market: '' })}>
          <option value="">{t('filters.allStates')}</option>
          {options.states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="filter-input" value={filters.district} aria-label={t('filters.district')}
          onChange={(e) => update({ district: e.target.value, market: '' })}>
          <option value="">{t('filters.allDistricts')}</option>
          {options.districts.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select className="filter-input" value={filters.market} aria-label={t('filters.market')}
          onChange={(e) => update({ market: e.target.value })}>
          <option value="">{t('filters.allMarkets')}</option>
          {options.markets.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <button className="small-btn" onClick={() => update({ ...DEFAULT_FILTERS, state: '' })}>
          {t('filters.clear')}
        </button>
      </div>

      <div className="quick-crops">
        <span>{t('filters.quick')}:</span>
        {QUICK_CROPS.map((c) => (
          <button key={c} className={`chip ${filters.search === c ? 'on' : ''}`} onClick={() => update({ search: c })}>
            {cropIcon(c)} {c}
          </button>
        ))}
      </div>

      {status === 'loading' && (
        <div className="status-box"><div className="spinner" />{t('prices.loading')}</div>
      )}
      {status === 'error' && (
        <div className="status-box error">
          {t('prices.error')}
          <div><button className="small-btn" onClick={() => setRetryKey((k) => k + 1)}>{t('common.retry')}</button></div>
        </div>
      )}
      {status === 'ready' && result.items.length === 0 && (
        <div className="status-box">{noDataAtAll ? t('prices.emptyDb') : t('prices.empty')}</div>
      )}

      {status === 'ready' && result.items.length > 0 && (
        <>
          <div className="crop-grid">
            {result.items.map((item) => {
              const isSel = selected && selected.id === item.id
              return (
                <button type="button" key={item.id} className={`crop-card ${isSel ? 'selected' : ''}`} onClick={() => pick(item)}>
                  <div className="crop-icon">{cropIcon(item.crop_name)}</div>
                  <div className="crop-info">
                    <h3>{item.crop_name}{item.variety && item.variety !== 'Other' ? ` (${item.variety})` : ''}</h3>
                    <span>{item.market_name}{item.district ? `, ${item.district}` : ''}</span>
                    <div className="crop-range">
                      <span>{t('card.min')} {rupees(item.min_price)}</span>
                      <span>{t('card.max')} {rupees(item.max_price)}</span>
                    </div>
                    <div className="crop-date">{t('card.arrival')}: {formatDate(item.price_date, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div className="crop-price">
                    <small>{t('card.modal')}</small>
                    <strong>{rupees(item.modal_price)}</strong>
                    <span className="price-unit">{isSel ? t('card.selected') : t('card.trend')}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="pagination">
            <button className="small-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← {t('common.prev')}</button>
            <span>{t('common.page', { p: page, n: result.totalPages })} · {t('prices.count', { n: result.total })}</span>
            <button className="small-btn" disabled={page >= result.totalPages} onClick={() => setPage((p) => p + 1)}>{t('common.next')} →</button>
          </div>
        </>
      )}

      <PriceTrend selected={selected} />
    </section>
  )
}

export default CropPrices
