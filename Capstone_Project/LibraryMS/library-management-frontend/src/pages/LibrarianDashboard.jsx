import { Link } from 'react-router-dom'
import { FiAlertTriangle, FiCheckCircle, FiSend, FiUsers } from 'react-icons/fi'
import DashboardBanner from '../components/DashboardBanner'
import { bookColumn, dueColumn, fineColumn, statusColumn, studentColumn } from '../components/issueColumns'
import { DataTable, ErrorBox, Spinner, StatCard } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { dashboardApi } from '../services/library'

export default function LibrarianDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useFetch(dashboardApi.librarian)
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (loading && !data) return <Spinner />

  return (
    <>
      <DashboardBanner title="Librarian Dashboard" name={user.fullName} image="/images/bookshelves.jpg" summary="Issue, receive and keep track of the collection.">
        <Link to="/issue" className="btn-primary">Issue book</Link>
        <Link to="/return" className="btn-ghost">Process return</Link>
        <Link to="/reservations" className="btn-ghost">Reservations</Link>
      </DashboardBanner>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Available Books" value={data.availableBooks} icon={FiCheckCircle} tone="green" hint={`of ${data.totalBooks} copies`} to="/catalog?availableOnly=true" />
        <StatCard label="Issued Books" value={data.issuedBooks} icon={FiSend} tone="violet" hint="Currently with students" to="/return" />
        <StatCard label="Overdue Books" value={data.overdueBooks} icon={FiAlertTriangle} alert={data.overdueBooks > 0} hint={data.overdueBooks ? 'Past the due date' : 'Nothing late'} to="/overdue" />
        <StatCard label="Students" value={data.totalStudents} icon={FiUsers} hint="Active accounts" to="/users" />
      </div>
      <section className="card mt-4">
        <h2 className="mb-3 text-lg font-semibold">Recent book issues</h2>
        <DataTable columns={[bookColumn, studentColumn, dueColumn, statusColumn]} rows={data.recentIssues} />
      </section>
      <section className="card mt-4">
        <h2 className="mb-3 text-lg font-semibold">Most overdue</h2>
        <DataTable columns={[bookColumn, studentColumn, dueColumn, fineColumn]} rows={data.overdue} empty="Nothing overdue." />
      </section>
    </>
  )
}
