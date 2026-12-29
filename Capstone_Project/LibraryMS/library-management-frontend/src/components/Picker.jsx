import { useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { SearchInput, Spinner } from './ui'

/** Search-and-choose box used to pick a student or a book. */
export default function Picker({ title, placeholder, search, describe, selected, onSelect }) {
  const [query, setQuery] = useState('')
  const q = useDebounce(query)
  const results = useFetch(() => search(q), q)

  return (
    <section className="card">
      <h2 className="mb-2 font-bold">{title}</h2>
      {selected ? (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-accent/10 p-3 text-sm">
          <div>{describe(selected)}</div>
          <button className="btn-ghost btn-sm" onClick={() => onSelect(null)}>Change</button>
        </div>
      ) : (
        <>
          <SearchInput value={query} onChange={setQuery} placeholder={placeholder} />
          {results.loading && !results.data && <Spinner />}
          {results.error && <p className="p-2 text-sm text-red-600">{results.error}</p>}
          <ul className="mt-2 max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {results.data?.content.map((item) => (
              <li key={item.id}>
                <button className="w-full cursor-pointer px-2 py-2 text-left text-sm hover:bg-slate-50" onClick={() => onSelect(item)}>
                  {describe(item)}
                </button>
              </li>
            ))}
            {results.data && !results.data.content.length && <li className="p-2 text-sm text-slate-500">No matches.</li>}
          </ul>
        </>
      )}
    </section>
  )
}
