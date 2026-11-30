import type { BattleEvent, BattleResult, BattleUnit, ZoneId } from '../utils/airbattle'
import { hpAtStep } from '../utils/airbattle'

interface BattleSceneProps {
  result: BattleResult
  step: number
}

const SKY: Record<ZoneId, [string, string]> = {
  clear: ['#dfeaf2', '#f6f2e6'],
  cloud: ['#c7d2da', '#e8eef1'],
  storm: ['#7f8c98', '#b8c2c9'],
  lowlevel: ['#d7e4ea', '#eef1ea'],
  sea: ['#cfe3ea', '#eaf2f3'],
}

const SEA_TOP = 330

function shortName(name: string): string {
  return name.length > 9 ? `${name.slice(0, 9)}…` : name
}

/** 远景：太阳、云、雨、山脊、海平线。 */
function backdrop(zone: ZoneId) {
  switch (zone) {
    case 'clear':
      return (
        <g>
          <circle cx="690" cy="70" r="30" fill="#f0c96a" opacity="0.9" />
          <circle cx="690" cy="70" r="44" fill="#f0c96a" opacity="0.18" />
          <g fill="#fff" opacity="0.75">
            <ellipse cx="180" cy="90" rx="46" ry="14" />
            <ellipse cx="215" cy="82" rx="30" ry="12" />
            <ellipse cx="520" cy="140" rx="38" ry="11" />
          </g>
        </g>
      )
    case 'cloud':
      return (
        <g fill="#fff" opacity="0.85">
          <g>
            <ellipse cx="140" cy="110" rx="70" ry="26" />
            <ellipse cx="185" cy="92" rx="44" ry="22" />
            <ellipse cx="95" cy="96" rx="38" ry="18" />
          </g>
          <g opacity="0.8">
            <ellipse cx="430" cy="170" rx="82" ry="24" />
            <ellipse cx="480" cy="152" rx="46" ry="20" />
            <ellipse cx="380" cy="158" rx="40" ry="17" />
          </g>
          <g opacity="0.7">
            <ellipse cx="690" cy="120" rx="64" ry="20" />
            <ellipse cx="730" cy="104" rx="38" ry="16" />
          </g>
        </g>
      )
    case 'storm':
      return (
        <g>
          <g fill="#6c7a86" opacity="0.55">
            <ellipse cx="160" cy="70" rx="110" ry="34" />
            <ellipse cx="420" cy="58" rx="130" ry="38" />
            <ellipse cx="680" cy="76" rx="105" ry="32" />
          </g>
          <g stroke="#fff" strokeWidth="1.6" opacity="0.35">
            {Array.from({ length: 26 }, (_, i) => {
              const x = 20 + i * 30
              return <line key={i} x1={x} y1={100 + (i % 5) * 18} x2={x - 12} y2={150 + (i % 5) * 18} />
            })}
          </g>
          <polyline points="250,40 268,72 252,72 276,108" fill="none" stroke="#ffe9a8" strokeWidth="3" opacity="0.8" />
        </g>
      )
    case 'lowlevel':
      return (
        <g opacity="0.75">
          <polygon points="0,330 120,190 240,330" fill="#9aa79c" />
          <polygon points="180,330 320,150 470,330" fill="#87948c" />
          <polygon points="420,330 560,200 700,330" fill="#9aa79c" />
          <polygon points="640,330 760,215 800,240 800,330" fill="#87948c" />
          <polygon points="300,180 320,150 342,180 330,172 316,184" fill="#f4f1e8" opacity="0.7" />
        </g>
      )
    case 'sea':
      return (
        <g>
          <rect x="0" y={SEA_TOP} width="800" height={420 - SEA_TOP} fill="#a8c9d4" opacity="0.85" />
          <g stroke="#fff" strokeWidth="2" opacity="0.45">
            {Array.from({ length: 12 }, (_, i) => {
              const y = SEA_TOP + 14 + (i % 4) * 18
              const x = (i * 74) % 700
              return <path key={i} d={`M${x} ${y} q 14 -6 28 0 t 28 0`} fill="none" />
            })}
          </g>
          <circle cx="670" cy="64" r="26" fill="#f3d98c" opacity="0.8" />
        </g>
      )
  }
}

function position(unit: BattleUnit, units: BattleUnit[], advance: number) {
  const sameSide = units.filter((u) => u.side === unit.side)
  const index = sameSide.findIndex((u) => u.uid === unit.uid)
  const count = sameSide.length
  const y = count === 1 ? 210 : 120 + (index * 190) / (count - 1)
  const x = unit.side === 'red' ? 150 + advance * 70 : 650 - advance * 70
  return { x, y }
}

