import { useEffect } from 'react'
import type { Aircraft } from '../types/aircraft'
import { countryInfo } from '../data'
import { formatInt, formatSpeed, machOf, roleLabels, statusLabels, tierLabels } from '../utils/format'
import { scoreAircraft } from '../utils/scoring'
import { RadarChart, type RadarSeries } from './RadarChart'
import { SourceLink } from './SourceLink'
import { StatBar } from './StatBar'

interface AircraftDetailProps {
  aircraft: Aircraft
  selected: boolean
  onClose: () => void
  onToggle: (id: string) => void
}

export function AircraftDetail({ aircraft: a, selected, onClose, onToggle }: AircraftDetailProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const s = scoreAircraft(a)
  const country = countryInfo(a.country)
  const radarSeries: RadarSeries[] = [
    {
      label: a.name,
      color: '#4b5d3a',
      axes: [
        { label: '速度', value: s.speed },
        { label: '机动', value: s.agility },
        { label: '火力', value: s.firepower },
        { label: '航程', value: s.range },
      ],
    },
  ]

  const thrust = a.powerplant.thrustKn ? `${a.powerplant.thrustKn} kN × ${a.powerplant.count}` : '—'
  const power = a.powerplant.powerHp
    ? `${a.powerplant.powerHp.toLocaleString('zh-CN')} hp × ${a.powerplant.count}`
    : '—'

  const rows: [string, string][] = [
    ['国家', `${country.flag} ${country.zh}`],
    ['首飞年份', a.endYear ? `${a.year}—${a.endYear}` : String(a.year)],
    ['类型', roleLabels[a.role]],
    ['状态', statusLabels[a.status]],
    ['收录等级', `${a.tier} · ${tierLabels[a.tier] ?? ''}`],
    ['产量', formatInt(a.built)],
    ['最大速度', `${formatSpeed(a.performance.maxSpeedKmh)}（${machOf(a.performance.maxSpeedKmh)}）`],
    ['巡航速度', a.performance.cruiseKmh ? formatSpeed(a.performance.cruiseKmh) : '—'],
    ['实用升限', `${formatInt(a.performance.ceilingM)} m`],
    ['爬升率', a.performance.climbMs ? `${a.performance.climbMs} m/s` : '—'],
    ['转场航程', `${formatInt(a.performance.rangeKm)} km`],
    ['推重比', a.performance.thrustToWeight?.toFixed(2) ?? '—'],
    ['发动机', `${a.powerplant.name} × ${a.powerplant.count}`],
    ['加力推力', thrust],
    ['活塞/涡桨功率', power],
    ['机炮', a.armament.guns || '无'],
    ['挂点', a.armament.hardpoints ? `${a.armament.hardpoints} 个` : '—'],
    ['武器载荷', a.armament.payloadKg ? `${formatInt(a.armament.payloadKg)} kg` : '—'],
    ['导弹', a.armament.missiles ?? '—'],
    ['空重', `${formatInt(a.weight.emptyKg)} kg`],
    ['最大起飞重量', `${formatInt(a.weight.maxTakeoffKg)} kg`],
    [
      '尺寸 翼展×机长×机高',
      `${a.dimensions.spanM} × ${a.dimensions.lengthM} × ${a.dimensions.heightM} m`,
    ],
    ['乘员', a.crew.roles?.length ? a.crew.roles.join(' / ') : `${a.crew.count} 人`],
  ]

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={a.name}>
        <div className="modal__head">
          <div>
            <h2>{a.name}</h2>
            {a.nativeName && <span className="plane-card__meta">{a.nativeName}</span>}
          </div>
          <div>
            <button
              className={`btn btn--sm ${selected ? 'btn--ghost' : ''}`}
              onClick={() => onToggle(a.id)}
            >
              {selected ? '✓ 已加入对比' : '+ 加入对比'}
            </button>{' '}
            <button className="modal__close" aria-label="关闭" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="modal__body">
          <div>
            <img
              className="modal__image"
              src={a.image.path}
              alt={a.image.caption ?? a.name}
              onError={(e) => {
                e.currentTarget.src = './images/placeholder.svg'
              }}
            />
            <p className="footnote">{a.image.caption}</p>
            <p className="source-link">
              图片来源：<SourceLink href={a.image.source}>{a.image.source}</SourceLink>
              <br />
              许可：{a.image.license}
              {a.image.author ? ` · 作者：${a.image.author}` : ''}
            </p>
            <RadarChart series={radarSeries} />
            <StatBar label="速度" score={s.speed} raw={formatSpeed(a.performance.maxSpeedKmh)} />
            <StatBar label="机动" score={s.agility} raw={`推重比 ${a.performance.thrustToWeight?.toFixed(2) ?? '—'}`} />
            <StatBar
              label="火力"
              score={s.firepower}
              raw={a.armament.payloadKg ? `${a.armament.payloadKg} kg` : a.armament.guns ?? '无武装'}
            />
            <StatBar label="航程" score={s.range} raw={`${formatInt(a.performance.rangeKm)} km`} />
            <p className="footnote">
              评分为相对定位：速度为对数映射，机动取推重比，火力综合机炮口径、武器载荷与挂点数；不含雷达、电子战与隐身因素。
            </p>
          </div>

          <div>
            {a.description && (
              <div className="modal__section">
                <h3>简介</h3>
                <p>{a.description}</p>
              </div>
            )}
            <div className="modal__section">
              <h3>特点</h3>
              <ul className="feature-list">
                {a.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
            <div className="modal__section">
              <h3>性能参数</h3>
              <table className="spec-table">
                <tbody>
                  {rows.map(([label, value]) => (
                    <tr key={label}>
                      <th>{label}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal__section">
              <h3>参考资料</h3>
              {a.references.map((r) => (
                <div key={r.url}>
                  <SourceLink href={r.url}>{r.label}</SourceLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
