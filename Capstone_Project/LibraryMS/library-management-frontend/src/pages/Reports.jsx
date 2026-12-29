import { useState } from 'react'
import toast from 'react-hot-toast'
import { DataTable, ErrorBox, Field, PageHeader } from '../components/ui'
import { useFetch } from '../hooks/useFetch'
import { reportApi } from '../services/library'
import { errorMessage } from '../utils/format'

const TYPES = { issues: 'Borrowing', overdue: 'Overdue books', fines: 'Fines', inventory: 'Inventory' }

export default function Reports() {
  const [type, setType] = useState('issues')
  const [range, setRange] = useState({ from: '', to: '' })
  const dated = type === 'issues' || type === 'fines'
  const params = dated ? { from: range.from || undefined, to: range.to || undefined } : {}
  const report = useFetch(() => reportApi.preview(type, params), `${type}|${range.from}|${range.to}`)

  const download = (format) =>
    reportApi.download(type, format, params).catch((e) => toast.error(errorMessage(e)))

  const columns = report.data?.columns.map((header, i) => ({ header, render: (row) => row[i] })) || []

  return (
    <>
      <PageHeader title="Reports">
        <button className="btn-navy" onClick={() => download('pdf')}>Export PDF</button>
        <button className="btn-primary" onClick={() => download('xlsx')}>Export Excel</button>
      </PageHeader>
      <div className="card mb-4 flex flex-wrap gap-3">
        <Field label="Report" as="select" value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Field>
        {dated && (
          <>
            <Field label="From (default: a month ago)" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
            <Field label="To (default: today)" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
          </>
        )}
      </div>
      <div className="card">
        {report.error && <ErrorBox message={report.error} />}
        {report.data && <h2 className="mb-2 font-bold">{report.data.title}</h2>}
        <DataTable columns={columns} rows={report.data?.rows} loading={report.loading} empty="No records for this report." />
      </div>
    </>
  )
}
