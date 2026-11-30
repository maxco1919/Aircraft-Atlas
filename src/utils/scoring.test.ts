import { describe, expect, it } from 'vitest'
import { aircraft } from '../data'
import {
  agilityScore,
  firepowerScore,
  rangeScore,
  scoreAircraft,
  speedScore,
} from './scoring'

const find = (id: string) => {
  const a = aircraft.find((x) => x.id === id)
  if (!a) throw new Error(`missing ${id}`)
  return a
}

describe('speedScore', () => {
  it('keeps scores inside 0-100', () => {
    expect(speedScore(48)).toBeGreaterThanOrEqual(0)
    expect(speedScore(3530)).toBeLessThanOrEqual(100)
  })

  it('ranks a biplane far below a Blackbird', () => {
    expect(speedScore(48)).toBeLessThan(25)
    expect(speedScore(3530)).toBeGreaterThan(90)
  })

  it('is monotonic', () => {
    expect(speedScore(500)).toBeLessThan(speedScore(1000))
    expect(speedScore(1000)).toBeLessThan(speedScore(2000))
  })
})

describe('rangeScore', () => {
  it('maps short hops to the low end', () => {
    expect(rangeScore(100)).toBeLessThan(15)
    expect(rangeScore(800)).toBeLessThan(rangeScore(4000))
  })

  it('rewards intercontinental range', () => {
    expect(rangeScore(15000)).toBeGreaterThan(90)
  })
})

describe('agilityScore', () => {
  it('handles missing thrust-to-weight', () => {
    expect(agilityScore(undefined)).toBe(0)
  })

  it('gives a thrust-to-weight above 1 a high score', () => {
    expect(agilityScore(1.1)).toBeGreaterThan(90)
  })
})

describe('firepowerScore', () => {
  it('gives unarmed airliners zero', () => {
    expect(firepowerScore(find('a380-2005'))).toBe(0)
    expect(firepowerScore(find('concorde-1969'))).toBe(0)
  })

  it('does not count transport payload as firepower', () => {
    const an225 = firepowerScore(find('an-225-1988'))
    expect(an225).toBeLessThan(10)
  })

  it('ranks the A-10 above a WWII fighter', () => {
    expect(firepowerScore(find('a-10a-1977'))).toBeGreaterThan(
      firepowerScore(find('bf-109g-1942')),
    )
  })
})

describe('scoreAircraft', () => {
  it('returns four dimensions for every aircraft', () => {
    for (const a of aircraft) {
      const s = scoreAircraft(a)
      for (const value of [s.speed, s.agility, s.firepower, s.range]) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      }
    }
  })
})
