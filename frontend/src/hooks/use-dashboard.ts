import { useQuery } from "@apollo/client/react"
import { useRefetchOnFocus } from "@/hooks/use-refetch-on-focus"
import {
  LIST_TRANSACTIONS_QUERY,
  type ListTransactionsData,
  type TransactionFiltersInput,
} from "@/graphql/transactions/list-transactions.query"
import {
  FINANCIAL_SUMMARY_QUERY,
  type FinancialSummaryData,
  type FinancialSummaryVars,
} from "@/graphql/transactions/financial-summary.query"
import {
  LIST_CATEGORIES_QUERY,
  type ListCategoriesData,
} from "@/graphql/categories/list-categories.query"
import type { TransactionItemData } from "@/components/featured/transactions/transaction-item"

const now = new Date()
const CURRENT_MONTH = now.getMonth() + 1
const CURRENT_YEAR = now.getFullYear()

const RECENT_FILTERS: TransactionFiltersInput = { page: 1, limit: 5 }

function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(2)}`
}

export function useDashboard() {
  useRefetchOnFocus([FINANCIAL_SUMMARY_QUERY, LIST_TRANSACTIONS_QUERY, LIST_CATEGORIES_QUERY])

  const { data: summaryData, loading: loadingSummary } = useQuery<
    FinancialSummaryData,
    FinancialSummaryVars
  >(FINANCIAL_SUMMARY_QUERY, {
    variables: { month: CURRENT_MONTH, year: CURRENT_YEAR },
    fetchPolicy: "cache-and-network",
  })

  const { data: txData, loading: loadingTx } = useQuery<ListTransactionsData>(
    LIST_TRANSACTIONS_QUERY,
    { variables: { filters: RECENT_FILTERS }, fetchPolicy: "cache-and-network" }
  )

  const { data: catData, loading: loadingCat } = useQuery<ListCategoriesData>(
    LIST_CATEGORIES_QUERY,
    { fetchPolicy: "cache-and-network" }
  )

  const loading = loadingSummary || loadingTx || loadingCat

  const totals = summaryData?.financialSummary ?? {
    balance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
  }

  const recentTransactions: TransactionItemData[] =
    txData?.transactions.items.map((tx) => ({
      id: tx.id,
      description: tx.description,
      date: formatDate(tx.date),
      categoryName: tx.category?.title ?? "—",
      categoryColor: tx.category?.color ?? "#9CA3AF",
      categoryIcon: tx.category?.icon ?? "Package",
      amount: tx.amount,
      type: tx.type,
    })) ?? []

  const categories = catData?.categories ?? []

  return { loading, totals, recentTransactions, categories }
}
