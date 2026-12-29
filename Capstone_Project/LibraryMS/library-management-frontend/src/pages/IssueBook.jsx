import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Picker from '../components/Picker'
import { PageHeader } from '../components/ui'
import { bookApi, issueApi, userApi } from '../services/library'
import { errorMessage, formatDate } from '../utils/format'

export default function IssueBook() {
  const [params, setParams] = useSearchParams()
  const [student, setStudent] = useState(null)
  const [book, setBook] = useState(null)
  const [last, setLast] = useState(null)
  const [busy, setBusy] = useState(false)

  // Pre-fills the choices when arriving from a reservation or a book page.
  useEffect(() => {
    const studentId = params.get('studentId')
    const bookId = params.get('bookId')
    if (studentId) userApi.get(studentId).then(setStudent).catch((e) => toast.error(errorMessage(e)))
    if (bookId) bookApi.get(bookId).then(setBook).catch((e) => toast.error(errorMessage(e)))
  }, [])

  const issue = async () => {
    setBusy(true)
    try {
      const result = await issueApi.issue({ studentId: student.id, bookId: book.id })
      setLast(result)
      setStudent(null)
      setBook(null)
      setParams({})
      toast.success('Book issued')
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Issue Book" subtitle="Choose a student and a book" />
      {last && (
        <p role="status" className="card mb-4 border-green-200 bg-green-50 text-sm text-green-800">
          “{last.bookTitle}” issued to {last.studentName}. Due on <b>{formatDate(last.dueDate)}</b>.
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Picker title="1. Student" placeholder="Name, email or student ID" selected={student} onSelect={setStudent}
          search={(q) => userApi.list({ role: 'STUDENT', q, size: 8 })}
          describe={(s) => <><b>{s.fullName}</b><span className="block text-slate-500">{s.studentCode} · {s.email}{!s.enabled && ' · deactivated'}</span></>} />
        <Picker title="2. Book" placeholder="Title, author or ISBN" selected={book} onSelect={setBook}
          search={(q) => bookApi.list({ q, availableOnly: true, size: 8 })}
          describe={(b) => <><b>{b.title}</b><span className="block text-slate-500">{b.author} · {b.availableCopies} available</span></>} />
      </div>
      <div className="mt-4 text-right">
        <button className="btn-primary" disabled={!student || !book || busy} onClick={issue}>Issue book</button>
      </div>
    </>
  )
}
