import { API_URL } from '../services/api'

const dateFormat = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '—')

export const formatMoney = (value) => `₹${Number(value ?? 0).toLocaleString('en-IN')}`

/** Cover paths from the API are server-relative ("/api/covers/..."). */
// API_URL may be absolute (development) or just "/api" (behind a reverse proxy).
export const coverSrc = (url) => (url ? new URL(url, new URL(API_URL, window.location.origin)).href : null)

export function errorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Is the backend running?'
  const { message, fieldErrors } = error.response.data || {}
  const fields = Object.values(fieldErrors || {})
  return fields.length ? fields[0] : message || 'Something went wrong'
}

export const homePathFor = (role) =>
  ({ ADMIN: '/admin', LIBRARIAN: '/librarian', STUDENT: '/student' })[role] || '/'
