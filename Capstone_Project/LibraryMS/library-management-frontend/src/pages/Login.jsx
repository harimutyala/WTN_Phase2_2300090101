import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorMessage, homePathFor } from '../utils/format'

export default function Login() {
  const { user, login } = useAuth()
  const { state } = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={state?.from || homePathFor(user.role)} replace />

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell quote="A room without books is like a body without a soul." by="attributed to Cicero">
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="text-sm text-slate-500">Students, librarians and administrators use the same form.</p>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <Field label="Email" name="email" type="email" autoComplete="username" required value={form.email} onChange={set} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={set} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
      <p className="text-center text-sm">New student? <Link className="link" to="/register">Create an account</Link></p>
    </form>
    </AuthShell>
  )
}
