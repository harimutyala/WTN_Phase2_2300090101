import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// Colour-blind-checked categorical order; "Other" is a neutral gray.
const SLICE_COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#6a4ce2']
const OTHER_COLOR = '#8a8f98'

export function MonthlyIssuesChart({ points }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={points} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} fontSize={12} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip cursor={{ fill: '#f1f5f9' }} />
        <Bar dataKey="value" name="Books issued" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
          <LabelList dataKey="value" position="top" fontSize={12} fill="#475569" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function CategoryPieChart({ points }) {
  // At most five named slices; the rest are folded into "Other".
  const sorted = [...points].sort((a, b) => b.value - a.value)
  const rest = sorted.slice(5).reduce((sum, p) => sum + p.value, 0)
  const slices = rest ? [...sorted.slice(0, 5), { label: 'Other', value: rest }] : sorted
  const total = slices.reduce((sum, p) => sum + p.value, 0)
  const color = (slice, i) => (slice.label === 'Other' ? OTHER_COLOR : SLICE_COLORS[i])

  if (!total) return <p className="p-8 text-center text-sm text-slate-500">No books yet.</p>

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-52 w-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="label" outerRadius="95%" stroke="#fff" strokeWidth={2} isAnimationActive={false}>
              {slices.map((s, i) => <Cell key={s.label} fill={color(s, i)} />)}
            </Pie>
            <Tooltip formatter={(value) => `${value} copies`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* The legend carries the numbers, so no information depends on colour alone. */}
      <ul className="w-full space-y-1.5 text-sm sm:w-1/2">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ background: color(s, i) }} />
            <span className="truncate">{s.label}</span>
            <span className="ml-auto whitespace-nowrap text-slate-500">{s.value} · {Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
