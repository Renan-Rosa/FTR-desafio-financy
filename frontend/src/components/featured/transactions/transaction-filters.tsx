import { Search, CircleArrowUp, CircleArrowDown, Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { SelectField, type SelectOption } from "@/components/ui/select"
import { MonthPicker } from "@/components/shared/month-picker"
import type { TransactionFiltersInput } from "@/graphql/transactions/list-transactions.query"
import type { Category } from "@/graphql/categories/list-categories.query"

const TYPE_OPTIONS: SelectOption[] = [
  { value: "all", label: "Todos" },
  {
    value: "ENTRY",
    label: "Entrada",
    icon: <CircleArrowUp size={16} className="text-success" />,
  },
  {
    value: "EXPENSE",
    label: "Saída",
    icon: <CircleArrowDown size={16} className="text-danger" />,
  },
]

const ADD_CATEGORY_OPTION: SelectOption = {
  value: "__add__",
  label: "Adicionar categoria",
  icon: <Plus size={14} />,
}

interface TransactionFiltersProps {
  filters: TransactionFiltersInput
  categories: Category[]
  onFilterChange: (partial: Partial<TransactionFiltersInput>) => void
}

export function TransactionFilters({ filters, categories, onFilterChange }: TransactionFiltersProps) {
  const navigate = useNavigate()
  const typeValue = filters.type ?? "all"
  const categoryValue = filters.categoryId ?? "all"

  const categoryOptions: SelectOption[] = [
    { value: "all", label: "Todas" },
    ...(categories.length === 0
      ? [{ value: "__none__", label: "Nenhuma categoria", disabled: true }]
      : categories.map((cat) => ({ value: cat.id, label: cat.title }))),
    ADD_CATEGORY_OPTION,
  ]

  function handleCategoryChange(value: string) {
    if (value === "__add__") {
      navigate("/categories")
      return
    }
    onFilterChange({ categoryId: value === "all" ? undefined : value })
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="grid grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Buscar</span>
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              placeholder="Buscar por descrição"
              value={filters.search ?? ""}
              onChange={(e) => onFilterChange({ search: e.target.value || undefined })}
              className="pl-8"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Tipo</span>
          <SelectField
            value={typeValue}
            onValueChange={(v) =>
              onFilterChange({ type: v === "all" ? undefined : (v as "ENTRY" | "EXPENSE") })
            }
            options={TYPE_OPTIONS}
            placeholder="Todos"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Categoria</span>
          <SelectField
            value={categoryValue}
            onValueChange={handleCategoryChange}
            options={categoryOptions}
            placeholder="Todas"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Período</span>
          <MonthPicker
            month={filters.month ?? new Date().getMonth() + 1}
            year={filters.year ?? new Date().getFullYear()}
            onMonthChange={(month, year) => onFilterChange({ month, year })}
          />
        </div>
      </div>
    </div>
  )
}
