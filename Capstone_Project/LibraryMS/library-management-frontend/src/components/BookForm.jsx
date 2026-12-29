import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useFetch } from '../hooks/useFetch'
import { bookApi, categoryApi } from '../services/library'
import { errorMessage } from '../utils/format'
import { isIsbn } from '../utils/validators'
import { BookCover, Field } from './ui'

const FIELDS = ['isbn', 'title', 'author', 'publisher', 'categoryId', 'publicationYear', 'description', 'totalCopies', 'shelfLocation']
const MAX_COVER_BYTES = 2 * 1024 * 1024

/** Shared by the Add Book and Edit Book pages. */
export default function BookForm({ initial, submitLabel, onSubmit }) {
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((f) => [f, initial?.[f] ?? (f === 'totalCopies' ? 1 : '')])))
  const [cover, setCover] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const categories = useFetch(categoryApi.list)

  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  })

  const validate = () => {
    const found = {}
    if (!isIsbn(form.isbn)) found.isbn = 'Enter a 10 or 13 digit ISBN'
    if (!form.title.trim()) found.title = 'Title is required'
    if (!form.author.trim()) found.author = 'Author is required'
    if (!form.categoryId) found.categoryId = 'Choose a category'
    if (!(Number(form.totalCopies) >= 0) || form.totalCopies === '') found.totalCopies = 'Enter 0 or more'
    if (form.publicationYear && (form.publicationYear < 1000 || form.publicationYear > 2100)) found.publicationYear = 'Enter a valid year'
    if (cover && cover.size > MAX_COVER_BYTES) found.cover = 'The image must be 2 MB or smaller'
    setErrors(found)
    return Object.keys(found).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      await onSubmit(
        { ...form, categoryId: Number(form.categoryId), totalCopies: Number(form.totalCopies), publicationYear: form.publicationYear ? Number(form.publicationYear) : null },
        // The cover is a second request, because it is a file upload.
        async (bookId) => {
          if (cover) await bookApi.uploadCover(bookId, cover).catch((err) => toast.error(`Book saved, but the cover failed: ${errorMessage(err)}`))
        },
      )
    } catch (err) {
      setErrors(err.response?.data?.fieldErrors || {})
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card grid gap-4 md:grid-cols-2">
      <Field label="ISBN" {...bind('isbn')} />
      <Field label="Title" {...bind('title')} />
      <Field label="Author" {...bind('author')} />
      <Field label="Publisher" {...bind('publisher')} />
      <Field label="Category" as="select" {...bind('categoryId')}>
        <option value="">Choose…</option>
        {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Field>
      <Field label="Publication year" type="number" {...bind('publicationYear')} />
      <Field label="Total copies" type="number" min="0" {...bind('totalCopies')} />
      <Field label="Shelf location" {...bind('shelfLocation')} />
      <Field label="Description" as="textarea" rows="4" className="md:col-span-2" {...bind('description')} />
      <div className="md:col-span-2">
        {initial?.coverUrl && <BookCover book={initial} className="mb-2 h-32 w-24" />}
        <Field label="Cover image (JPEG, PNG or WEBP, up to 2 MB)" type="file" accept="image/jpeg,image/png,image/webp"
          error={errors.cover} onChange={(e) => setCover(e.target.files[0] || null)} />
      </div>
      <div className="flex justify-end gap-2 md:col-span-2">
        <Link to="/manage/books" className="btn-ghost">Cancel</Link>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  )
}
