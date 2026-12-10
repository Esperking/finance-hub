import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import './App.css'
import SummaryBar from './components/SummaryBar'
import TransactionForm from './components/TransactionForm'
import FilterBar from './components/FilterBar'
import TransactionList from './components/TransactionList'

function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleAuth(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setMessage(error.message)
    } else if (isSignUp) {
      setMessage('Sign up successful!')
    }
    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  // VIEW 1: Logged-Out Front Door
  if (!session) {
    return (
      <main style={{ maxWidth: '400px', margin: '4rem auto', padding: '1.5rem' }}>
        <h1>Finance Hub</h1>
        <p>{isSignUp ? 'Create your private account' : 'Sign in to your budget hub'}</p>

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Working...' : isSignUp ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        {message && <p style={{ marginTop: '1rem', color: '#f87171' }}>{message}</p>}

        <button
          type="button"
          onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}
          style={{ marginTop: '1rem', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
        >
          {isSignUp ? 'Already have an account? Log In' : 'Need an account? Sign Up'}
        </button>
      </main>
    )
  }

  // VIEW 2: Logged-In Dashboard
  return <Dashboard session={session} onLogout={handleLogout} />
}

function Dashboard({ session, onLogout }) {
  const [account, setAccount] = useState(null)
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [loadingData, setLoadingData] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    loadUserData()
  }, [session.user.id])

  async function loadUserData() {
    setLoadingData(true)
    setErrorMsg('')

    // 1. Check if user has an account; if not, create default "Checking"
    let { data: existingAccounts, error: accError } = await supabase
      .from('accounts')
      .select('*')
      .limit(1)

    if (accError) {
      setErrorMsg(accError.message)
      setLoadingData(false)
      return
    }

    let activeAccount = existingAccounts[0]

    if (!activeAccount) {
      const { data: newAccount, error: createAccError } = await supabase
        .from('accounts')
        .insert([{ user_id: session.user.id, name: 'Checking', type: 'checking' }])
        .select()
        .single()

      if (createAccError) {
        setErrorMsg(createAccError.message)
        setLoadingData(false)
        return
      }
      activeAccount = newAccount
    }

    setAccount(activeAccount)

    // 2. Fetch categories & transactions in parallel
    const [catRes, txRes] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase
        .from('transactions')
        .select('*, categories(name, type)')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
    ])

    if (catRes.error) setErrorMsg(catRes.error.message)
    if (txRes.error) setErrorMsg(txRes.error.message)

    if (catRes.data) {
      setCategories(catRes.data)
      if (catRes.data.length > 0 && !categoryId) {
        setCategoryId(catRes.data[0].id)
      }
    }

    if (txRes.data) {
      setTransactions(txRes.data)
    }

    setLoadingData(false)
  }

  async function handleAddTransaction(e) {
    e.preventDefault()
    if (!account || !description.trim() || !amount) return

    setSaving(true)
    setErrorMsg('')

    const { data, error } = await supabase
      .from('transactions')
      .insert([
        {
          user_id: session.user.id,
          account_id: account.id,
          category_id: categoryId || null,
          description: description.trim(),
          amount: parseFloat(amount)
        }
      ])
      .select('*, categories(name, type)')
      .single()

    if (error) {
      setErrorMsg(error.message)
    } else if (data) {
      // Prepend the new row straight into React state so the UI updates immediately
      setTransactions([data, ...transactions])
      setDescription('')
      setAmount('')
    }

    setSaving(false)
  }

  async function handleDeleteTransaction(txId) {
    setErrorMsg('')
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', txId)
      .eq('user_id', session.user.id)

    if (error) {
      setErrorMsg(error.message)
    } else {
      setTransactions((prev) => prev.filter((tx) => tx.id !== txId))
    }
  }

  const [editingId, setEditingId] = useState(null)
  const [editDescription, setEditDescription] = useState('')
  const [editAmount, setEditAmount] = useState('')
  const [editCategoryId, setEditCategoryId] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [filterCategoryId, setFilterCategoryId] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const filteredTransactions = transactions.filter((tx) => {
    const matchesType = filterType === 'all' || tx.categories?.type === filterType
    const matchesCategory = filterCategoryId === 'all' || String(tx.category_id) === String(filterCategoryId)
    return matchesType && matchesCategory
  })
      



  function startEditing(tx) {
    setErrorMsg('')
    setEditingId(tx.id)
    setEditDescription(tx.description)
    setEditAmount(String(tx.amount))
    setEditCategoryId(tx.category_id || '')
  }

  function cancelEditing() {
    setEditingId(null)
    setEditDescription('')
    setEditAmount('')
    setEditCategoryId('')
  }

  async function handleUpdateTransaction(e, txId) {
    e.preventDefault()
    if (!editDescription.trim() || !editAmount) return

    setUpdatingId(txId)
    setErrorMsg('')

    const { data, error } = await supabase
      .from('transactions')
      .update({
        description: editDescription.trim(),
        amount: parseFloat(editAmount),
        category_id: editCategoryId || null
      })
      .eq('id', txId)
      .eq('user_id', session.user.id)
      .select('*, categories(name, type)')
      .single()

    if (error) {
      setErrorMsg(error.message)
    } else if (data) {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === txId ? data : tx))
      )
      cancelEditing()
    }

    setUpdatingId(null)
  }


  // Calculate live totals from transactions
  const totals = transactions.reduce(
    (acc, tx) => {
      const val = Number(tx.amount)
      if (tx.categories?.type === 'income') {
        acc.income += val
      } else {
        acc.expense += val
      }
      return acc
    },
    { income: 0, expense: 0 }
  )
  const balance = totals.income - totals.expense

  return (
    <main style={{ maxWidth: '640px', margin: '2rem auto', padding: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Finance Hub</h1>
          <small>{session.user.email} • Account: <strong>{account?.name || '...'}</strong></small>
        </div>
        <button onClick={onLogout}>Log Out</button>
      </header>

      {errorMsg && <p style={{ color: '#f87171' }}>Error: {errorMsg}</p>}

      {/* SUMMARY BAR */}
      <SummaryBar balance={balance} income={totals.income} expense={totals.expense} />

      {/* ADD TRANSACTION FORM */}
      <TransactionForm
        description={description}
        amount={amount}
        categoryId={categoryId}
        categories={categories}
        saving={saving}
        loadingData={loadingData}
        onDescriptionChange={setDescription}
        onAmountChange={setAmount}
        onCategoryChange={setCategoryId}
        onSubmit={handleAddTransaction}
      />

      {/* TRANSACTION LIST */}

      <FilterBar
        filterType={filterType}
        filterCategoryId={filterCategoryId}
        categories={categories}
        onFilterTypeChange={setFilterType}
        onFilterCategoryChange={setFilterCategoryId}
        onResetFilters={() => {
          setFilterType('all')
          setFilterCategoryId('all')
        }}
      />
        
      <TransactionList
        loadingData={loadingData}
        transactions={transactions}
        filteredTransactions={filteredTransactions}
        categories={categories}
        editingId={editingId}
        editDescription={editDescription}
        editAmount={editAmount}
        editCategoryId={editCategoryId}
        updatingId={updatingId}
        onStartEditing={startEditing}
        onCancelEditing={cancelEditing}
        onEditDescriptionChange={setEditDescription}
        onEditAmountChange={setEditAmount}
        onEditCategoryChange={setEditCategoryId}
        onUpdateTransaction={handleUpdateTransaction}
        onDeleteTransaction={handleDeleteTransaction}
      />      
    </main>
  )
}   
export default App    