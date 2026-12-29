import { Link } from 'react-router-dom'
import { BookCover } from './ui'

export default function BookCard({ book }) {
  const free = book.availableCopies
  return (
    <Link to={`/books/${book.id}`} className="group card flex flex-col overflow-hidden !p-0">
      <div className="bg-gradient-to-b from-stone-50 to-stone-200/70 px-4 pb-3 pt-5">
        <BookCover book={book} className="h-52 w-full transition duration-300 group-hover:-translate-y-1.5" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-accent-dark">{book.categoryName}</p>
        <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug">{book.title}</h3>
        <p className="truncate text-sm text-slate-500">{book.author}</p>
        <p className="mt-auto flex items-center gap-1.5 pt-2 text-xs font-medium text-slate-600">
          <span className={`size-2 rounded-full ${free ? 'bg-green-500' : 'bg-red-500'}`} />
          {free ? `${free} available` : 'Unavailable'}
        </p>
      </div>
    </Link>
  )
}
