import type { BattleResult } from '../utils/airbattle'

interface BattleResultProps {
  result: BattleResult
  onReplay: () => void
  onReset: () => void
}

export function BattleResult({ result, onReplay, onReset }: BattleResultProps) {
  const winner = result.winner
  const banner = winner === 'draw'
    ? '🤝 平局'
    : winner === 'red' ? '🔴 红军夺取制空权！' : '🔵 蓝军夺取制空权！'

  const diffs = [
    { label: '火力', red: result.avg.red.attack, blue: result.avg.blue.attack },
    { label: '规避', red: result.avg.red.evade, blue: result.avg.blue.evade },
    { label: '机动', red: result.avg.red.agility, blue: result.avg.blue.agility },
  ]
  const key = [...diffs].sort((a, b) => Math.abs(b.red - b.blue) - Math.abs(a.red - a.blue))[0]
  const leader = key.red >= key.blue ? '红军' : '蓝军'
  const gap = Math.abs(key.red - key.blue)

  const topDamage = [...result.units]
    .sort((a, b) => b.damageDealt - a.damageDealt)
    .slice(0, 3)

  return (
    <div className="battle-result">
      <div className={`battle-result__banner battle-result__banner--${winner}`}>{banner}</div>

      <p className="battle-result__summary">
        在<strong>{result.zone.emoji} {result.zone.name}</strong>空域：
        红军剩余 <strong>{result.survivors.red}</strong> 架、蓝军剩余 <strong>{result.survivors.blue}</strong> 架。
        {winner !== 'draw' && (
          <> <strong>{leader}</strong>在<strong>{key.label}</strong>上平均领先 {gap} 点，成为胜负关键。</>
        )}
      </p>

      <div className="battle-result__grid">
        <div className="battle-result__card">
          <h4>双方数据（空域修正后）</h4>
          <table className="battle-stats">
            <thead>
              <tr><th>指标</th><th>🔴 红军</th><th>🔵 蓝军</th></tr>
            </thead>
            <tbody>
              <tr><td>火力</td><td>{result.avg.red.attack}</td><td>{result.avg.blue.attack}</td></tr>
              <tr><td>规避</td><td>{result.avg.red.evade}</td><td>{result.avg.blue.evade}</td></tr>
              <tr><td>机动</td><td>{result.avg.red.agility}</td><td>{result.avg.blue.agility}</td></tr>
              <tr><td>剩余血量</td><td>{result.totalHp.red}</td><td>{result.totalHp.blue}</td></tr>
              <tr><td>存活飞机</td><td>{result.survivors.red}</td><td>{result.survivors.blue}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="battle-result__card">
          <h4>伤害排行</h4>
          <ol className="battle-damage-list">
            {topDamage.map((u) => (
              <li key={u.uid}>
                <span className={`side-dot side-dot--${u.side}`} />
                {u.plane.name}
                <strong>{u.damageDealt}</strong>
              </li>
            ))}
          </ol>
          <h4>空域影响</h4>
          <ul className="battle-tips">
            {result.zone.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </div>
      </div>

      <p className="footnote">
        结果由双方飞机的速度、机动、火力评分与空域修正共同决定，同一编队与空域会得到相同结果，方便反复比较。
      </p>

      <div className="battle-result__actions">
        <button className="btn" onClick={onReplay}>▶ 再看一遍</button>
        <button className="btn btn--ghost" onClick={onReset}>重新选机</button>
      </div>
    </div>
  )
}
