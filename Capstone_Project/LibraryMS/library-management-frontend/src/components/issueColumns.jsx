// Column definitions shared by every table that lists book issues.
import { Link } from 'react-router-dom'
import { formatDate, formatMoney } from '../utils/format'
import { Avatar, Badge, BookCover } from './ui'

export const bookColumn = {
  header: 'Book',
  render: (i) => (
    <div className="flex items-center gap-3">
      <BookCover book={{ id: i.bookId, title: i.bookTitle, coverUrl: i.coverUrl }} className="h-14 w-10 shrink-0" />
      <div>
        <Link className="font-semibold text-navy-900 hover:underline" to={`/books/${i.bookId}`}>{i.bookTitle}</Link>
        <span className="block text-xs text-slate-500">{i.isbn}</span>
      </div>
    </div>
  ),
}
export const studentColumn = {
  header: 'Student',
  render: (i) => (
    <div className="flex items-center gap-2.5">
      <Avatar name={i.studentName} />
      <div>{i.studentName}<span className="block text-xs text-slate-500">{i.studentCode}</span></div>
    </div>
  ),
}
export const issuedColumn = { header: 'Issued', render: (i) => formatDate(i.issueDate) }
export const dueColumn = { header: 'Due', render: (i) => formatDate(i.dueDate) }
export const returnedColumn = { header: 'Returned', render: (i) => formatDate(i.returnDate) }
export const statusColumn = { header: 'Status', render: (i) => <Badge value={i.status} /> }
export const fineColumn = {
  header: 'Fine',
  render: (i) => (Number(i.fineAmount) ? <>{formatMoney(i.fineAmount)} {i.fineStatus && <Badge value={i.fineStatus} />}</> : '—'),
}
