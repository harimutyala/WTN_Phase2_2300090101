import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookCover, ConfirmDialog, ErrorBox, Spinner } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useFetch } from '../hooks/useFetch'
import { bookApi, reservationApi } from '../services/library'
import { errorMessage } from '../utils/format'
import { rememberViewed } from '../utils/recentlyViewed'

export default function BookDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [confirming, setConfirming] = useState(false)
  const { data: book, loading, error, reload } = useFetch(() => bookApi.get(id), id)

  useEffect(() => {
    if (book && user) rememberViewed(user.id, book)
  }, [book, user])

  if (error) return <ErrorBox message={error} />
  if (loading && !book) return <Spinner />

  const request = async () => {
    try {
      const reservation = await reservationApi.create({ bookId: book.id })
      toast.success(reservation.status === 'READY' ? 'A copy is held for you. Collect it at the desk.' : 'You have joined the waiting list.')
      reload()
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  const facts = [
    ['ISBN', book.isbn], ['Publisher', book.publisher], ['Category', book.categoryName],
    ['Published', book.publicationYear], ['Shelf', book.shelfLocation],
    ['Copies', `${book.availableCopies} of ${book.totalCopies} available`],
  ]

  return (
    <div className="card grid gap-6 md:grid-cols-[14rem_1fr]">
      <BookCover book={book} className="mx-auto h-80 w-56" />
      <div>
        <Link to="/catalog" className="link text-sm">← Back to catalog</Link>
        <h1 className="mt-2 text-2xl font-bold">{book.title}</h1>
        <p className="text-slate-500">by {book.author}</p>
        <p className={`mt-2 font-semibold ${book.availableCopies ? 'text-green-700' : 'text-red-700'}`}>
          {book.availableCopies ? 'Available' : 'All copies are out'}
        </p>
        <dl className="my-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label}><dt className="text-slate-400">{label}</dt><dd className="font-medium">{value || '—'}</dd></div>
          ))}
        </dl>
        <p className="mb-5 whitespace-pre-line text-sm text-slate-600">{book.description}</p>

        {!user && <Link to="/login" state={{ from: `/books/${id}` }} className="btn-primary">Log in to request</Link>}
        {user?.role === 'STUDENT' && (
          <button className="btn-primary" onClick={() => setConfirming(true)}>
            {book.availableCopies ? 'Request issue' : 'Reserve'}
          </button>
        )}
        {user && user.role !== 'STUDENT' && <Link to={`/issue?bookId=${book.id}`} className="btn-primary">Issue this book</Link>}
        {user?.role === 'ADMIN' && <Link to={`/manage/books/${book.id}/edit`} className="btn-ghost ml-2">Edit</Link>}
      </div>
      {confirming && (
        <ConfirmDialog title="Request this book?" message={`Send a request for “${book.title}”.`}
          onConfirm={request} onClose={() => setConfirming(false)} />
      )}
    </div>
  )
}
