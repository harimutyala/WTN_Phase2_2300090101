import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bookColumn, dueColumn, fineColumn, issuedColumn, studentColumn } from '../components/issueColumns'
import { DataTable, ErrorBox, PageHeader, Pagination, SearchInput } from '../components/ui'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { issueApi } from '../services/library'

export default function OverdueBooks() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const q = useDebounce(query)
  const list = useFetch(() => issueApi.list({ status: 'OVERDUE', q, page }), `${q}|${page}`)

  const late = { header: 'Days late', render: (i) => <b className="text-red-700">{i.lateDays}</b> }
  const view = { header: 'Records', render: (i) => <Link className="btn-ghost btn-sm" to={`/history?student=${i.studentId}`}>View</Link> }

  return (
    <>
      <PageHeader title="Overdue Books" subtitle={list.data ? `${list.data.totalElements} overdue` : ''}>
        <Link to="/return" className="btn-primary">Process return</Link>
      </PageHeader>
      <div className="card">
        <div className="mb-3 max-w-sm"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Student, ID, title or ISBN" /></div>
        {list.error && <ErrorBox message={list.error} onRetry={list.reload} />}
        <DataTable columns={[bookColumn, studentColumn, issuedColumn, dueColumn, late, fineColumn, view]}
          rows={list.data?.content} loading={list.loading} empty="Nothing is overdue." />
        <Pagination page={page} totalPages={list.data?.totalPages} onChange={setPage} />
      </div>
    </>
  )
}
