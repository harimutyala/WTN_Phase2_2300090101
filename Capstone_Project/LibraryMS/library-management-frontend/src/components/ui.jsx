// Small reusable building blocks shared by every page.
import { useEffect, useId, useRef, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { Link } from 'react-router-dom'

export function Spinner({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 p-8 text-sm text-slate-500">
      <span className="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-accent" />
      {label}
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div role="alert" className="card border-red-200 bg-red-50 text-sm text-red-700">
      {message}
      {onRetry && <button className="btn-ghost btn-sm ml-3" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export const Empty = ({ children = 'Nothing to show yet.' }) => (
  <p className="p-8 text-center text-sm text-slate-500">{children}</p>
)

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

const TONES = {
  ISSUED: 'bg-blue-100 text-blue-800',
  RETURNED: 'bg-slate-100 text-slate-700',
  OVERDUE: 'bg-red-100 text-red-800',
  UNPAID: 'bg-red-100 text-red-800',
  PAID: 'bg-green-100 text-green-800',
  PENDING: 'bg-amber-100 text-amber-800',
  READY: 'bg-green-100 text-green-800',
  ACTIVE: 'bg-green-100 text-green-800',
}

export const Badge = ({ value }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[value] || 'bg-slate-100 text-slate-600'}`}>
    {value}
  </span>
)

const STAT_TONES = {
  teal: 'bg-teal-50 text-teal-700',
  blue: 'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
  green: 'bg-green-50 text-green-700',
  red: 'bg-red-50 text-red-700',
}

export const Avatar = ({ name, className = 'size-9' }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-bold text-accent-dark ${className}`}>
    {name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
  </span>
)

/** hint: one line of context under the figure. to: makes the whole card a link. */
export function StatCard({ label, value, icon: Icon, alert, tone = 'teal', hint, to }) {
  const Box = to ? Link : 'div'
  return (
    <Box to={to} className={`card block ${to ? 'transition hover:-translate-y-0.5 hover:border-accent/50' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${STAT_TONES[alert ? 'red' : tone]}`}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-1 font-serif text-3xl font-semibold text-navy-900">{value}</p>
      {hint && <p className={`mt-1 text-xs ${alert ? 'font-semibold text-red-700' : 'text-slate-500'}`}>{hint}</p>}
    </Box>
  )
}

/** columns: [{ header, render(row) }]. Scrolls sideways on narrow screens. */
export function DataTable({ columns, rows, loading, empty }) {
  if (loading && !rows?.length) return <Spinner />
  if (!rows?.length) return <Empty>{empty}</Empty>
  return (
    <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-stone-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>{columns.map((c) => <th key={c.header} className="px-3 py-2 font-semibold">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} className="border-b border-stone-100 last:border-0 hover:bg-stone-50/70">
              {columns.map((c) => <td key={c.header} className="px-3 py-3 align-middle">{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages < 2) return null
  return (
    <div className="mt-4 flex items-center justify-end gap-3 text-sm">
      <button className="btn-ghost btn-sm" disabled={page <= 0} onClick={() => onChange(page - 1)}>Previous</button>
      <span>Page {page + 1} of {totalPages}</span>
      <button className="btn-ghost btn-sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <label className="relative block min-w-0 flex-1">
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input type="search" className="input pl-9" value={value} placeholder={placeholder}
        aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

/** Uses the native <dialog>, which traps focus and closes on Escape. */
export function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl p-5 shadow-xl backdrop:bg-slate-900/30">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </dialog>
  )
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const run = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      onClose()
    }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose}>Cancel</button>
        <button className={danger ? 'btn-danger' : 'btn-primary'} disabled={busy} onClick={run}>{confirmLabel}</button>
      </div>
    </Modal>
  )
}

export function Field({ label, error, as: Tag = 'input', children, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`text-sm font-medium text-slate-700 ${className}`}>
      {/* The error sits outside the label, so the field keeps a stable accessible name. */}
      <label htmlFor={id}>{label}</label>
      <Tag id={id} className={`input mt-1 font-normal ${error ? 'border-red-500' : ''}`} aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined} {...props}>
        {children}
      </Tag>
      {error && <span id={`${id}-error`} className="mt-1 block text-xs text-red-600">{error}</span>}
    </div>
  )
}

export { default as BookCover } from './BookCover'
