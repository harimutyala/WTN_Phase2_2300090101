import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import BookForm from '../components/BookForm'
import { PageHeader } from '../components/ui'
import { bookApi } from '../services/library'

export default function AddBook() {
  const navigate = useNavigate()

  const save = async (body, uploadCover) => {
    const book = await bookApi.create(body)
    await uploadCover(book.id)
    toast.success('Book added')
    navigate('/manage/books')
  }

  return (
    <>
      <PageHeader title="Add Book" />
      <BookForm submitLabel="Add book" onSubmit={save} />
    </>
  )
}
