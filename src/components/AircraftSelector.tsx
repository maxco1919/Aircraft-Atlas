import { useMemo, useState } from 'react'
import { aircraft, countryInfo } from '../data'
import type { Side } from '../utils/airbattle'
import { roleLabels } from '../utils/format'
import { scoreAircraft } from '../utils/scoring'

interface AircraftSelectorProps {
  side: Side
  selectedIds: string[]
  max: number
  onToggle: (id: string) => void
  onRandom: () => void
  onClear: () => void
}

export function AircraftSelector({ side, selectedIds, max, onToggle, onRandom, onClear }: AircraftSelectorProps) {
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return aircraft
    return aircraft.filter((a) =>
      [a.name, a.nativeName ?? '', a.country, ...a.features].join(' ').toLowerCase().includes(q),
    )
  }, [query])

  const full = selectedIds.length >= max

  return (
    <section className={`plane-selector plane-selector--${side}`}>
      <div className="plane-selector__head">
        <div>
          <h3>{side === 'red' ? '🔴 红军' : '🔵 蓝军'}</h3>
          <span className="plane-selector__count">已选 {selectedIds.length} / {max}</span>
        </div>
        <div className="plane-selector__actions">
          <button className="btn btn--sm btn--ghost" onClick={onRandom}>随机</button>
          <button className="btn btn--sm btn--ghost" onClick={onClear}>清空</button>
        </div>
      </div>

      <input
        className="search-input plane-selector__search"
        type="search"
        placeholder="搜索机型…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={`搜索${side === 'red' ? '红军' : '蓝军'}机型`}
      />

      <div className="plane-selector__list">
        {list.map((a) => {
          const selected = selectedIds.includes(a.id)
          const s = scoreAircraft(a)
          const country = countryInfo(a.country)
          return (
            <button
              type="button"
              key={a.id}
              className={`plane-option ${selected ? 'plane-option--selected' : ''}`}
              onClick={() => onToggle(a.id)}
              disabled={!selected && full}
              aria-pressed={selected}
            >
              <img src={a.image.path} alt="" loading="lazy" />
              <span className="plane-option__info">
                <strong>{a.name}</strong>
                <small>{country.flag} {a.year} · {roleLabels[a.role]}</small>
                <span className="plane-option__scores">
                  速 {s.speed} · 机 {s.agility} · 火 {s.firepower}
                </span>
              </span>
              <span className="plane-option__check">{selected ? '✓' : '+'}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
