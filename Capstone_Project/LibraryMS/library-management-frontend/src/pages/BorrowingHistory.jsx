import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { bookColumn, dueColumn, fineColumn, issuedColumn, returnedColumn, statusColumn, studentColumn } from '../components/issueColumns'
import { DataTable, ErrorBox, PageHeader, Pagination, SearchInput } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { issueApi } from '../services/library'

/** Students see their own records; staff see everyone's, or one student with ?student=ID. */
export default function BorrowingHistory() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const staff = user.role !== 'STUDENT'
  const studentId = staff ? params.get('student') : user.id
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const q = useDebounce(query)

  const list = useFetch(() => {
    const filters = { status: status || undefined, page }
    return studentId ? issueApi.forStudent(studentId, filters) : issueApi.list({ ...filters, q })
  }, `${studentId}|${status}|${q}|${page}`)

  const columns = [bookColumn, ...(staff ? [studentColumn] : []), issuedColumn, dueColumn, returnedColumn, statusColumn, fineColumn]

  return (
    <>
      <PageHeader title="Borrowing History" subtitle={staff && studentId ? 'Showing one student' : ''}>
        {staff && studentId && <Link to="/history" className="btn-ghost">Show all students</Link>}
        <select className="input !w-auto" aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
          <option value="">All</option>
          <option value="ISSUED">Currently out</option>
          <option value="OVERDUE">Overdue</option>
          <option value="RETURNED">Returned</option>
        </select>
      </PageHeader>
      <div className="card">
        {!studentId && <div className="mb-3 max-w-sm"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Student, ID, title or ISBN" /></div>}
        {list.error && <ErrorBox message={list.error} onRetry={list.reload} />}
        <DataTable columns={columns} rows={list.data?.content} loading={list.loading} empty="No borrowing records." />
        <Pagination page={page} totalPages={list.data?.totalPages} onChange={setPage} />
      </div>
    </>
  )
}
