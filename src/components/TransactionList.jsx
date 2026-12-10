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
    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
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
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-charcoal)',
              border: '2px solid var(--gold-muted)',
              borderLeft: `6px solid ${isIncome ? 'var(--gold-bright)' : 'var(--ruby-bright)'}`,
              borderRadius: '8px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.45)'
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
                  style={{ flex: '1 1 90px', fontVariantNumeric: 'tabular-nums' }}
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
                  <strong style={{ color: 'var(--text-ivory)' }}>{tx.description}</strong>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {tx.categories?.name || 'Uncategorized'} • {tx.date}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <strong
                    style={{
                      color: isIncome ? 'var(--gold-bright)' : 'var(--ruby-bright)',
                      fontVariantNumeric: 'tabular-nums'
                    }}
                  >
                    {isIncome ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                  </strong>
                  <button
                    type="button"
                    onClick={() => onStartEditing(tx)}
                    style={{ padding: '0.3rem 0.6rem' }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    aria-label={`Delete transaction: ${tx.description}`}
                    style={{
                      padding: '0.3rem 0.6rem',
                      borderColor: 'var(--ruby-bright)',
                      color: 'var(--ruby-bright)'
                    }}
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