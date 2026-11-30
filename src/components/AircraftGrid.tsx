import type { Aircraft } from '../types/aircraft'
import { AircraftCard } from './AircraftCard'

interface AircraftGridProps {
  aircraft: Aircraft[]
  selectedIds: string[]
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function AircraftGrid({ aircraft, selectedIds, onDetail, onToggle }: AircraftGridProps) {
  if (aircraft.length === 0) {
    return <div className="empty-state">没有符合条件的飞机，试着调整筛选条件。</div>
  }

  return (
    <div className="plane-grid">
      {aircraft.map((a) => (
        <AircraftCard
          key={a.id}
          aircraft={a}
          selected={selectedIds.includes(a.id)}
          onDetail={onDetail}
          onToggle={onToggle}
        />
      ))}
    </div>
  )
}
