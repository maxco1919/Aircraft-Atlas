import { useState } from 'react'
import { getAircraftById } from './data'
import { useCompare } from './hooks/useCompare'
import { useAircraft } from './hooks/useAircraft'
import type { FilterState } from './utils/filters'
import type { View } from './types/view'
import { AircraftDetail } from './components/AircraftDetail'
import { AircraftGrid } from './components/AircraftGrid'
import { AppShell } from './components/AppShell'
import { BattleView } from './components/BattleView'
import { CompareView } from './components/CompareView'
import { FilterBar } from './components/FilterBar'
import { TimelineView } from './components/TimelineView'

function initialView(): View {
  const value = new URLSearchParams(window.location.search).get('view')
  return value === 'battle' || value === 'timeline' || value === 'compare' ? value : 'catalog'
}

/** 支持 ?detail=<id> 直接打开某个机型详情，方便分享单页链接。 */
function initialDetail(): string | null {
  const id = new URLSearchParams(window.location.search).get('detail')
  return id && getAircraftById(id) ? id : null
}

export default function App() {
  const [view, setView] = useState<View>(initialView)
  const [detailId, setDetailId] = useState<string | null>(initialDetail)
  const { filtered, filters, setFilters, resetFilters } = useAircraft()
  const compare = useCompare(4)

  const detailAircraft = detailId ? getAircraftById(detailId) ?? null : null

  const changeFilters = (patch: Partial<FilterState>) =>
    setFilters((prev) => ({ ...prev, ...patch }))

  return (
    <>
      <AppShell
        view={view}
        onView={setView}
        query={filters.query}
        onQuery={(query) => changeFilters({ query })}
        selectedAircraft={compare.selectedAircraft}
        onRemove={compare.toggle}
        onClear={compare.clear}
        onGoCompare={() => setView('compare')}
        warning={compare.warning}
        max={compare.max}
      >
        {view === 'catalog' && (
          <>
            <FilterBar
              filters={filters}
              onChange={changeFilters}
              onReset={resetFilters}
              resultCount={filtered.length}
            />
            <AircraftGrid
              aircraft={filtered}
              selectedIds={compare.selected}
              onDetail={setDetailId}
              onToggle={compare.toggle}
            />
          </>
        )}
        {view === 'timeline' && (
          <TimelineView
            aircraft={filtered}
            selectedIds={compare.selected}
            onDetail={setDetailId}
            onToggle={compare.toggle}
          />
        )}
        {view === 'compare' && <CompareView aircraft={compare.selectedAircraft} />}
        {view === 'battle' && <BattleView />}
      </AppShell>

      {detailAircraft && (
        <AircraftDetail
          aircraft={detailAircraft}
          selected={compare.selected.includes(detailAircraft.id)}
          onClose={() => setDetailId(null)}
          onToggle={compare.toggle}
        />
      )}
    </>
  )
}
