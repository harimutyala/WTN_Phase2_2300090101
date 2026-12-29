import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BookCard from '../components/BookCard'
import { Empty, ErrorBox, PageHeader, Pagination, SearchInput, Spinner } from '../components/ui'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { bookApi, categoryApi } from '../services/library'

/** All filters live in the URL, so results can be bookmarked and Back works. */
export default function BookCatalog() {
  const [params, setParams] = useSearchParams()
  const get = (key) => params.get(key) || ''
  const page = Number(get('page') || 0)

  const set = (changes) => {
    setParams((current) => {
      const next = new URLSearchParams(current)
      Object.entries({ page: '', ...changes }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
      return next
    }, { replace: true })
  }

  const [text, setText] = useState(get('q'))
  const debounced = useDebounce(text)
  useEffect(() => {
    if (debounced !== get('q')) set({ q: debounced })
  }, [debounced])
  // Keeps the box in step when the top-bar search changes the URL.
  useEffect(() => setText(get('q')), [params.get('q')])

  const categories = useFetch(categoryApi.list)
  const books = useFetch(() => bookApi.list({ ...Object.fromEntries(params), page, size: 12 }), params.toString())

  return (
    <>
      <PageHeader title="Book Catalog" subtitle={books.data ? `${books.data.totalElements} books` : ''} />
      <div className="card mb-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput value={text} onChange={setText} placeholder="Search title, author, ISBN or category" />
          <select className="input !w-auto" aria-label="Category" value={get('categoryId')} onChange={(e) => set({ categoryId: e.target.value })}>
            <option value="">All categories</option>
            {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="input !w-auto" aria-label="Sort by" value={get('sort') || 'title'} onChange={(e) => set({ sort: e.target.value })}>
            <option value="title">Title A–Z</option>
            <option value="author">Author A–Z</option>
            <option value="newest">Newest</option>
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={get('availableOnly') === 'true'} onChange={(e) => set({ availableOnly: e.target.checked ? 'true' : '' })} />
            Available only
          </label>
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-accent-dark">Search by specific field</summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {['title', 'author', 'isbn'].map((field) => (
              <input key={field} className="input" placeholder={field.toUpperCase()} aria-label={field}
                value={get(field)} onChange={(e) => set({ [field]: e.target.value })} />
            ))}
          </div>
        </details>
      </div>

      {books.error && <ErrorBox message={books.error} onRetry={books.reload} />}
      {books.loading && !books.data && <Spinner />}
      {books.data && !books.data.content.length && <Empty>No books match your search.</Empty>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {books.data?.content.map((b) => <BookCard key={b.id} book={b} />)}
      </div>
      <Pagination page={page} totalPages={books.data?.totalPages} onChange={(p) => set({ page: p || '' })} />
    </>
  )
}
