import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiBookmark, FiCheckCircle, FiSearch } from 'react-icons/fi'
import BookCard from '../components/BookCard'
import { Empty, ErrorBox, Spinner } from '../components/ui'
import { useFetch } from '../hooks/useFetch'
import { bookApi, categoryApi } from '../services/library'

const STEPS = [
  { icon: FiSearch, title: 'Find a book', text: 'Search by title, author, ISBN or category and see what is on the shelf right now.' },
  { icon: FiBookmark, title: 'Request it online', text: 'A free copy is held for you. If every copy is out, you join the waiting list.' },
  { icon: FiCheckCircle, title: 'Collect and enjoy', text: 'Pick it up at the desk. Your due dates and reminders are on your dashboard.' },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const latest = useFetch(() => bookApi.list({ sort: 'newest', size: 10 }))
  const categories = useFetch(categoryApi.list)
  const books = latest.data?.content || []

  const search = (e) => {
    e.preventDefault()
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <img src="/images/library-hall.jpg" alt="Curved shelves full of books in a bright library"
          className="absolute inset-0 h-full w-full object-cover object-right" />
        {/* A white wash keeps the text readable over the photo. */}
        <div className="absolute inset-0 bg-white/85 md:bg-transparent md:bg-gradient-to-r md:from-white md:from-35% md:via-white/80 md:via-55% md:to-transparent" />
        <div className="relative max-w-xl px-6 py-12 sm:px-10 md:py-16">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent-dark">
            <FiBookOpen /> {latest.data ? `${latest.data.totalElements} titles in the catalog` : 'Your library, online'}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] sm:text-5xl">
            Find your next <em className="text-accent-dark">great read</em>
          </h1>
          <p className="mt-3 max-w-md text-slate-600">Browse the shelves, check availability and request books before you walk in.</p>
          <form onSubmit={search} role="search" className="mt-6 flex max-w-lg gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-lg shadow-stone-400/30">
            <label className="relative min-w-0 flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input !border-0 pl-9" aria-label="Search books" placeholder="Title, author, ISBN or category"
                value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium text-slate-500">Browse:</span>
        {categories.data?.map((c) => (
          <Link key={c.id} to={`/catalog?categoryId=${c.id}`} className="rounded-full border border-stone-200 bg-white px-4 py-1.5 text-sm font-medium transition hover:border-accent hover:text-accent-dark">{c.name}</Link>
        ))}
      </div>

      <div className="mb-4 mt-8 flex items-end justify-between">
        <h2 className="text-2xl font-semibold">Recently added</h2>
        <Link to="/catalog?sort=newest" className="link flex items-center gap-1 text-sm">View all <FiArrowRight /></Link>
      </div>
      {latest.loading && <Spinner />}
      {latest.error && <ErrorBox message={latest.error} onRetry={latest.reload} />}
      {latest.data && !books.length && <Empty>No books in the catalog yet.</Empty>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {books.map((b) => <BookCard key={b.id} book={b} />)}
      </div>

      <section className="card mt-12 grid grid-cols-1 overflow-hidden !p-0 md:grid-cols-2">
        {/* The photo is absolute so the text column decides the section height. */}
        <div className="relative h-56 md:h-auto">
          <img src="/images/reading-aisle.jpg" alt="A library aisle lit by hanging lamps" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="p-6 sm:p-8">
          <h2 className="mb-5 text-2xl font-semibold">How borrowing works</h2>
          <ol className="space-y-5">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent-dark"><Icon className="size-5" /></span>
                <div>
                  <h3 className="font-semibold">{i + 1}. {title}</h3>
                  <p className="mt-0.5 text-sm text-slate-500">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
