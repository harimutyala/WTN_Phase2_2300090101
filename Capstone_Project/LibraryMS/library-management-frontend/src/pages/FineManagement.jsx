import { useState } from 'react'
import toast from 'react-hot-toast'
import { studentColumn } from '../components/issueColumns'
import { Badge, ConfirmDialog, DataTable, ErrorBox, PageHeader, Pagination } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { fineApi } from '../services/library'
import { errorMessage, formatDate, formatMoney } from '../utils/format'

export default function FineManagement() {
  const { user } = useAuth()
  const staff = user.role !== 'STUDENT'
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [paying, setPaying] = useState(null)
  const list = useFetch(() => fineApi.list({ status: status || undefined, page }), `${status}|${page}`)

  const pay = async () => {
    try {
      await fineApi.pay(paying.id)
      toast.success('Payment recorded')
      list.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const columns = [
    { header: 'Book', render: (f) => f.bookTitle },
    ...(staff ? [studentColumn] : []),
    { header: 'Days late', render: (f) => f.lateDays },
    { header: 'Amount', render: (f) => <b>{formatMoney(f.amount)}</b> },
    { header: 'Raised', render: (f) => formatDate(f.createdAt) },
    { header: 'Status', render: (f) => <Badge value={f.status} /> },
    { header: 'Paid on', render: (f) => formatDate(f.paidAt) },
    ...(staff ? [{ header: 'Action', render: (f) => f.status === 'UNPAID' && <button className="btn-primary btn-sm" onClick={() => setPaying(f)}>Mark paid</button> }] : []),
  ]

  return (
    <>
      <PageHeader title={staff ? 'Fine Management' : 'My Fines'} subtitle={staff ? '' : 'Pay fines at the library desk.'}>
        <select className="input !w-auto" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
          <option value="">All</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PAID">Paid</option>
        </select>
      </PageHeader>
      <div className="card">
        {list.error && <ErrorBox message={list.error} onRetry={list.reload} />}
        <DataTable columns={columns} rows={list.data?.content} loading={list.loading} empty="No fines." />
        <Pagination page={page} totalPages={list.data?.totalPages} onChange={setPage} />
      </div>
      {paying && (
        <ConfirmDialog title="Record payment?" message={`Confirm you received ${formatMoney(paying.amount)} from ${paying.studentName}.`}
          onConfirm={pay} onClose={() => setPaying(null)} />
      )}
    </>
  )
}
