import type { Aircraft } from '../types/aircraft'

interface CompareBarProps {
  selectedAircraft: Aircraft[]
  onRemove: (id: string) => void
  onClear: () => void
  onGoCompare: () => void
  warning?: string | null
  max: number
}

export function CompareBar({ selectedAircraft, onRemove, onClear, onGoCompare, warning, max }: CompareBarProps) {
  return (
    <div className="compare-bar">
      <div className="compare-bar__inner">
        <span className="compare-bar__label">对比栏 ({selectedAircraft.length}/{max})</span>
        {selectedAircraft.length === 0 && (
          <span className="compare-bar__label">在飞机卡片上点击「加入对比」</span>
        )}
        {selectedAircraft.map((a) => (
          <span className="compare-chip" key={a.id}>
            {a.name}
            <button aria-label={`移除 ${a.name}`} onClick={() => onRemove(a.id)}>×</button>
          </span>
        ))}
        {warning && <span className="compare-bar__hint">{warning}</span>}
        {selectedAircraft.length > 0 && (
          <button className="btn btn--danger btn--sm" onClick={onClear}>清空</button>
        )}
        {selectedAircraft.length >= 2 && (
          <button className="btn btn--sm" onClick={onGoCompare}>查看对比 →</button>
        )}
      </div>
    </div>
  )
}
