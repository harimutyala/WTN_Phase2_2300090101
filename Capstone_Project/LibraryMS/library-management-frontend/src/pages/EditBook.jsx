import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import BookForm from '../components/BookForm'
import { ErrorBox, PageHeader, Spinner } from '../components/ui'
import { useFetch } from '../hooks/useFetch'
import { bookApi } from '../services/library'

export default function EditBook() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, loading } = useFetch(() => bookApi.get(id), id)

  const save = async (body, uploadCover) => {
    await bookApi.update(id, body)
    await uploadCover(id)
    toast.success('Book updated')
    navigate('/manage/books')
  }

  return (
    <>
      <PageHeader title="Edit Book" />
      {error && <ErrorBox message={error} />}
      {loading && <Spinner />}
      {data && <BookForm key={data.id} initial={data} submitLabel="Save changes" onSubmit={save} />}
    </>
  )
}
