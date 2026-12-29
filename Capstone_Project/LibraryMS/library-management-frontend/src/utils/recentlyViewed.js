// "Recently viewed" is a per-browser convenience, so it lives in localStorage, not the database.
const key = (userId) => `library.recent.${userId}`

export function recentlyViewed(userId) {
  try {
    return JSON.parse(localStorage.getItem(key(userId))) || []
  } catch {
    return []
  }
}

export function rememberViewed(userId, book) {
  const entry = { id: book.id, title: book.title, author: book.author, coverUrl: book.coverUrl }
  const next = [entry, ...recentlyViewed(userId).filter((b) => b.id !== book.id)].slice(0, 5)
  localStorage.setItem(key(userId), JSON.stringify(next))
}
