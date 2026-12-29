import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  FiAlertTriangle, FiBarChart2, FiBook, FiBookOpen, FiBookmark, FiClock, FiCornerDownLeft,
  FiDollarSign, FiGrid, FiLogOut, FiMenu, FiSend, FiUser, FiUsers, FiX,
} from 'react-icons/fi'
import Logo from '../components/Logo'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../context/AuthContext'
import { homePathFor } from '../utils/format'

const ALL = ['ADMIN', 'LIBRARIAN', 'STUDENT']
const STAFF = ['ADMIN', 'LIBRARIAN']

const LINKS = [
  { to: 'home', label: 'Dashboard', icon: FiGrid, roles: ALL },
  { to: '/catalog', label: 'Book Catalog', icon: FiBookOpen, roles: ALL },
  { to: '/manage/books', label: 'Manage Books', icon: FiBook, roles: ['ADMIN'] },
  { to: '/issue', label: 'Issue Book', icon: FiSend, roles: STAFF },
  { to: '/return', label: 'Return Book', icon: FiCornerDownLeft, roles: STAFF },
  { to: '/reservations', label: 'Reservations', icon: FiBookmark, roles: ALL },
  { to: '/history', label: 'Borrowing History', icon: FiClock, roles: ALL },
  { to: '/overdue', label: 'Overdue Books', icon: FiAlertTriangle, roles: STAFF },
  { to: '/fines', label: 'Fines', icon: FiDollarSign, roles: ALL },
  { to: '/users', label: 'Users', icon: FiUsers, roles: ['ADMIN'] },
  { to: '/users', label: 'Students', icon: FiUsers, roles: ['LIBRARIAN'] },
  { to: '/reports', label: 'Reports', icon: FiBarChart2, roles: ['ADMIN'] },
  { to: '/profile', label: 'Profile', icon: FiUser, roles: ALL },
]

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const search = (e) => {
    e.preventDefault()
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="min-h-screen lg:pl-60">
      {open && <div className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-stone-200 bg-white text-slate-600 transition-transform lg:visible lg:translate-x-0 ${open ? 'translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4">
          <Logo />
          <button className="lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><FiX /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {LINKS.filter((l) => l.roles.includes(user.role)).map(({ to, label, icon: Icon }) => (
            <NavLink key={label} to={to === 'home' ? homePathFor(user.role) : to} onClick={() => setOpen(false)}
              className={({ isActive }) => `mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-accent/10 font-semibold text-accent-dark' : 'hover:bg-stone-100 hover:text-navy-900'}`}>
              <Icon /> {label}
            </NavLink>
          ))}
        </nav>
        <button className="flex cursor-pointer items-center gap-3 border-t border-stone-200 px-6 py-4 text-sm font-medium hover:bg-stone-50 hover:text-red-700"
          onClick={() => { logout(); navigate('/') }}>
          <FiLogOut /> Log out
        </button>
      </aside>

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur">
        <button className="cursor-pointer rounded-lg p-2 hover:bg-slate-100 lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
          <FiMenu className="size-5" />
        </button>
        <form onSubmit={search} className="max-w-md flex-1" role="search">
          <input className="input !bg-stone-100 !border-transparent focus:!bg-white focus:!border-accent" type="search" aria-label="Search books" placeholder="Search books…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </form>
        <div className="ml-auto flex items-center gap-2">
          <NotificationBell />
          <Link to="/profile" className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100">
            <span className="grid size-8 place-items-center rounded-full bg-accent/15 text-sm font-bold text-accent-dark">{user.fullName[0]}</span>
            <span className="hidden text-left text-xs leading-tight md:block">
              <b className="block text-sm">{user.fullName}</b>{user.role}
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6"><Outlet /></main>
    </div>
  )
}
