import { useEffect, useState } from 'react'
import { aircraft, getAircraftById } from '../data'
import type { Aircraft } from '../types/aircraft'
import {
  simulateBattle,
  ZONES,
  type BattleResult,
  type Side,
  type ZoneId,
} from '../utils/airbattle'
import { AircraftSelector } from './AircraftSelector'
import { BattleResult as BattleResultPanel } from './BattleResult'
import { BattleScene } from './BattleScene'

type Phase = 'setup' | 'battle' | 'result'

const resolve = (ids: string[]): Aircraft[] =>
  ids.map(getAircraftById).filter((a): a is Aircraft => Boolean(a))

export function BattleView() {
  const [count, setCount] = useState(3)
  const [redIds, setRedIds] = useState<string[]>([])
  const [blueIds, setBlueIds] = useState<string[]>([])
  const [zoneId, setZoneId] = useState<ZoneId>('clear')
  const [phase, setPhase] = useState<Phase>('setup')
  const [result, setResult] = useState<BattleResult | null>(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (phase !== 'battle' || !playing || !result) return
    if (step >= result.events.length) {
      const timer = window.setTimeout(() => {
        setPlaying(false)
        setPhase('result')
      }, 900)
      return () => window.clearTimeout(timer)
    }
    const current = result.events[step]
    const delay = current?.type === 'fire' ? 260 : 560
    const timer = window.setTimeout(() => setStep((s) => s + 1), delay)
    return () => window.clearTimeout(timer)
  }, [phase, playing, step, result])

  const toggle = (side: Side, id: string) => {
    const setter = side === 'red' ? setRedIds : setBlueIds
    setter((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < count ? [...prev, id] : prev,
    )
  }

  const randomize = (side: Side) => {
    const pool = [...aircraft].sort(() => Math.random() - 0.5).slice(0, count).map((a) => a.id)
    ;(side === 'red' ? setRedIds : setBlueIds)(pool)
  }

  const clear = (side: Side) => (side === 'red' ? setRedIds : setBlueIds)([])

  const ready = redIds.length === count && blueIds.length === count

  const start = () => {
    if (!ready) return
    const battle = simulateBattle(resolve(redIds), resolve(blueIds), zoneId)
    setResult(battle)
    setStep(0)
    setPlaying(true)
    setPhase('battle')
  }

  const replay = () => {
    setStep(0)
    setPlaying(true)
    setPhase('battle')
  }

  const reset = () => {
    setPhase('setup')
    setResult(null)
    setStep(0)
    setPlaying(false)
  }

  if (phase !== 'setup' && result) {
    return (
      <div className="battle-view">
        <BattleScene result={result} step={step} />
        {phase === 'battle' ? (
          <div className="battle-controls">
            <div className="battle-progress">
              <div className="battle-progress__fill" style={{ width: `${(step / result.events.length) * 100}%` }} />
            </div>
            <span className="battle-controls__text">{step} / {result.events.length}</span>
            <button
              className="btn btn--sm btn--ghost"
              onClick={() => { setPlaying(false); setStep(result.events.length); setPhase('result') }}
            >
              跳过动画
            </button>
          </div>
        ) : (
          <BattleResultPanel result={result} onReplay={replay} onReset={reset} />
        )}
      </div>
    )
  }

  return (
    <div className="battle-view">
      <section className="battle-setup">
        <h2>✈️ 空战推演</h2>
        <p className="battle-setup__intro">双方各选相同数量的飞机，挑一片空域，看看谁能拿下制空权。</p>

        <div className="battle-setup__row">
          <div className="battle-setup__block">
            <span className="battle-setup__label">每方飞机数量</span>
            <div className="battle-count">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  className={`battle-count__btn ${count === n ? 'battle-count__btn--active' : ''}`}
                  onClick={() => {
                    setCount(n)
                    setRedIds((prev) => prev.slice(0, n))
                    setBlueIds((prev) => prev.slice(0, n))
                  }}
                >
                  {n}v{n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="battle-setup__block">
          <span className="battle-setup__label">选择空域</span>
          <div className="zone-grid">
            {ZONES.map((z) => (
              <button
                key={z.id}
                className={`zone-card ${zoneId === z.id ? 'zone-card--active' : ''}`}
                onClick={() => setZoneId(z.id)}
              >
                <span className="zone-card__emoji">{z.emoji}</span>
                <strong>{z.name}</strong>
                <small>{z.desc}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="battle-sides">
          <AircraftSelector
            side="red" selectedIds={redIds} max={count}
            onToggle={(id) => toggle('red', id)}
            onRandom={() => randomize('red')}
            onClear={() => clear('red')}
          />
          <AircraftSelector
            side="blue" selectedIds={blueIds} max={count}
            onToggle={(id) => toggle('blue', id)}
            onRandom={() => randomize('blue')}
            onClear={() => clear('blue')}
          />
        </div>

        <div className="battle-setup__footer">
          <span className="battle-setup__hint">
            {ready ? `准备就绪：${count}v${count} · ${ZONES.find((z) => z.id === zoneId)?.name}` : `红蓝双方都需选满 ${count} 架`}
          </span>
          <button className="btn battle-start" disabled={!ready} onClick={start}>开始空战 ✈️</button>
        </div>
      </section>
    </div>
  )
}
