import raw from './aircraft.json'
import countriesRaw from './countries.json'
import type { Aircraft } from '../types/aircraft'

export const aircraft: Aircraft[] = raw as Aircraft[]

export const countries = countriesRaw as Record<string, { zh: string; flag: string }>

export const getAircraftById = (id: string) => aircraft.find((a) => a.id === id)

export const availableCountries = Array.from(new Set(aircraft.map((a) => a.country))).sort()

export function countryInfo(code: string): { zh: string; flag: string } {
  return countries[code] ?? { zh: code, flag: '🏳️' }
}
