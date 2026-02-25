import { CircleArrowDown, CircleArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { CategoryTag } from "@/components/shared/category-tag"
import { CategoryIcon } from "@/components/shared/category-icon"
import { formatCurrency } from "@/utils/format-currency"

export interface TransactionItemData {
  id: string
  description: string
  date: string
  categoryName: string
  categoryColor: string
  categoryIcon: string
  amount: number
  type: "ENTRY" | "EXPENSE"
}

interface TransactionItemProps {
  transaction: TransactionItemData
}

export function TransactionItem({ transaction }: TransactionItemProps) {
  const { description, date, categoryName, categoryColor, categoryIcon, amount, type } =
    transaction

  const isEntry = type === "ENTRY"

  return (
    <div className="flex items-center gap-4 border-b border-border px-6 py-4 last:border-b-0">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${categoryColor}22` }}
      >
        <CategoryIcon name={categoryIcon} size={18} style={{ color: categoryColor }} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-800">{description}</p>
        <p className="text-xs text-gray-500">{date}</p>
      </div>

      <CategoryTag label={categoryName} color={categoryColor} />

      <span
        className={cn(
          "w-28 text-right text-sm font-semibold",
        )}
      >
        {isEntry ? "+ " : "- "}
        {formatCurrency(amount)}
      </span>

      {isEntry ? (
        <CircleArrowUp size={20} className="text-success" />
      ) : (
        <CircleArrowDown size={20} className="text-danger" />
      )}
    </div>
  )
}
