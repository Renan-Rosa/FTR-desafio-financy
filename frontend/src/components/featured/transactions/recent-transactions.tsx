import { ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  TransactionItem,
  type TransactionItemData,
} from "@/components/featured/transactions/transaction-item"

interface RecentTransactionsProps {
  transactions: TransactionItemData[]
  loading?: boolean
  onViewAll?: () => void
  onNewTransaction?: () => void
}

export function RecentTransactions({ transactions, loading, onViewAll, onNewTransaction }: RecentTransactionsProps) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Transações recentes
        </span>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm font-medium text-brand-base transition-colors hover:text-brand-dark"
        >
          Ver todas
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="border w-full" />

      <div>
        {loading ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">Carregando...</div>
        ) : transactions.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">
            Nenhuma transação encontrada.
          </div>
        ) : (
          transactions.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))
        )}
      </div>

      <Button
        variant="link"
        onClick={onNewTransaction}
        className="w-full gap-2 text-brand-base hover:text-brand-dark"
      >
        <Plus size={16} />
        Nova transação
      </Button>
    </div>
  )
}
