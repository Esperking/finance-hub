function FilterBar({
  filterType,
  filterCategoryId,
  categories,
  onFilterTypeChange,
  onFilterCategoryChange,
  onResetFilters
}) {
  const hasActiveFilters = filterType !== 'all' || filterCategoryId !== 'all'

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
      {['all', 'income', 'expense'].map((type) => {
        const isActive = filterType === type
        return (
          <button
            key={type}
            type="button"
            onClick={() => onFilterTypeChange(type)}
            style={{
              padding: '0.35rem 0.7rem',
              backgroundColor: isActive ? 'var(--gold-primary)' : 'var(--surface-elevated)',
              color: isActive ? 'var(--bg-obsidian)' : 'var(--gold-bright)',
              border: '2px solid var(--gold-primary)'
            }}
          >
            {type === 'all' ? 'All' : type === 'income' ? 'Income' : 'Expenses'}
          </button>
        )
      })}

      <select
        value={filterCategoryId}
        onChange={(e) => onFilterCategoryChange(e.target.value)}
        aria-label="Filter by category"
        style={{ padding: '0.35rem 0.6rem' }}
      >
        <option value="all">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          style={{
            padding: '0.35rem 0.65rem',
            borderColor: 'var(--ruby-bright)',
            color: 'var(--ruby-bright)'
          }}
        >
          Reset
        </button>
      )}
    </div>
  )
}

export default FilterBar