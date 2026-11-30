import type { Aircraft } from '../types/aircraft'
import { countryInfo } from '../data'
import { formatInt, roleLabels } from '../utils/format'
import { scoreAircraft } from '../utils/scoring'
import { RadarChart, type RadarSeries } from './RadarChart'

const COLORS = ['#e67e22', '#2980b9', '#27ae60', '#8e44ad']

interface CompareViewProps {
  aircraft: Aircraft[]
}

export function CompareView({ aircraft }: CompareViewProps) {
  if (aircraft.length < 2) {
    return (
      <div className="empty-state">
        请先在图鉴或时间线中选择至少 2 架飞机，再切换到此页进行对比。
      </div>
    )
  }

  const series: RadarSeries[] = aircraft.map((a, i) => {
    const s = scoreAircraft(a)
    return {
      label: a.name,
      color: COLORS[i % COLORS.length],
      axes: [
        { label: '速度', value: s.speed },
        { label: '机动', value: s.agility },
        { label: '火力', value: s.firepower },
        { label: '航程', value: s.range },
      ],
    }
  })

  const rows: [string, (a: Aircraft) => string][] = [
    ['国家', (a) => `${countryInfo(a.country).flag} ${countryInfo(a.country).zh}`],
    ['首飞年份', (a) => String(a.year)],
    ['类型', (a) => roleLabels[a.role]],
    ['最大速度', (a) => `${formatInt(a.performance.maxSpeedKmh)} km/h`],
    ['巡航速度', (a) => (a.performance.cruiseKmh ? `${formatInt(a.performance.cruiseKmh)} km/h` : '—')],
    ['实用升限', (a) => `${formatInt(a.performance.ceilingM)} m`],
    ['转场航程', (a) => `${formatInt(a.performance.rangeKm)} km`],
    ['推重比', (a) => a.performance.thrustToWeight?.toFixed(2) ?? '—'],
    ['发动机', (a) => `${a.powerplant.name} × ${a.powerplant.count}`],
    ['机炮', (a) => a.armament.guns || '无'],
    ['武器载荷', (a) => (a.armament.payloadKg ? `${formatInt(a.armament.payloadKg)} kg` : '—')],
    ['最大起飞重量', (a) => `${formatInt(a.weight.maxTakeoffKg)} kg`],
    ['乘员', (a) => `${a.crew.count} 人`],
    ['产量', (a) => formatInt(a.built)],
  ]

  return (
    <section className="compare-view">
      <div className="compare-view__radar">
        <div>
          <RadarChart series={series} size={320} />
          <div className="radar-legend">
            {series.map((s) => (
              <span className="radar-legend__item" key={s.label}>
                <span className="radar-legend__dot" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="table-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <th>指标</th>
              {aircraft.map((a, i) => (
                <th key={a.id} style={{ borderTop: `3px solid ${COLORS[i % COLORS.length]}` }}>
                  {a.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, get]) => (
              <tr key={label}>
                <td>{label}</td>
                {aircraft.map((a) => <td key={a.id}>{get(a)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">
        雷达图分数由速度、机动、火力、航程归一化得到，仅用于相对比较；原始参数见上表。
      </p>
    </section>
  )
}
