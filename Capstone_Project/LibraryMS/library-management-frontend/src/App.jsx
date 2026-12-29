import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Spinner } from './components/ui'
import { useAuth } from './context/AuthContext'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import AddBook from './pages/AddBook'
import BookCatalog from './pages/BookCatalog'
import BookDetails from './pages/BookDetails'
import BookManagement from './pages/BookManagement'
import BorrowingHistory from './pages/BorrowingHistory'
import EditBook from './pages/EditBook'
import FineManagement from './pages/FineManagement'
import Home from './pages/Home'
import IssueBook from './pages/IssueBook'
import LibrarianDashboard from './pages/LibrarianDashboard'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import OverdueBooks from './pages/OverdueBooks'
import Profile from './pages/Profile'
import Register from './pages/Register'
import Reports from './pages/Reports'
import Reservations from './pages/Reservations'
import ReturnBook from './pages/ReturnBook'
import StudentDashboard from './pages/StudentDashboard'
import UserManagement from './pages/UserManagement'

const AdminDashboard = lazy(() => import('./pages/AdminDashboard')) // the chart library is large, so load it on demand

export default function App() {
  const { user, ready } = useAuth()
  if (!ready) return <Spinner />
  // The catalog is public; logged-in users see it inside their dashboard shell.
  const CatalogShell = user ? DashboardLayout : PublicLayout

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<CatalogShell />}>
        <Route path="/catalog" element={<BookCatalog />} />
        <Route path="/books/:id" element={<BookDetails />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/history" element={<BorrowingHistory />} />
          <Route path="/fines" element={<FineManagement />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute roles={['STUDENT']} />}>
            <Route path="/student" element={<StudentDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['LIBRARIAN']} />}>
            <Route path="/librarian" element={<LibrarianDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ADMIN', 'LIBRARIAN']} />}>
            <Route path="/issue" element={<IssueBook />} />
            <Route path="/return" element={<ReturnBook />} />
            <Route path="/overdue" element={<OverdueBooks />} />
            <Route path="/users" element={<UserManagement />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<Suspense fallback={<Spinner />}><AdminDashboard /></Suspense>} />
            <Route path="/manage/books" element={<BookManagement />} />
            <Route path="/manage/books/new" element={<AddBook />} />
            <Route path="/manage/books/:id/edit" element={<EditBook />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
