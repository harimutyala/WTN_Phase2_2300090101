import { useState } from 'react'
import toast from 'react-hot-toast'
import { Field, PageHeader } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { userApi } from '../services/library'
import { errorMessage } from '../utils/format'
import { isPhone, isStrongPassword, PASSWORD_HINT } from '../utils/validators'

const NO_PASSWORDS = { currentPassword: '', newPassword: '', confirm: '' }

export default function Profile() {
  const { user, setUser } = useAuth()
  const [profile, setProfile] = useState({ fullName: user.fullName, phone: user.phone || '', department: user.department || '', address: user.address || '' })
  const [passwords, setPasswords] = useState(NO_PASSWORDS)
  const [errors, setErrors] = useState({})

  const bind = (state, setState, name) => ({ value: state[name], error: errors[name], onChange: (e) => setState({ ...state, [name]: e.target.value }) })

  const save = async (e) => {
    e.preventDefault()
    const found = {}
    if (!profile.fullName.trim()) found.fullName = 'Name is required'
    if (!isPhone(profile.phone)) found.phone = 'Enter a valid phone number'
    setErrors(found)
    if (Object.keys(found).length) return
    try {
      setUser(await userApi.updateMe(profile))
      toast.success('Profile updated')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    const found = {}
    if (!isStrongPassword(passwords.newPassword)) found.newPassword = PASSWORD_HINT
    if (passwords.newPassword !== passwords.confirm) found.confirm = 'Passwords do not match'
    setErrors(found)
    if (Object.keys(found).length) return
    try {
      await userApi.changePassword(passwords)
      setPasswords(NO_PASSWORDS)
      toast.success('Password changed')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader title="My Profile" subtitle={`${user.email} · ${user.role}${user.studentCode ? ` · ${user.studentCode}` : ''}`} />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <form onSubmit={save} noValidate className="card space-y-3">
          <h2 className="font-bold">Details</h2>
          <Field label="Full name" {...bind(profile, setProfile, 'fullName')} />
          <Field label="Phone" {...bind(profile, setProfile, 'phone')} />
          <Field label="Department" {...bind(profile, setProfile, 'department')} />
          <Field label="Address" {...bind(profile, setProfile, 'address')} />
          <button className="btn-primary">Save</button>
        </form>
        <form onSubmit={changePassword} noValidate className="card space-y-3">
          <h2 className="font-bold">Change password</h2>
          <Field label="Current password" type="password" autoComplete="current-password" {...bind(passwords, setPasswords, 'currentPassword')} />
          <Field label="New password" type="password" autoComplete="new-password" {...bind(passwords, setPasswords, 'newPassword')} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" {...bind(passwords, setPasswords, 'confirm')} />
          <button className="btn-navy">Change password</button>
        </form>
      </div>
    </>
  )
}
