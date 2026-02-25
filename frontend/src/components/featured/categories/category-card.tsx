import { Trash, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryTag } from "@/components/shared/category-tag"
import { CategoryIcon } from "@/components/shared/category-icon"
import type { Category } from "@/graphql/categories/list-categories.query"

interface CategoryCardProps {
  category: Category
  onDelete: (id: string) => void
  onEdit: (category: Category) => void
}

export function CategoryCard({ category, onDelete, onEdit }: CategoryCardProps) {
  const { id, title, description, icon, color, transactionCount } = category
  const count = transactionCount ?? 0

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}22` }}
        >
          <CategoryIcon name={icon} size={22} style={{ color }} />
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(id)}
            className="text-gray-400 hover:text-danger"
          >
            <Trash size={15} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(category)}
            className="text-gray-400 hover:text-gray-700"
          >
            <SquarePen size={15} />
          </Button>
        </div>
      </div>

      <div className="mb-4 flex-1">
        <p className="font-semibold text-gray-900">{title}</p>
        {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
      </div>

      <div className="flex items-center justify-between">
        <CategoryTag label={title} color={color} />
        <span className="text-sm text-gray-500">
          {count} {count === 1 ? "item" : "itens"}
        </span>
      </div>
    </div>
  )
}
