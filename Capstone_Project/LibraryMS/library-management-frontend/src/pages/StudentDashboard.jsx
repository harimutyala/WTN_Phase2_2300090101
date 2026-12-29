import { Link } from 'react-router-dom'
import { FiAlertTriangle, FiBookOpen, FiCalendar, FiClock, FiDollarSign } from 'react-icons/fi'
import BookCard from '../components/BookCard'
import DashboardBanner from '../components/DashboardBanner'
import { BookCover, Empty, ErrorBox, Spinner, StatCard } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { bookApi, dashboardApi } from '../services/library'
import { formatDate, formatMoney } from '../utils/format'
import { recentlyViewed } from '../utils/recentlyViewed'

const DAY = 86_400_000

/** A borrowed book with how much of the loan period has passed. */
function LoanCard({ loan }) {
  const issued = new Date(loan.issueDate)
  const due = new Date(loan.dueDate)
  // Both sides are UTC midnight of a calendar date, so this works in any time zone.
  const daysLeft = Math.round((due - Date.parse(new Date().toLocaleDateString('en-CA'))) / DAY)
  const late = loan.status === 'OVERDUE'
  const used = late ? 100 : Math.min(100, Math.max(4, Math.round(((Date.now() - issued) / (due - issued)) * 100)))
  const tone = late ? 'bg-red-500' : daysLeft <= 2 ? 'bg-amber-500' : 'bg-accent'

  return (
    <Link to={`/books/${loan.bookId}`} className="card flex gap-4 !p-4 transition hover:-translate-y-0.5">
      <BookCover book={{ id: loan.bookId, title: loan.bookTitle, coverUrl: loan.coverUrl }} className="h-32 w-22 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="line-clamp-2 font-serif font-semibold">{loan.bookTitle}</h3>
        <p className="text-xs text-slate-500">Issued {formatDate(loan.issueDate)}</p>
        <div className="mt-auto">
          <p className={`mb-1.5 text-sm font-semibold ${late ? 'text-red-700' : 'text-navy-900'}`}>
            {late ? `${loan.lateDays} days overdue · ${formatMoney(loan.fineAmount)}` : daysLeft <= 0 ? 'Due today' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-stone-200"><div className={`h-full rounded-full ${tone}`} style={{ width: `${used}%` }} /></div>
          <p className="mt-1 text-xs text-slate-500">Due {formatDate(loan.dueDate)}</p>
        </div>
      </div>
    </Link>
  )
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useFetch(dashboardApi.student)
  const arrivals = useFetch(() => bookApi.list({ sort: 'newest', size: 5 }))
  const viewed = recentlyViewed(user.id)

  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (loading && !data) return <Spinner />
  const nextDue = data.currentIssues.find((i) => i.status !== 'OVERDUE')

  return (
    <>
      <DashboardBanner title="Student Dashboard" name={user.fullName} image="/images/reading-aisle.jpg"
        summary={`You can borrow up to ${data.borrowLimit} books at a time.`}>
        <Link to="/catalog" className="btn-primary">Browse books</Link>
        <Link to="/reservations" className="btn-ghost">My requests</Link>
      </DashboardBanner>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total borrowed" value={data.totalBorrowed} icon={FiClock} tone="blue" hint="All time" to="/history" />
        <StatCard label="Currently issued" value={`${data.currentlyIssued}/${data.borrowLimit}`} icon={FiBookOpen} tone="violet" hint={`${Math.max(0, data.borrowLimit - data.currentlyIssued)} more allowed`} />
        <StatCard label="Next due" value={<span className="text-xl">{formatDate(nextDue?.dueDate)}</span>} icon={FiCalendar} tone="amber" hint={nextDue?.bookTitle || 'Nothing due'} />
        <StatCard label="Overdue books" value={data.overdueBooks} icon={FiAlertTriangle} alert={data.overdueBooks > 0} hint={data.overdueBooks ? 'Please return them' : 'Nothing late'} />
        <StatCard label="Outstanding fines" value={formatMoney(data.outstandingFines)} icon={FiDollarSign} alert={data.outstandingFines > 0} hint={data.outstandingFines > 0 ? 'Pay at the desk' : 'All clear'} to="/fines" />
      </div>

      <h2 className="mb-3 mt-6 text-xl font-semibold">Current books and upcoming due dates</h2>
      {data.currentIssues.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.currentIssues.map((loan) => <LoanCard key={loan.id} loan={loan} />)}
        </div>
      ) : <div className="card"><Empty>You have no books out. <Link className="link" to="/catalog">Find one to read.</Link></Empty></div>}

      <section className="card mt-6">
        <h2 className="mb-3 text-lg font-semibold">Recently viewed</h2>
        {viewed.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {viewed.map((b) => (
              <Link key={b.id} to={`/books/${b.id}`} className="text-sm font-medium hover:underline">
                <BookCover book={b} className="h-40 w-full" /><span className="mt-2 line-clamp-2 block text-center">{b.title}</span>
              </Link>
            ))}
          </div>
        ) : <Empty>Books you open will appear here.</Empty>}
      </section>

      <h2 className="mb-3 mt-6 text-xl font-semibold">New arrivals</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {arrivals.data?.content.map((b) => <BookCard key={b.id} book={b} />)}
      </div>
    </>
  )
}
