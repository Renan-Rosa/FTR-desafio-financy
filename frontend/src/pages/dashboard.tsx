import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { CircleArrowDown, CircleArrowUp, Wallet } from "lucide-react"
import { SummaryCard } from "@/components/featured/dashboard/summary-card"
import { RecentTransactions } from "@/components/featured/transactions/recent-transactions"
import { CategoriesSummary } from "@/components/featured/categories/categories-summary"
import { TransactionForm } from "@/components/featured/transactions/transaction-form"
import { DialogRoot } from "@/components/ui/dialog"
import { useDashboard } from "@/hooks/use-dashboard"
import { formatCurrency } from "@/utils/format-currency"

export default function DashboardPage() {
  const navigate = useNavigate()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const { loading, totals, recentTransactions, categories } = useDashboard()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard
          label="Saldo total"
          value={formatCurrency(totals.balance)}
          icon={<Wallet size={20} className="text-purple-base" />}
        />
        <SummaryCard
          label="Receitas do mês"
          value={formatCurrency(totals.monthlyIncome)}
          icon={<CircleArrowUp size={20} className="text-green-dark" />}
        />
        <SummaryCard
          label="Despesas do mês"
          value={formatCurrency(totals.monthlyExpenses)}
          icon={<CircleArrowDown size={20} className="text-danger" />}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <RecentTransactions
            transactions={recentTransactions}
            loading={loading}
            onViewAll={() => navigate("/transactions")}
            onNewTransaction={() => setIsCreateOpen(true)}
          />
        </div>
        <div className="col-span-1">
          <CategoriesSummary
            categories={categories}
            loading={loading}
            onManage={() => navigate("/categories")}
          />
        </div>
      </div>

      <DialogRoot open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <TransactionForm
          categories={categories}
          onSuccess={() => setIsCreateOpen(false)}
        />
      </DialogRoot>
    </div>
  )
}
