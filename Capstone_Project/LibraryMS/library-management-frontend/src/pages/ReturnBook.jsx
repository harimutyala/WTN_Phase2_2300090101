import { useState } from 'react'
import toast from 'react-hot-toast'
import { bookColumn, dueColumn, fineColumn, issuedColumn, statusColumn, studentColumn } from '../components/issueColumns'
import { DataTable, ErrorBox, Field, Modal, PageHeader, Pagination, SearchInput } from '../components/ui'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { issueApi } from '../services/library'
import { errorMessage, formatMoney } from '../utils/format'

export default function ReturnBook() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [returning, setReturning] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [busy, setBusy] = useState(false)
  const q = useDebounce(query)
  const issues = useFetch(() => issueApi.list({ status: 'ISSUED', q, page }), `${q}|${page}`)

  const close = () => {
    setReturning(null)
    setRemarks('')
  }

  const confirm = async () => {
    setBusy(true)
    try {
      const result = await issueApi.return(returning.id, remarks)
      toast.success(Number(result.fineAmount) ? `Returned. Fine due: ${formatMoney(result.fineAmount)}` : 'Returned on time')
      issues.reload()
      close()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const actions = { header: 'Action', render: (i) => <button className="btn-primary btn-sm" onClick={() => setReturning(i)}>Return</button> }

  return (
    <>
      <PageHeader title="Return Book" subtitle="Books currently out" />
      <div className="card">
        <div className="mb-3 max-w-sm"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Student, ID, title or ISBN" /></div>
        {issues.error && <ErrorBox message={issues.error} onRetry={issues.reload} />}
        <DataTable columns={[bookColumn, studentColumn, issuedColumn, dueColumn, statusColumn, fineColumn, actions]}
          rows={issues.data?.content} loading={issues.loading} empty="No books are out." />
        <Pagination page={page} totalPages={issues.data?.totalPages} onChange={setPage} />
      </div>
      {returning && (
        <Modal title="Accept return" onClose={close}>
          <p className="text-sm">“{returning.bookTitle}” from {returning.studentName}.</p>
          {Number(returning.fineAmount) > 0 && (
            <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-800">{returning.lateDays} days late — fine {formatMoney(returning.fineAmount)}</p>
          )}
          <Field label="Remarks (optional)" className="mt-3" maxLength={255} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          <div className="mt-4 flex justify-end gap-2">
            <button className="btn-ghost" onClick={close}>Cancel</button>
            <button className="btn-primary" disabled={busy} onClick={confirm}>Confirm return</button>
          </div>
        </Modal>
      )}
    </>
  )
}
