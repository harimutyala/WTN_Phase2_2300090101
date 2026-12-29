export default function AuthShell({ quote, by, children }) {
  return (
    <div className="card mx-auto grid max-w-4xl grid-cols-1 overflow-hidden !p-0 md:grid-cols-[1fr_1.2fr]">
      <aside className="relative hidden min-h-96 md:block">
        <img src="/images/bookshelves.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <blockquote className="absolute inset-x-0 bottom-0 p-8 font-serif text-2xl leading-snug text-white">
          “{quote}”<footer className="mt-2 font-sans text-sm text-white/80">{by}</footer>
        </blockquote>
      </aside>
      <div className="p-6 sm:p-10">{children}</div>
    </div>
  )
}
