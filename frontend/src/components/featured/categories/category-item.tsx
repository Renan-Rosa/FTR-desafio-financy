import { CategoryTag } from "@/components/shared/category-tag"
import { formatCurrency } from "@/utils/format-currency"
import type { Category } from "@/graphql/categories/list-categories.query"

interface CategoryItemProps {
  category: Category
}

export function CategoryItem({ category }: CategoryItemProps) {
  const { title, color, transactionCount, totalExpenses } = category
  const count = transactionCount ?? 0
  const total = totalExpenses ?? 0

  return (
    <div className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
      <CategoryTag label={title} color={color} className="min-w-28 justify-center" />
      <span className="flex-1 text-sm text-gray-500">{count} {count === 1 ? "item" : "itens"}</span>
      <span className="text-sm font-semibold text-gray-800">{formatCurrency(total)}</span>
    </div>
  )
}
