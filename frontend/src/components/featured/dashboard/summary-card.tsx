interface SummaryCardProps {
  label: string
  value: string
  icon: React.ReactNode
}

export function SummaryCard({ label, value, icon }: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {label}
        </span>
      </div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  )
}
