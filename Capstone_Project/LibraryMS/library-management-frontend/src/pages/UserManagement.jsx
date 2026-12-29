import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiPlus } from 'react-icons/fi'
import { Badge, ConfirmDialog, DataTable, ErrorBox, Field, Modal, PageHeader, Pagination, SearchInput } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { userApi } from '../services/library'
import { errorMessage } from '../utils/format'
import { isEmail, isStrongPassword, PASSWORD_HINT } from '../utils/validators'

export default function UserManagement() {
  const admin = useAuth().user.role === 'ADMIN'
  const [role, setRole] = useState('STUDENT')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const q = useDebounce(query)
  const list = useFetch(() => userApi.list({ role: role || undefined, q, page }), `${role}|${q}|${page}`)

  const run = async (action, message) => {
    try {
      await action()
      toast.success(message)
      list.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const columns = [
    { header: 'Name', render: (u) => <>{u.fullName}<span className="block text-xs text-slate-500">{u.email}</span></> },
    { header: 'Student ID', render: (u) => u.studentCode || '—' },
    { header: 'Department', render: (u) => u.department || '—' },
    { header: 'Role', render: (u) => u.role },
    { header: 'Status', render: (u) => <Badge value={u.enabled ? 'ACTIVE' : 'INACTIVE'} /> },
    {
      header: 'Actions',
      render: (u) => (
        <div className="flex flex-wrap gap-2">
          {u.role === 'STUDENT' && <Link className="btn-ghost btn-sm" to={`/history?student=${u.id}`}>History</Link>}
          {admin && <button className="btn-ghost btn-sm" onClick={() => setEditing(u)}>Edit</button>}
          {admin && !u.enabled && (
            <button className="btn-primary btn-sm" onClick={() => run(() => userApi.update(u.id, { ...u, enabled: true }), 'Account activated')}>Activate</button>
          )}
          {admin && u.enabled && <button className="btn-danger btn-sm" onClick={() => setRemoving(u)}>Delete</button>}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={admin ? 'User Management' : 'Students'}>
        {admin && (
          <>
            <select className="input !w-auto" aria-label="Role" value={role} onChange={(e) => { setRole(e.target.value); setPage(0) }}>
              <option value="STUDENT">Students</option>
              <option value="LIBRARIAN">Librarians</option>
              <option value="ADMIN">Admins</option>
              <option value="">Everyone</option>
            </select>
            <button className="btn-primary" onClick={() => setEditing({})}><FiPlus /> Add user</button>
          </>
        )}
      </PageHeader>
      <div className="card">
        <div className="mb-3 max-w-sm"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Name, email or student ID" /></div>
        {list.error && <ErrorBox message={list.error} onRetry={list.reload} />}
        <DataTable columns={columns} rows={list.data?.content} loading={list.loading} empty="No users found." />
        <Pagination page={page} totalPages={list.data?.totalPages} onChange={setPage} />
      </div>
      {editing && <UserForm user={editing} onClose={() => setEditing(null)} onSaved={list.reload} />}
      {removing && (
        <ConfirmDialog danger title="Delete account?" confirmLabel="Delete"
          message={`${removing.fullName} will lose access. Accounts with borrowing records are deactivated so history is kept.`}
          onConfirm={() => run(() => userApi.remove(removing.id), 'Account removed')} onClose={() => setRemoving(null)} />
      )}
    </>
  )
}

function UserForm({ user, onClose, onSaved }) {
  const creating = !user.id
  const [form, setForm] = useState({
    fullName: user.fullName || '', email: user.email || '', password: '', role: user.role || 'STUDENT',
    studentCode: user.studentCode || '', phone: user.phone || '', department: user.department || '', address: user.address || '',
  })
  const [errors, setErrors] = useState({})
  const bind = (name) => ({ value: form[name], error: errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!form.fullName.trim()) found.fullName = 'Name is required'
    if (creating && !isEmail(form.email)) found.email = 'Enter a valid email'
    if (creating && !isStrongPassword(form.password)) found.password = PASSWORD_HINT
    if (creating && form.role === 'STUDENT' && !form.studentCode.trim()) found.studentCode = 'Student ID is required'
    setErrors(found)
    if (Object.keys(found).length) return
    try {
      await (creating ? userApi.create(form) : userApi.update(user.id, form))
      toast.success('Saved')
      onSaved()
      onClose()
    } catch (err) {
      setErrors(err.response?.data?.fieldErrors || {})
      toast.error(errorMessage(err))
    }
  }

  return (
    <Modal title={creating ? 'Add user' : 'Edit user'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name" {...bind('fullName')} />
        {creating && (
          <>
            <Field label="Email" type="email" {...bind('email')} />
            <Field label="Password" type="password" autoComplete="new-password" {...bind('password')} />
            <Field label="Role" as="select" {...bind('role')}>
              <option value="STUDENT">Student</option><option value="LIBRARIAN">Librarian</option><option value="ADMIN">Admin</option>
            </Field>
            {form.role === 'STUDENT' && <Field label="Student ID" {...bind('studentCode')} />}
          </>
        )}
        <Field label="Phone" {...bind('phone')} />
        <Field label="Department" {...bind('department')} />
        {!creating && <Field label="Address" {...bind('address')} />}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </Modal>
  )
}
