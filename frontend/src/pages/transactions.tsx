import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DialogRoot, DialogTrigger } from "@/components/ui/dialog"
import { TransactionFilters } from "@/components/featured/transactions/transaction-filters"
import { TransactionsTable } from "@/components/featured/transactions/transactions-table"
import { TransactionForm } from "@/components/featured/transactions/transaction-form"
import { useTransactions } from "@/hooks/use-transactions"
import type { Transaction } from "@/graphql/transactions/list-transactions.query"

export default function TransactionsPage() {
  const { loading, filters, transactions, categories, setPage, updateFilter, deleteTransaction } =
    useTransactions()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transações</h1>
          <p className="text-sm text-gray-500">Gerencie todas as suas transações financeiras</p>
        </div>

        <DialogRoot open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-brand-base px-5 text-white hover:bg-brand-dark">
              <Plus size={16} />
              Nova transação
            </Button>
          </DialogTrigger>
          <TransactionForm
            categories={categories}
            onSuccess={() => setIsCreateOpen(false)}
          />
        </DialogRoot>
      </div>

      <TransactionFilters
        filters={filters}
        categories={categories}
        onFilterChange={updateFilter}
      />

      <TransactionsTable
        items={transactions.items}
        total={transactions.total}
        page={transactions.page}
        limit={transactions.limit}
        loading={loading}
        onPageChange={setPage}
        onDelete={deleteTransaction}
        onEdit={setEditingTransaction}
      />

      {/* Edit dialog */}
      <DialogRoot
        open={!!editingTransaction}
        onOpenChange={(open) => { if (!open) setEditingTransaction(null) }}
      >
        {editingTransaction && (
          <TransactionForm
            categories={categories}
            editTransaction={editingTransaction}
            onSuccess={() => setEditingTransaction(null)}
          />
        )}
      </DialogRoot>
    </div>
  )
}
