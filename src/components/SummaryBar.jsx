function SummaryBar({ balance, income, expense }) {
  return (
    <section
      style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        padding: '1rem',
        border: '1px solid #333',
        borderRadius: '8px'
      }}
    >
      <div style={{ flex: 1 }}>
        <small>Balance</small>
        <h2 style={{ margin: '0.25rem 0' }}>${balance.toFixed(2)}</h2>
      </div>
      <div style={{ flex: 1 }}>
        <small>Income</small>
        <h3 style={{ margin: '0.25rem 0', color: '#4ade80' }}>+${income.toFixed(2)}</h3>
      </div>
      <div style={{ flex: 1 }}>
        <small>Expenses</small>
        <h3 style={{ margin: '0.25rem 0', color: '#f87171' }}>-${expense.toFixed(2)}</h3>
      </div>
    </section>
  )
}

export default SummaryBar