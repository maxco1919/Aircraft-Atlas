import { useMemo, useState } from 'react'
import { getAircraftById } from '../data'
import type { Aircraft } from '../types/aircraft'

export function useCompare(max = 4) {
  const [selected, setSelected] = useState<string[]>([])
  const [warning, setWarning] = useState<string | null>(null)

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= max) {
        setWarning(`最多只能对比 ${max} 架飞机`)
        return prev
      }
      setWarning(null)
      return [...prev, id]
    })
  }

  const clear = () => {
    setSelected([])
    setWarning(null)
  }

  const selectedAircraft = useMemo(
    () => selected.map(getAircraftById).filter((a): a is Aircraft => Boolean(a)),
    [selected],
  )

  return { selected, selectedAircraft, toggle, clear, warning, max }
}
