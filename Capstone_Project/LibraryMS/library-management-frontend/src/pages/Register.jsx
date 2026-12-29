import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthShell from '../components/AuthShell'
import { Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { errorMessage, homePathFor } from '../utils/format'
import { isEmail, isPhone, isStrongPassword, PASSWORD_HINT } from '../utils/validators'

const EMPTY = { fullName: '', email: '', studentCode: '', department: '', phone: '', password: '', confirm: '' }

export default function Register() {
  const { user, register } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homePathFor(user.role)} replace />

  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  })

  const validate = () => {
    const found = {}
    if (!form.fullName.trim()) found.fullName = 'Enter your name'
    if (!isEmail(form.email)) found.email = 'Enter a valid email'
    if (!form.studentCode.trim()) found.studentCode = 'Enter your student ID'
    if (!isPhone(form.phone)) found.phone = 'Enter a valid phone number'
    if (!isStrongPassword(form.password)) found.password = PASSWORD_HINT
    if (form.password !== form.confirm) found.confirm = 'Passwords do not match'
    setErrors(found)
    return Object.keys(found).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      const { confirm, ...body } = form
      await register(body)
      toast.success('Account created')
    } catch (err) {
      setErrors(err.response?.data?.fieldErrors || {})
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell quote="The more that you read, the more things you will know." by="Dr. Seuss">
    <form onSubmit={submit} noValidate className="space-y-4">
      <h1 className="text-3xl font-semibold">Student registration</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" autoComplete="name" {...bind('fullName')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Student ID" {...bind('studentCode')} />
        <Field label="Department" {...bind('department')} />
        <Field label="Phone (optional)" type="tel" {...bind('phone')} />
        <span />
        <Field label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        <Field label="Confirm password" type="password" autoComplete="new-password" {...bind('confirm')} />
      </div>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      <p className="text-center text-sm">Already registered? <Link className="link" to="/login">Log in</Link></p>
    </form>
    </AuthShell>
  )
}
