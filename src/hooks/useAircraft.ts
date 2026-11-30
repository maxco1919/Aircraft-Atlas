import { useMemo, useState } from 'react'
import { aircraft } from '../data'
import { defaultFilters, filterAircraft, type FilterState } from '../utils/filters'

export function useAircraft() {
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const filtered = useMemo(() => filterAircraft(aircraft, filters), [filters])

  return {
    all: aircraft,
    filtered,
    filters,
    setFilters,
    resetFilters: () => setFilters(defaultFilters),
  }
}
