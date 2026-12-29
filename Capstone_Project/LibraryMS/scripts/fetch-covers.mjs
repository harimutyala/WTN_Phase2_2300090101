// Downloads published cover art from Open Library (by ISBN) for books that have no cover,
// and uploads it through the app. Run with the backend up:  node scripts/fetch-covers.mjs
// Cover art belongs to the publishers; check you may use it before running a public site.
const API = process.env.API_URL || 'http://localhost:8080/api'
const email = process.env.ADMIN_EMAIL || 'admin@library.test'
const password = process.env.ADMIN_PASSWORD || 'Admin@123'

async function json(path, options) {
  const response = await fetch(API + path, options)
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`)
  return response.json()
}

const { token } = await json('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
})

const { content: books } = await json('/books?size=100')
for (const book of books.filter((b) => !b.coverUrl)) {
  const image = await fetch(`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`)
  if (!image.ok) {
    console.log(`no cover found: ${book.title}`)
    continue
  }
  const form = new FormData()
  form.append('file', new Blob([await image.arrayBuffer()], { type: 'image/jpeg' }), 'cover.jpg')
  await json(`/books/${book.id}/cover`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
  console.log(`cover added: ${book.title}`)
}
