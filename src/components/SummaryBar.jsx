function SummaryBar({ balance, income, expense }) {
  return (
    <section
      style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        padding: '1.1rem 1.25rem',
        backgroundColor: 'var(--surface-charcoal)',
        border: '2px solid var(--gold-primary)',
        borderRadius: '10px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
        fontVariantNumeric: 'tabular-nums'
      }}
    >
      <div style={{ flex: 1 }}>
        <small style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Balance
        </small>
        <h2 style={{ margin: '0.3rem 0 0', color: 'var(--text-ivory)' }}>
          ${balance.toFixed(2)}
        </h2>
      </div>
      <div style={{ flex: 1 }}>
        <small style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Income
        </small>
        <h3 style={{ margin: '0.3rem 0 0', color: 'var(--gold-bright)' }}>
          +${income.toFixed(2)}
        </h3>
      </div>
      <div style={{ flex: 1 }}>
        <small style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Expenses
        </small>
        <h3 style={{ margin: '0.3rem 0 0', color: 'var(--ruby-bright)' }}>
          -${expense.toFixed(2)}
        </h3>
      </div>
    </section>
  )
}

export default SummaryBar