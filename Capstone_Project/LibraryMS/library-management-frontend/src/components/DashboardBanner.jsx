const today = () => new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  return hour < 17 ? 'Good afternoon' : 'Good evening'
}

/** Photo header shared by the three dashboards. */
export default function DashboardBanner({ title, name, summary, image, children }) {
  return (
    <header className="relative mb-4 overflow-hidden rounded-2xl bg-slate-900 text-white">
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/30" />
      <div className="relative flex flex-wrap items-end justify-between gap-4 px-5 py-6 sm:px-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">{title} · {today()}</p>
          <h1 className="mt-1 text-2xl font-semibold !text-white sm:text-3xl">{greeting()}, {name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-slate-200">{summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">{children}</div>
      </div>
    </header>
  )
}
