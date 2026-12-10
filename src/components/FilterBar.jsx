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
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
      {['all', 'income', 'expense'].map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onFilterTypeChange(type)}
          style={{
            padding: '0.25rem 0.6rem',
            cursor: 'pointer',
            fontWeight: filterType === type ? 'bold' : 'normal'
          }}
        >
          {type === 'all' ? 'All' : type === 'income' ? 'Income' : 'Expenses'}
        </button>
      ))}

      <select
        value={filterCategoryId}
        onChange={(e) => onFilterCategoryChange(e.target.value)}
        aria-label="Filter by category"
        style={{ padding: '0.25rem 0.5rem' }}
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
          style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}
        >
          Reset
        </button>
      )}
    </div>
  )
}

export default FilterBar