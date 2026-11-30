import type { Aircraft, AircraftScores } from '../types/aircraft'

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v))

/**
 * 最大速度 50→3600 km/h 的对数映射。
 * 用 log(1 + v/50) 压缩低速段，避免 1900 年代的 50 km/h 拿到中段分数。
 */
export function speedScore(kmh: number): number {
  return Math.round(clamp((Math.log(1 + kmh / 50) / Math.log(1 + 3600 / 50)) * 100))
}

/** 转场航程 100→16000 km 对数映射 */
export function rangeScore(km: number): number {
  return Math.round(clamp((Math.log(1 + km / 100) / Math.log(1 + 16000 / 100)) * 100))
}

/** 推重比 0.02→1.15 线性映射到 0→100 */
export function agilityScore(thrustToWeight?: number): number {
  if (!thrustToWeight) return 0
  return Math.round(clamp(((thrustToWeight - 0.02) / (1.15 - 0.02)) * 100))
}

/**
 * 火力/挂载：武器载荷 55% + 机炮口径 30% + 挂点数 15%。
 * 只有作战机型（战斗机/轰炸机/攻击机/隐身机）的载荷计入火力；
 * 运输机、客机、侦察机的载重属于运输能力，不折算成火力。
 */
export function firepowerScore(a: Aircraft): number {
  const armed = a.role !== 'transport' && a.role !== 'airliner' && a.role !== 'recon'
  const payload = armed && a.armament.payloadKg
    ? (Math.log(a.armament.payloadKg + 1) / Math.log(35001)) * 100
    : 0
  const gun = a.armament.gunCaliberMm ? (Math.log(a.armament.gunCaliberMm + 1) / Math.log(31)) * 100 : 0
  const hp = armed ? Math.min(((a.armament.hardpoints ?? 0) / 14) * 100, 100) : 0
  return Math.round(clamp(0.55 * payload + 0.3 * gun + 0.15 * hp))
}

export function scoreAircraft(a: Aircraft): AircraftScores {
  return {
    speed: speedScore(a.performance.maxSpeedKmh),
    agility: agilityScore(a.performance.thrustToWeight),
    firepower: firepowerScore(a),
    range: rangeScore(a.performance.rangeKm),
  }
}
