import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiPlus, FiTrash2 } from 'react-icons/fi'
import { ConfirmDialog, DataTable, ErrorBox, Modal, PageHeader, Pagination, SearchInput } from '../components/ui'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { bookApi, categoryApi } from '../services/library'
import { errorMessage } from '../utils/format'

export default function BookManagement() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [removing, setRemoving] = useState(null)
  const [showCategories, setShowCategories] = useState(false)
  const q = useDebounce(query)
  const books = useFetch(() => bookApi.list({ q, page, size: 10 }), `${q}|${page}`)

  const remove = async () => {
    try {
      await bookApi.remove(removing.id)
      toast.success('Book removed')
      books.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const columns = [
    { header: 'Title', render: (b) => <><Link className="link" to={`/books/${b.id}`}>{b.title}</Link><span className="block text-xs text-slate-500">{b.author}</span></> },
    { header: 'ISBN', render: (b) => b.isbn },
    { header: 'Category', render: (b) => b.categoryName },
    { header: 'Available', render: (b) => `${b.availableCopies} / ${b.totalCopies}` },
    {
      header: 'Actions',
      render: (b) => (
        <div className="flex gap-2">
          <Link className="btn-ghost btn-sm" to={`/manage/books/${b.id}/edit`}>Edit</Link>
          <button className="btn-danger btn-sm" onClick={() => setRemoving(b)}>Delete</button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Manage Books">
        <button className="btn-ghost" onClick={() => setShowCategories(true)}>Categories</button>
        <Link className="btn-primary" to="/manage/books/new"><FiPlus /> Add book</Link>
      </PageHeader>
      <div className="card">
        <div className="mb-3 max-w-sm"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Search books" /></div>
        {books.error && <ErrorBox message={books.error} onRetry={books.reload} />}
        <DataTable columns={columns} rows={books.data?.content} loading={books.loading} empty="No books found." />
        <Pagination page={page} totalPages={books.data?.totalPages} onChange={setPage} />
      </div>
      {removing && (
        <ConfirmDialog danger title="Delete book?" confirmLabel="Delete"
          message={`“${removing.title}” will be removed from the catalog. Its borrowing history is kept.`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
      {showCategories && <Categories onClose={() => setShowCategories(false)} />}
    </>
  )
}

function Categories({ onClose }) {
  const [name, setName] = useState('')
  const categories = useFetch(categoryApi.list)

  const run = async (action) => {
    try {
      await action()
      categories.reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const add = (e) => {
    e.preventDefault()
    if (name.trim()) run(async () => { await categoryApi.create({ name }); setName('') })
  }

  return (
    <Modal title="Categories" onClose={onClose}>
      <form onSubmit={add} className="mb-3 flex gap-2">
        <input className="input" placeholder="New category" aria-label="New category" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary">Add</button>
      </form>
      <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto text-sm">
        {categories.data?.map((c) => (
          <li key={c.id} className="flex items-center justify-between py-2">
            {c.name}
            <button className="cursor-pointer p-1 text-red-600" aria-label={`Delete ${c.name}`} onClick={() => run(() => categoryApi.remove(c.id))}><FiTrash2 /></button>
          </li>
        ))}
      </ul>
      <div className="mt-4 text-right"><button className="btn-ghost" onClick={onClose}>Close</button></div>
    </Modal>
  )
}
