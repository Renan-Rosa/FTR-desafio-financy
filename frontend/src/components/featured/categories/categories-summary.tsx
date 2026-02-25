import { ChevronRight } from "lucide-react"
import { CategoryItem } from "@/components/featured/categories/category-item"
import type { Category } from "@/graphql/categories/list-categories.query"

interface CategoriesSummaryProps {
  categories: Category[]
  loading?: boolean
  onManage?: () => void
}

export function CategoriesSummary({ categories, loading, onManage }: CategoriesSummaryProps) {
  const visible = categories
    .filter((c) => (c.transactionCount ?? 0) > 0)
    .sort((a, b) => (b.transactionCount ?? 0) - (a.transactionCount ?? 0))
    .slice(0, 5)

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Categorias
        </span>
        <button
          onClick={onManage}
          className="flex items-center gap-1 text-sm font-medium text-brand-base transition-colors hover:text-brand-dark"
        >
          Gerenciar
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="border w-full" />

      <div className="px-6 pb-4">
        {loading ? (
          <div className="py-8 text-center text-sm text-gray-500">Carregando...</div>
        ) : visible.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500">
            Nenhuma categoria com transações.
          </div>
        ) : (
          visible.map((category) => (
            <CategoryItem key={category.id} category={category} />
          ))
        )}
      </div>
    </div>
  )
}
