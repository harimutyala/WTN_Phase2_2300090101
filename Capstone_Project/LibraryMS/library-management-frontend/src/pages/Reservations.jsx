import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { studentColumn } from '../components/issueColumns'
import { Badge, ConfirmDialog, DataTable, ErrorBox, PageHeader, Pagination } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { reservationApi } from '../services/library'
import { errorMessage, formatDate } from '../utils/format'

const OPEN = ['PENDING', 'READY']

export default function Reservations() {
  const { user } = useAuth()
  const staff = user.role !== 'STUDENT'
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [cancelling, setCancelling] = useState(null)
  const list = useFetch(() => reservationApi.list({ status: status || undefined, page }), `${status}|${page}`)

  const cancel = async () => {
    try {
      await reservationApi.cancel(cancelling.id)
      toast.success('Request cancelled')
      list.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const columns = [
    { header: 'Book', render: (r) => <Link className="link" to={`/books/${r.bookId}`}>{r.bookTitle}</Link> },
    ...(staff ? [studentColumn] : []),
    { header: 'Requested', render: (r) => formatDate(r.reservedAt) },
    { header: 'Collect by', render: (r) => (r.status === 'READY' ? formatDate(r.expiresAt) : '—') },
    { header: 'Status', render: (r) => <Badge value={r.status} /> },
    {
      header: 'Actions',
      render: (r) => OPEN.includes(r.status) && (
        <div className="flex gap-2">
          {staff && r.status === 'READY' && <Link className="btn-primary btn-sm" to={`/issue?bookId=${r.bookId}&studentId=${r.studentId}`}>Issue</Link>}
          <button className="btn-ghost btn-sm" onClick={() => setCancelling(r)}>Cancel</button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={staff ? 'Manage Reservations' : 'My Requests'}>
        <select className="input !w-auto" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
          <option value="">All statuses</option>
          {['PENDING', 'READY', 'FULFILLED', 'CANCELLED', 'EXPIRED'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </PageHeader>
      <div className="card">
        {list.error && <ErrorBox message={list.error} onRetry={list.reload} />}
        <DataTable columns={columns} rows={list.data?.content} loading={list.loading} empty="No reservations." />
        <Pagination page={page} totalPages={list.data?.totalPages} onChange={setPage} />
      </div>
      {cancelling && (
        <ConfirmDialog danger title="Cancel request?" confirmLabel="Cancel request" message={`Cancel the request for “${cancelling.bookTitle}”?`}
          onConfirm={cancel} onClose={() => setCancelling(null)} />
      )}
    </>
  )
}
