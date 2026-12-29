import { Link } from 'react-router-dom'
import { FiAlertTriangle, FiBook, FiCheckCircle, FiDollarSign, FiPlus, FiSend, FiUsers } from 'react-icons/fi'
import { CategoryPieChart, MonthlyIssuesChart } from '../components/Charts'
import DashboardBanner from '../components/DashboardBanner'
import { bookColumn, dueColumn, statusColumn, studentColumn } from '../components/issueColumns'
import { BookCover, DataTable, Empty, ErrorBox, Spinner, StatCard } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { dashboardApi } from '../services/library'
import { formatDate, formatMoney } from '../utils/format'

function Panel({ title, subtitle, to, linkText = 'View all', className = '', children }) {
  return (
    <section className={`card ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {to && <Link to={to} className="link shrink-0 text-sm">{linkText}</Link>}
      </div>
      {children}
    </section>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useFetch(dashboardApi.admin)
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (loading && !data) return <Spinner />
  const onShelf = data.totalBooks ? Math.round((data.availableBooks / data.totalBooks) * 100) : 0

  return (
    <>
      <DashboardBanner title="Admin Dashboard" name={user.fullName} image="/images/library-hall.jpg"
        summary={data.overdueBooks ? `${data.overdueBooks} overdue ${data.overdueBooks === 1 ? 'book needs' : 'books need'} follow-up.` : 'Everything is returned on time.'}>
        <Link to="/manage/books/new" className="btn-primary"><FiPlus /> Add book</Link>
        <Link to="/issue" className="btn-ghost">Issue book</Link>
      </DashboardBanner>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard label="Total Books" value={data.totalBooks} icon={FiBook} tone="blue" hint="Copies in the library" to="/manage/books" />
        <StatCard label="Available Books" value={data.availableBooks} icon={FiCheckCircle} tone="green" hint={`${onShelf}% on the shelf`} to="/catalog?availableOnly=true" />
        <StatCard label="Issued Books" value={data.issuedBooks} icon={FiSend} tone="violet" hint="Currently with students" to="/return" />
        <StatCard label="Total Students" value={data.totalStudents} icon={FiUsers} tone="teal" hint="Active accounts" to="/users" />
        <StatCard label="Overdue Books" value={data.overdueBooks} icon={FiAlertTriangle} alert={data.overdueBooks > 0} hint={data.overdueBooks ? 'Past the due date' : 'Nothing late'} to="/overdue" />
        <StatCard label="Total Fine Collection" value={formatMoney(data.totalFineCollection)} icon={FiDollarSign} tone="amber" hint="Fines paid to date" to="/fines" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Books issued per month" subtitle="Last six months"><MonthlyIssuesChart points={data.monthlyIssues} /></Panel>
        <Panel title="Copies by category" subtitle="Share of the collection"><CategoryPieChart points={data.booksByCategory} /></Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel title="Recent book issues" to="/history" className="xl:col-span-2">
          <DataTable columns={[bookColumn, studentColumn, dueColumn, statusColumn]} rows={data.recentIssues} empty="No books issued yet." />
        </Panel>
        <div className="min-w-0 space-y-4">
          <Panel title="Overdue notifications" to="/overdue">
            {data.overdue.length ? (
              <ul className="space-y-2">
                {data.overdue.map((i) => (
                  <li key={i.id} className="flex gap-3 rounded-xl bg-red-50 p-2.5 text-sm">
                    <BookCover book={{ id: i.bookId, title: i.bookTitle, coverUrl: i.coverUrl }} className="h-16 w-11 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900">{i.bookTitle}</p>
                      <p className="text-slate-600">{i.studentName}</p>
                      <p className="text-xs font-semibold text-red-700">{i.lateDays} days late · {formatMoney(i.fineAmount)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <Empty>Nothing overdue.</Empty>}
          </Panel>
          <Panel title="Recently added books" to="/manage/books">
            <ul className="divide-y divide-stone-100 text-sm">
              {data.recentBooks.map((b) => (
                <li key={b.id} className="flex items-center gap-3 py-2">
                  <BookCover book={b} className="h-14 w-10 shrink-0" />
                  <div className="min-w-0">
                    <Link className="block truncate font-semibold text-navy-900 hover:underline" to={`/books/${b.id}`}>{b.title}</Link>
                    <span className="block text-xs text-slate-500">{b.author} · {formatDate(b.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
