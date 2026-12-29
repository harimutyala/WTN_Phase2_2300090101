import { Link, NavLink, Outlet } from 'react-router-dom'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { homePathFor } from '../utils/format'

const navClass = ({ isActive }) => `rounded-lg px-3 py-2 font-medium hover:bg-stone-100 ${isActive ? 'text-accent-dark' : ''}`

export default function PublicLayout() {
  const { user } = useAuth()
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-3 text-sm sm:gap-2">
          <div className="mr-auto"><Logo /></div>
          <NavLink to="/catalog" className={navClass}>Catalog</NavLink>
          {user ? (
            <Link to={homePathFor(user.role)} className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>Log in</NavLink>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6"><Outlet /></main>
      <footer className="mt-8 border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500">
          <Logo />
          <p>Borrow, reserve and track your books in one place.</p>
        </div>
      </footer>
    </div>
  )
}
