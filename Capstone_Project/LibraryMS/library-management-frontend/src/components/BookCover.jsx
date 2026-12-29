import { coverSrc } from '../utils/format'

// Original jacket designs used until an admin uploads a real cover.
const JACKETS = [
  { bg: '#1f3a5f', ink: '#f6efe0', trim: '#d9a441' },
  { bg: '#8c2f39', ink: '#fbf1e6', trim: '#e8b98a' },
  { bg: '#efe6d2', ink: '#2b2a27', trim: '#a4472f' },
  { bg: '#24574a', ink: '#f2efe2', trim: '#cbbd7a' },
  { bg: '#d9822b', ink: '#1f1a14', trim: '#fff1d6' },
  { bg: '#2e2b33', ink: '#f1ece4', trim: '#7fb7a8' },
  { bg: '#cfdde0', ink: '#1d3440', trim: '#b4532a' },
  { bg: '#5b3f73', ink: '#f7effa', trim: '#e2c56c' },
]

const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

function Jacket({ book }) {
  const seed = hash(book.title)
  // Ids are sequential, so neighbouring books get different colours.
  const { bg, ink, trim } = JACKETS[(book.id ?? seed) % JACKETS.length]
  // Shrink the title when it has a long word, so the word is never cut off.
  const longest = Math.max(...book.title.split(/\s+/).map((w) => w.length))
  const titleSize = Math.min(12.5, 118 / longest)
  return (
    <div aria-hidden="true" className="flex h-full flex-col justify-between text-center" style={{ background: bg, color: ink, padding: '11cqw 9cqw 9cqw 14cqw' }}>
      <div style={{ borderTop: `1.2cqw solid ${trim}`, borderBottom: `0.4cqw solid ${trim}`, height: '3.5cqw' }} />
      <p className="line-clamp-4 font-serif font-semibold" style={{ fontSize: `${titleSize}cqw`, lineHeight: 1.12 }}>{book.title}</p>
      <svg viewBox="0 0 40 40" className="mx-auto" style={{ width: '28cqw', color: trim }} fill="none" stroke="currentColor" strokeWidth="1.6">
        {seed % 3 === 0 && <><circle cx="20" cy="20" r="15" /><circle cx="20" cy="20" r="8" /></>}
        {seed % 3 === 1 && <><path d="M20 4 36 20 20 36 4 20Z" /><path d="M20 12 28 20 20 28 12 20Z" fill="currentColor" /></>}
        {seed % 3 === 2 && <path d="M4 30q8-12 16 0t16 0M4 20q8-12 16 0t16 0M4 10q8-12 16 0t16 0" />}
      </svg>
      <p className="truncate uppercase" style={{ fontSize: '6.2cqw', letterSpacing: '0.12em' }}>{book.author}</p>
    </div>
  )
}

/** The outer box takes the size from `className`. */
export default function BookCover({ book, className = 'h-52 w-full' }) {
  return (
    <div className={`flex items-end justify-center ${className}`}>
      {book.coverUrl ? (
        <img src={coverSrc(book.coverUrl)} alt={`Cover of ${book.title}`}
          className="max-h-full max-w-full rounded-[3px] shadow-[0_12px_22px_-10px_rgb(30_25_15/0.55)] ring-1 ring-black/10" />
      ) : (
        <div className="book h-full"><Jacket book={book} /></div>
      )}
    </div>
  )
}
