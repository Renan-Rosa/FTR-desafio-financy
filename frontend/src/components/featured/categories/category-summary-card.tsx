import type { ReactNode } from "react"

interface CategorySummaryCardProps {
  label: string
  value: string
  icon: ReactNode
}

export function CategorySummaryCard({ label, value, icon }: CategorySummaryCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-4">
        {icon}
        <div>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {label}
          </span>
        </div>
      </div>
    </div>
  )
}
