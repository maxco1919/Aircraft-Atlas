import { aircraft, availableCountries, countryInfo } from '../data'
import type { FilterState } from '../utils/filters'
import { decadeOf, roleLabels, statusLabels } from '../utils/format'

interface FilterBarProps {
  filters: FilterState
  onChange: (patch: Partial<FilterState>) => void
  onReset: () => void
  resultCount: number
}

const decades = Array.from(new Set(aircraft.map((a) => decadeOf(a.year)))).sort((a, b) => a - b)

export function FilterBar({ filters, onChange, onReset, resultCount }: FilterBarProps) {
  return (
    <div className="filter-bar">
      <div className="filter-field">
        <label htmlFor="filter-country">国家</label>
        <select
          id="filter-country"
          value={filters.country}
          onChange={(e) => onChange({ country: e.target.value })}
        >
          <option value="">全部国家</option>
          {availableCountries.map((code) => (
            <option key={code} value={code}>
              {countryInfo(code).flag} {countryInfo(code).zh}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-role">类型</label>
        <select
          id="filter-role"
          value={filters.role}
          onChange={(e) => onChange({ role: e.target.value })}
        >
          <option value="">全部类型</option>
          {Object.entries(roleLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-status">状态</label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value })}
        >
          <option value="">全部状态</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-decade">年代</label>
        <select
          id="filter-decade"
          value={filters.decade}
          onChange={(e) => onChange({ decade: e.target.value })}
        >
          <option value="">全部年代</option>
          {decades.map((d) => (
            <option key={d} value={String(d)}>{d}s</option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-sort">排序</label>
        <select
          id="filter-sort"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value })}
        >
          <option value="year-asc">年份从早到晚</option>
          <option value="year-desc">年份从晚到早</option>
          <option value="speed-desc">速度优先</option>
          <option value="agility-desc">机动优先</option>
          <option value="firepower-desc">火力优先</option>
          <option value="range-desc">航程优先</option>
          <option value="name-asc">名称</option>
        </select>
      </div>

      <button className="clear-btn" onClick={onReset}>重置</button>
      <span className="filter-summary">共 {resultCount} 架飞机</span>
    </div>
  )
}
