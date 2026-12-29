import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiBell } from 'react-icons/fi'
import { useFetch } from '../hooks/useFetch'
import { notificationApi } from '../services/library'
import { formatDate } from '../utils/format'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // Refreshes whenever the user moves to another page.
  const { data, reload } = useFetch(notificationApi.inbox, pathname)

  const markAll = async () => {
    await notificationApi.readAll()
    reload()
  }

  return (
    <div className="relative">
      <button className="relative cursor-pointer rounded-lg p-2 hover:bg-slate-100" aria-label={`Notifications, ${data?.unread || 0} unread`}
        aria-expanded={open} onClick={() => setOpen(!open)}>
        <FiBell className="size-5" />
        {data?.unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{data.unread}</span>
        )}
      </button>
      {open && (
        <div className="fixed inset-x-2 top-16 z-30 rounded-xl border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-80">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 text-sm font-semibold">
            Notifications
            <button className="link cursor-pointer text-xs" onClick={markAll}>Mark all read</button>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {data?.items.length ? data.items.map((n) => (
              <li key={n.id} className={`border-b border-slate-50 px-4 py-2 text-sm ${n.read ? 'text-slate-500' : 'bg-accent/5 font-medium'}`}>
                {n.message}
                <span className="block text-xs font-normal text-slate-400">{formatDate(n.createdAt)}</span>
              </li>
            )) : <li className="p-4 text-center text-sm text-slate-500">No notifications</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
