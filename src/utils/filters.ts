import type { Aircraft } from '../types/aircraft'
import { scoreAircraft } from './scoring'

export interface FilterState {
  query: string
  country: string
  role: string
  status: string
  decade: string
  sort: string
}

export const defaultFilters: FilterState = {
  query: '',
  country: '',
  role: '',
  status: '',
  decade: '',
  sort: 'year-asc',
}

export function filterAircraft(list: Aircraft[], f: FilterState): Aircraft[] {
  const q = f.query.trim().toLowerCase()

  const result = list.filter((a) => {
    if (f.country && a.country !== f.country) return false
    if (f.role && a.role !== f.role) return false
    if (f.status && a.status !== f.status) return false
    if (f.decade && String(Math.floor(a.year / 10) * 10) !== f.decade) return false
    if (!q) return true
    const haystack = [
      a.name,
      a.nativeName ?? '',
      a.country,
      a.description ?? '',
      a.powerplant.name,
      ...a.features,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })

  const sorters: Record<string, (a: Aircraft, b: Aircraft) => number> = {
    'year-asc': (a, b) => a.year - b.year,
    'year-desc': (a, b) => b.year - a.year,
    'speed-desc': (a, b) => scoreAircraft(b).speed - scoreAircraft(a).speed,
    'agility-desc': (a, b) => scoreAircraft(b).agility - scoreAircraft(a).agility,
    'firepower-desc': (a, b) => scoreAircraft(b).firepower - scoreAircraft(a).firepower,
    'range-desc': (a, b) => scoreAircraft(b).range - scoreAircraft(a).range,
    'name-asc': (a, b) => a.name.localeCompare(b.name, 'zh-CN'),
  }

  return [...result].sort(sorters[f.sort] ?? sorters['year-asc'])
}
