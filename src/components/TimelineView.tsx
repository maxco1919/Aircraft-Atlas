import type { Aircraft } from '../types/aircraft'
import { decadeOf } from '../utils/format'
import { AircraftGrid } from './AircraftGrid'

interface TimelineViewProps {
  aircraft: Aircraft[]
  selectedIds: string[]
  onDetail: (id: string) => void
  onToggle: (id: string) => void
}

export function TimelineView({ aircraft, selectedIds, onDetail, onToggle }: TimelineViewProps) {
  const groups = new Map<number, Aircraft[]>()
  aircraft.forEach((a) => {
    const decade = decadeOf(a.year)
    const list = groups.get(decade) ?? []
    list.push(a)
    groups.set(decade, list)
  })

  const decades = Array.from(groups.keys()).sort((a, b) => a - b)

  if (decades.length === 0) {
    return <div className="empty-state">没有符合条件的飞机。</div>
  }

  return (
    <div>
      {decades.map((decade) => (
        <section className="timeline-group" key={decade}>
          <h2 className="timeline-group__title">{decade}s</h2>
          <AircraftGrid
            aircraft={groups.get(decade) ?? []}
            selectedIds={selectedIds}
            onDetail={onDetail}
            onToggle={onToggle}
          />
        </section>
      ))}
    </div>
  )
}
