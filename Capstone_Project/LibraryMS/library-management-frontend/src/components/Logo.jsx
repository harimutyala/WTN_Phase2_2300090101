import { Link } from 'react-router-dom'
import { FiBookOpen } from 'react-icons/fi'

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-serif text-xl font-semibold text-navy-900">
      <span className="grid size-9 place-items-center rounded-xl bg-accent text-white"><FiBookOpen /></span>
      LibraryMS
    </Link>
  )
}
