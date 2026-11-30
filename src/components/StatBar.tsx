interface StatBarProps {
  label: string
  score: number
  raw: string
}

export function StatBar({ label, score, raw }: StatBarProps) {
  return (
    <div className="stat-bar">
      <span>{label}</span>
      <div className="stat-bar__track">
        <div className="stat-bar__fill" style={{ width: `${score}%` }} />
      </div>
      <span className="stat-bar__value">{score} · {raw}</span>
    </div>
  )
}
