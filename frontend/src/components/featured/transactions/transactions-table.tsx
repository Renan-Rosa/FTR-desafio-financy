import { Trash, SquarePen, CircleArrowUp, CircleArrowDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryTag } from "@/components/shared/category-tag"
import { CategoryIcon } from "@/components/shared/category-icon"
import { formatCurrency } from "@/utils/format-currency"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/graphql/transactions/list-transactions.query"
import { formatDate } from "@/utils/format-date"

const COLUMNS = ["DESCRIÇÃO", "DATA", "CATEGORIA", "TIPO", "VALOR", "AÇÕES"]



interface TransactionsTableProps {
  items: Transaction[]
  total: number
  page: number
  limit: number
  loading: boolean
  onPageChange: (page: number) => void
  onDelete: (id: string) => void
  onEdit?: (transaction: Transaction) => void
}

export function TransactionsTable({
  items,
  total,
  page,
  limit,
  loading,
  onPageChange,
  onDelete,
  onEdit,
}: TransactionsTableProps) {
  const totalPages = Math.ceil(total / limit)
  const from = total === 0 ? 0 : (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => {
    if (totalPages <= 5) return true
    if (p === 1 || p === totalPages) return true
    return Math.abs(p - page) <= 1
  })

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-4 border-b border-border px-6 py-3">
        {COLUMNS.map((col) => (
          <span key={col} className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {col}
          </span>
        ))}
      </div>

      {loading ? (
        <div className="px-6 py-10 text-center text-sm text-gray-500">Carregando...</div>
      ) : items.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-gray-500">
          Nenhuma transação encontrada.
        </div>
      ) : (
        items.map((tx) => {
          const isEntry = tx.type === "ENTRY"
          return (
            <div
              key={tx.id}
              className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] items-center gap-4 border-b border-border px-6 py-4 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${tx.category?.color ?? "#9CA3AF"}22` }}
                >
                  <CategoryIcon
                    name={tx.category?.icon ?? "Package"}
                    size={17}
                    style={{ color: tx.category?.color ?? "#9CA3AF" }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900">{tx.description}</span>
              </div>

              <span className="text-sm text-gray-600">{formatDate(tx.date)}</span>

              <CategoryTag
                label={tx.category?.title ?? "—"}
                color={tx.category?.color ?? "#9CA3AF"}
                className="w-fit"
              />

              <div className="flex items-center gap-1.5">
                {isEntry ? (
                  <CircleArrowUp size={15} className="text-success" />
                ) : (
                  <CircleArrowDown size={15} className="text-danger" />
                )}
                <span className={cn("text-sm font-medium", isEntry ? "text-success" : "text-danger")}>
                  {isEntry ? "Entrada" : "Saída"}
                </span>
              </div>

              <span className={cn("text-sm font-semibold")}>
                {isEntry ? "+ " : "- "}{formatCurrency(tx.amount)}
              </span>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => onDelete(tx.id)}
                  className="text-gray-400 hover:text-danger"
                >
                  <Trash size={15} />
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => onEdit?.(tx)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <SquarePen size={15} />
                </Button>
              </div>
            </div>
          )
        })
      )}

      {total > 0 && (
        <div className="flex items-center justify-between px-6 py-4">
          <span className="text-sm text-gray-500">
            {from} a {to} | {total} resultados
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="text-gray-600"
            >
              <ChevronLeft size={16} />
            </Button>
            {pageNumbers.map((p) => (
              <Button
                key={p}
                variant="ghost"
                size="icon-sm"
                onClick={() => onPageChange(p)}
                className={cn(
                  "text-sm",
                  p === page
                    ? "bg-brand-base text-white hover:bg-brand-dark"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon-sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="text-gray-600"
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