function noseOf(unit: BattleUnit, units: BattleUnit[], advance: number) {
  const p = position(unit, units, advance)
  return { x: p.x + (unit.side === 'red' ? 42 : -42), y: p.y }
}

function isJet(unit: BattleUnit): boolean {
  return Boolean(unit.plane.powerplant.thrustKn) || unit.plane.year >= 1944
}

function PlaneSprite({
  unit,
  units,
  advance,
  hp,
  firing,
  hit,
}: {
  unit: BattleUnit
  units: BattleUnit[]
  advance: number
  hp: number
  firing: boolean
  hit: boolean
}) {
  const { x, y } = position(unit, units, advance)
  const color = unit.side === 'red' ? '#a4423a' : '#3b6390'
  const accent = unit.side === 'red' ? '#c96a5f' : '#5b86b0'
  const dead = hp <= 0
  const hpWidth = (62 * Math.max(0, hp)) / 100
  const hpColor = hp > 50 ? '#6f8258' : hp > 25 ? '#d9a441' : '#c0554a'
  const scale = unit.plane.role === 'bomber' || unit.plane.role === 'transport' || unit.plane.role === 'airliner' ? 1.15 : 1

  return (
    <g className={`plane-sprite ${dead ? 'plane-sprite--dead' : ''} ${firing ? 'plane-sprite--firing' : ''} ${hit ? 'plane-sprite--hit' : ''}`}>
      <g transform={`translate(${x},${y})`}>
        <g transform={unit.side === 'blue' ? 'scale(-1,1)' : undefined}>
          <g transform={`scale(${scale})`}>
            {isJet(unit) ? (
              <g className="plane-gun">
                <path d="M-30,-4 L-4,-7 L26,-5 L40,0 L26,5 L-4,7 L-30,4 Z" fill={color} />
                <polygon points="-8,-3 -26,-22 6,-22 16,-4" fill={color} />
                <polygon points="-8,3 -26,22 6,22 16,4" fill={color} />
                <polygon points="-28,-3 -34,-18 -20,-15 -16,-3" fill={accent} />
                <ellipse cx="2" cy="-4" rx="7" ry="3.4" fill="#e8eef1" opacity="0.85" />
                <path d="M-14,0 L-6,0" stroke="#2b2b26" strokeWidth="1" opacity="0.35" />
              </g>
            ) : (
              <g className="plane-gun">
                <ellipse cx="2" cy="0" rx="30" ry="6" fill={color} />
                <polygon points="-8,-2 -14,-24 2,-24 10,-3" fill={color} />
                <polygon points="-8,2 -14,24 2,24 10,3" fill={color} />
                <polygon points="-26,-2 -32,-15 -20,-13 -16,-2" fill={accent} />
                <ellipse cx="33" cy="0" rx="3" ry="12" fill="#6b705f" opacity="0.35" className="plane-prop" />
                <circle cx="33" cy="0" r="2.6" fill="#3a3d34" />
                <ellipse cx="4" cy="-3" rx="6" ry="3" fill="#e8eef1" opacity="0.8" />
              </g>
            )}
          </g>
        </g>
        <rect x="-31" y="30" width="62" height="5" rx="2.5" fill="#0003" />
        <rect x="-31" y="30" width={hpWidth} height="5" rx="2.5" fill={hpColor} />
        <text
          x="0" y="48" textAnchor="middle" fontSize="11" fontWeight="600"
          fill="#1c1f17" stroke="#fff" strokeWidth="2.5" paintOrder="stroke"
        >
          {shortName(unit.plane.name)}
        </text>
      </g>
    </g>
  )
}

