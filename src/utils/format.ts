import type { AircraftRole, AircraftStatus } from '../types/aircraft'

export const roleLabels: Record<AircraftRole, string> = {
  pioneer: '先驱机',
  fighter: '战斗机',
  interceptor: '截击机',
  bomber: '轰炸机',
  attack: '攻击机',
  transport: '运输机',
  airliner: '客机',
  recon: '侦察机',
  stealth: '隐身战机',
}

export const statusLabels: Record<AircraftStatus, string> = {
  service: '服役',
  retired: '已退役',
  prototype: '原型机',
  canceled: '未量产',
}

export const tierLabels: Record<string, string> = {
  A: '代表性机型',
  B: '特色型号',
  C: '试验型号',
}

export function decadeOf(year: number): number {
  return Math.floor(year / 10) * 10
}

export function formatInt(n?: number): string {
  return n === undefined ? '—' : n.toLocaleString('zh-CN')
}

export function formatSpeed(kmh: number): string {
  return `${kmh.toLocaleString('zh-CN')} km/h`
}

/** 马赫数，粗略按高空声速 1062 km/h 折算 */
export function machOf(kmh: number): string {
  if (kmh < 700) return '—'
  return `M ${(kmh / 1062).toFixed(2)}`
}
