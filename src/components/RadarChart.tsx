export interface RadarAxis {
  label: string
  value: number
}

export interface RadarSeries {
  label: string
  color: string
  axes: RadarAxis[]
}

interface RadarChartProps {
  series: RadarSeries[]
  size?: number
}

export function RadarChart({ series, size = 260 }: RadarChartProps) {
  if (series.length === 0) return null

  const cx = size / 2
  const cy = size / 2
  const r = size * 0.36
  const n = series[0]?.axes.length ?? 3

  const point = (i: number, v: number): [number, number] => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2
    const rr = (v / 100) * r
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]
  }

  const ring = (v: number) =>
    Array.from({ length: n }, (_, i) => point(i, v).join(',')).join(' ')

  return (
    <svg className="radar" viewBox={`0 0 ${size} ${size}`} width="100%" role="img" aria-label="性能雷达图">
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="#8883" />
      ))}
      {series.map((s) => (
        <polygon
          key={s.label}
          points={s.axes.map((a, i) => point(i, a.value).join(',')).join(' ')}
          fill={`${s.color}55`}
          stroke={s.color}
          strokeWidth="2"
        />
      ))}
      {series[0]?.axes.map((a, i) => {
        const [x, y] = point(i, 122)
        return (
          <text key={a.label} x={x} y={y} textAnchor="middle" fontSize="12" fill="currentColor">
            {a.label}
          </text>
        )
      })}
    </svg>
  )
}