function Effects({
  event,
  result,
  advance,
}: {
  event?: BattleEvent
  result: BattleResult
  advance: number
}) {
  if (!event) return null
  const attacker = result.units.find((u) => u.uid === event.attackerUid)
  const target = result.units.find((u) => u.uid === event.targetUid)
  if (!attacker || !target) return null

  const launch = noseOf(attacker, result.units, advance)
  const to = position(target, result.units, advance)
  const impactX = to.x
  const impactY = to.y
  const cx = (launch.x + impactX) / 2
  const cy = Math.min(launch.y, impactY) - 58
  const arc = `M ${launch.x} ${launch.y} Q ${cx} ${cy} ${impactX} ${impactY}`

  const isShot = event.type === 'fire'
  const isHit = event.type === 'hit' || event.type === 'destroy'
  const isMiss = event.type === 'miss'

  return (
    <g key={`${event.round}-${event.attackerUid}-${event.targetUid}-${event.type}`}>
      {isShot && (
        <>
          <path className="battle-trail" d={arc} pathLength="100" />
          <ellipse className="battle-shell" cx="0" cy="0" rx="6" ry="2.4" fill="#4a4a42" stroke="#2b2b26" strokeWidth="1">
            <animateMotion dur="0.55s" path={arc} rotate="auto" fill="freeze" />
          </ellipse>
          <g transform={`translate(${launch.x},${launch.y})`}>
            <g className="battle-muzzle">
              <circle r="5" fill="#ffe9a8" />
              <circle r="9" fill="#ffd36b" opacity="0.5" />
            </g>
          </g>
        </>
      )}

      {(isHit || isMiss) && (
        <g transform={`translate(${impactX},${impactY})`}>
          {isHit && (
            <g className="battle-impact">
              <circle className="battle-impact__core" r="10" />
              <circle className="battle-impact__ring battle-impact__ring--1" r="10" />
              <circle className="battle-impact__ring battle-impact__ring--2" r="10" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180
                return (
                  <line
                    key={deg}
                    className="battle-impact__spark"
                    x1={Math.cos(rad) * 8} y1={Math.sin(rad) * 8}
                    x2={Math.cos(rad) * 26} y2={Math.sin(rad) * 26}
                  />
                )
              })}
            </g>
          )}
          {isMiss && <circle className="battle-dust" r="8" />}
          {isHit && (
            <text className="battle-damage" x="0" y="-24" textAnchor="middle" fontSize="16" fontWeight="800" fill="#a4423a">
              -{event.damage}
            </text>
          )}
          {isMiss && (
            <text className="battle-miss" x="0" y="-20" textAnchor="middle" fontSize="13" fill="#5c6252">被摆脱</text>
          )}
          {event.type === 'destroy' && (
            <text className="battle-destroy" x="0" y="-42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#a4423a">击落</text>
          )}
        </g>
      )}
    </g>
  )
}

export function BattleScene({ result, step }: BattleSceneProps) {
  const hp = hpAtStep(result, step)
  const advance = Math.min(1, step / 6)
  const currentEvent = result.events[step - 1]
  const recent = result.events.slice(Math.max(0, step - 4), step)
  const firingUid = currentEvent?.type === 'fire' ? currentEvent.attackerUid : null
  const hitUid = currentEvent && (currentEvent.type === 'hit' || currentEvent.type === 'destroy')
    ? currentEvent.targetUid
    : null
  const [from, to] = SKY[result.zone.id]

  return (
    <div className="battle-scene">
      <svg viewBox="0 0 800 420" className="battle-scene__svg" role="img" aria-label="空战场景">
        <defs>
          <linearGradient id="battle-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <rect width="800" height="420" fill="url(#battle-sky)" />
        {backdrop(result.zone.id)}
        {result.zone.id === 'lowlevel' && (
          <rect x="0" y={SEA_TOP} width="800" height={420 - SEA_TOP} fill="#c3cbb8" opacity="0.65" />
        )}
        <line x1="0" y1="336" x2="800" y2="336" stroke="#8d907c" strokeWidth="1.5" opacity="0.25" />

        {result.units.map((unit) => (
          <PlaneSprite
            key={unit.uid}
            unit={unit}
            units={result.units}
            advance={advance}
            hp={hp[unit.uid]}
            firing={firingUid === unit.uid}
            hit={hitUid === unit.uid}
          />
        ))}
        <Effects event={currentEvent} result={result} advance={advance} />
      </svg>

      <div className="battle-log">
        <span className="battle-log__round">第 {currentEvent?.round ?? 0} 回合</span>
        {recent.length === 0 && <span>编队正在接近…</span>}
        {recent.map((e, i) => {
          const attacker = result.units.find((u) => u.uid === e.attackerUid)?.plane.name ?? ''
          const target = result.units.find((u) => u.uid === e.targetUid)?.plane.name ?? ''
          const text = e.type === 'hit'
            ? `${attacker} 命中 ${target}，造成 ${e.damage} 伤害`
            : e.type === 'destroy'
              ? `${target} 被击落！`
              : e.type === 'miss'
                ? `${attacker} 攻击 ${target}，被摆脱`
                : `${attacker} 向 ${target} 发射导弹`
          return <span key={`${e.round}-${i}-${e.type}`} className={e.type === 'destroy' ? 'battle-log__destroy' : ''}>{text}</span>
        })}
      </div>
    </div>
  )
}
