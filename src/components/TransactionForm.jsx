function TransactionForm({
  description,
  amount,
  categoryId,
  categories,
  saving,
  loadingData,
  onDescriptionChange,
  onAmountChange,
  onCategoryChange,
  onSubmit
}) {
  return (
    <form
      onSubmit={onSubmit}
      style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}
    >
      <input
        type="text"
        placeholder="Description (e.g. Trader Joe's)"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        required
        style={{ flex: '2 1 180px' }}
      />
      <input
        type="number"
        step="0.01"
        min="0.01"
        placeholder="Amount"
        value={amount}
        onChange={(e) => onAmountChange(e.target.value)}
        required
        style={{ flex: '1 1 100px' }}
      />
      <select
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
        style={{ flex: '1 1 150px' }}
      >
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name} ({cat.type})
          </option>
        ))}
      </select>
      <button type="submit" disabled={saving || loadingData}>
        {saving ? 'Adding...' : 'Add'}
      </button>
    </form>
  )
}

export default TransactionForm