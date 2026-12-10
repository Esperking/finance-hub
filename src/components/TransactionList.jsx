function TransactionList({
  loadingData,
  transactions,
  filteredTransactions,
  categories,
  editingId,
  editDescription,
  editAmount,
  editCategoryId,
  updatingId,
  onStartEditing,
  onCancelEditing,
  onEditDescriptionChange,
  onEditAmountChange,
  onEditCategoryChange,
  onUpdateTransaction,
  onDeleteTransaction
}) {
  if (loadingData) {
    return <p>Loading your cloud data...</p>
  }

  if (transactions.length === 0) {
    return <p>No transactions yet. Add your first income or expense above!</p>
  }

  if (filteredTransactions.length === 0) {
    return <p>No transactions match the selected filters.</p>
  }

  return (
    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {filteredTransactions.map((tx) => {
        const isIncome = tx.categories?.type === 'income'
        const isEditing = editingId === tx.id

        return (
          <li
            key={tx.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              border: '1px solid #333',
              borderLeft: `4px solid ${isIncome ? '#4ade80' : '#f87171'}`,
              borderRadius: '6px'
            }}
          >
            {isEditing ? (
              <form
                onSubmit={(e) => onUpdateTransaction(e, tx.id)}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', width: '100%' }}
              >
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => onEditDescriptionChange(e.target.value)}
                  required
                  style={{ flex: '2 1 150px' }}
                />
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={editAmount}
                  onChange={(e) => onEditAmountChange(e.target.value)}
                  required
                  style={{ flex: '1 1 90px' }}
                />
                <select
                  value={editCategoryId}
                  onChange={(e) => onEditCategoryChange(e.target.value)}
                  style={{ flex: '1 1 140px' }}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.type})
                    </option>
                  ))}
                </select>
                <button type="submit" disabled={updatingId === tx.id}>
                  {updatingId === tx.id ? 'Saving...' : 'Save'}
                </button>
                <button type="button" onClick={onCancelEditing}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div>
                  <strong>{tx.description}</strong>
                  <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>
                    {tx.categories?.name || 'Uncategorized'} • {tx.date}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <strong style={{ color: isIncome ? '#4ade80' : '#f87171' }}>
                    {isIncome ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                  </strong>
                  <button
                    type="button"
                    onClick={() => onStartEditing(tx)}
                    style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    aria-label={`Delete transaction: ${tx.description}`}
                    style={{ padding: '0.25rem 0.5rem', cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default TransactionList