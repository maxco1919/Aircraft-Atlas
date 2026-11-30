import type { ReactNode } from 'react'
import type { Aircraft } from '../types/aircraft'
import type { View } from '../types/view'
import { Header } from './Header'
import { CompareBar } from './CompareBar'

interface AppShellProps {
  view: View
  onView: (view: View) => void
  query: string
  onQuery: (query: string) => void
  selectedAircraft: Aircraft[]
  onRemove: (id: string) => void
  onClear: () => void
  onGoCompare: () => void
  warning?: string | null
  max: number
  children: ReactNode
}

export function AppShell({
  view,
  onView,
  query,
  onQuery,
  selectedAircraft,
  onRemove,
  onClear,
  onGoCompare,
  warning,
  max,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <Header view={view} onView={onView} query={query} onQuery={onQuery} />
      <main className="app-main">{children}</main>
      <CompareBar
        selectedAircraft={selectedAircraft}
        onRemove={onRemove}
        onClear={onClear}
        onGoCompare={onGoCompare}
        warning={warning}
        max={max}
      />
    </div>
  )
}
