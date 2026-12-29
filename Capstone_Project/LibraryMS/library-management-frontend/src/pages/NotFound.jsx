import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link className="btn-primary mt-4" to="/">Go home</Link>
    </div>
  )
}
