import type { Aircraft } from '../types/aircraft'
import { countryInfo } from '../data'
import { formatSpeed, roleLabels, statusLabels } from '../utils/format'
import { scoreAircraft } from '../utils/scoring'
import { StatBar } from './StatBar'

interface AircraftCardProps {
  aircraft: Aircraft
  selected: boolean
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function AircraftCard({ aircraft: a, selected, onDetail, onToggle }: AircraftCardProps) {
  const s = scoreAircraft(a)
  const country = countryInfo(a.country)

  return (
    <article className="plane-card" onClick={() => onDetail(a.id)}>
      <div className="plane-card__media">
        <img
          src={a.image.path}
          alt={a.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = './images/placeholder.svg'
          }}
        />
      </div>
      <div className="plane-card__body">
        <h3 className="plane-card__title">{a.name}</h3>
        <div className="plane-card__meta">
          <span>{country.flag} {country.zh}</span>
          <span>{a.year}</span>
          <span>{roleLabels[a.role]}</span>
          <span className={`badge badge--tier-${a.tier.toLowerCase()}`}>{a.tier} 级</span>
          <span className="badge">{statusLabels[a.status]}</span>
        </div>
        <p className="plane-card__features">{a.features.slice(0, 2).join(' · ')}</p>
        <StatBar label="速度" score={s.speed} raw={formatSpeed(a.performance.maxSpeedKmh)} />
        <StatBar label="机动" score={s.agility} raw={`推重比 ${a.performance.thrustToWeight?.toFixed(2) ?? '—'}`} />
        <StatBar
          label="火力"
          score={s.firepower}
          raw={a.armament.payloadKg ? `挂载 ${a.armament.payloadKg} kg` : a.armament.guns ?? '无武装'}
        />
        <div className="plane-card__actions">
          <button
            className={`btn btn--sm ${selected ? 'btn--ghost' : ''}`}
            aria-label={selected ? '移出对比' : '加入对比'}
            onClick={(e) => {
              e.stopPropagation()
              onToggle(a.id)
            }}
          >
            {selected ? '✓ 已加入对比' : '+ 加入对比'}
          </button>
        </div>
      </div>
    </article>
  )
}
