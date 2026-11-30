import { describe, expect, it } from 'vitest'
import { aircraft } from '../data'
import { hpAtStep, simulateBattle, ZONES } from './airbattle'

const pick = (ids: string[]) => ids.map((id) => {
  const a = aircraft.find((x) => x.id === id)
  if (!a) throw new Error(`missing ${id}`)
  return a
})

describe('simulateBattle', () => {
  it('is deterministic for the same setup', () => {
    const red = pick(['f-22a-1997', 'f-15c-1974', 'su-27-1981'])
    const blue = pick(['mig-29-1980', 'f-16a-1976', 'rafale-1986'])
    const a = simulateBattle(red, blue, 'clear')
    const b = simulateBattle(red, blue, 'clear')
    expect(a.events.length).toBe(b.events.length)
    expect(a.winner).toBe(b.winner)
    expect(a.hp).toEqual(b.hp)
  })

  it('produces at least one event and a valid winner', () => {
    const result = simulateBattle(
      pick(['bf-109g-1942']),
      pick(['spitfire-mk9-1942']),
      'cloud',
    )
    expect(result.events.length).toBeGreaterThan(0)
    expect(['red', 'blue', 'draw']).toContain(result.winner)
  })

  it('lets a modern fighter beat a biplane', () => {
    const result = simulateBattle(
      pick(['f-22a-1997']),
      pick(['sopwith-camel-1917']),
      'clear',
    )
    expect(result.winner).toBe('red')
    expect(result.survivors.blue).toBe(0)
  })

  it('reconstructs hp step by step', () => {
    const result = simulateBattle(
      pick(['f-16a-1976', 'mig-21-1959']),
      pick(['mirage-2000-1984', 'f-4e-1967']),
      'storm',
    )
    const start = hpAtStep(result, 0)
    result.units.forEach((u) => expect(start[u.uid]).toBe(u.maxHp))
    const end = hpAtStep(result, result.events.length)
    expect(end).toEqual(result.hp)
  })

  it('exposes five selectable zones', () => {
    expect(ZONES).toHaveLength(5)
    expect(new Set(ZONES.map((z) => z.id)).size).toBe(5)
  })
})
