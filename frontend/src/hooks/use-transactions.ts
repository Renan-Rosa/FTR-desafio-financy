import { useState } from "react"
import { useQuery, useMutation } from "@apollo/client/react"
import { useRefetchOnFocus } from "@/hooks/use-refetch-on-focus"
import {
  LIST_TRANSACTIONS_QUERY,
  type ListTransactionsData,
  type TransactionFiltersInput,
} from "@/graphql/transactions/list-transactions.query"
import {
  LIST_CATEGORIES_QUERY,
  type ListCategoriesData,
} from "@/graphql/categories/list-categories.query"
import { CATEGORY_SUMMARY_QUERY } from "@/graphql/categories/category-summary.query"
import { FINANCIAL_SUMMARY_QUERY } from "@/graphql/transactions/financial-summary.query"
import {
  DELETE_TRANSACTION_MUTATION,
  type DeleteTransactionMutationData,
  type DeleteTransactionMutationVariables,
} from "@/graphql/transactions/delete-transaction.mutation"

const now = new Date()

const DEFAULT_FILTERS: TransactionFiltersInput = {
  page: 1,
  limit: 10,
  month: now.getMonth() + 1,
  year: now.getFullYear(),
}

export function useTransactions() {
  const [filters, setFilters] = useState<TransactionFiltersInput>(DEFAULT_FILTERS)

  useRefetchOnFocus([LIST_TRANSACTIONS_QUERY, FINANCIAL_SUMMARY_QUERY, LIST_CATEGORIES_QUERY, CATEGORY_SUMMARY_QUERY])

  const { data: txData, loading } = useQuery<ListTransactionsData>(
    LIST_TRANSACTIONS_QUERY,
    { variables: { filters }, fetchPolicy: "cache-and-network" }
  )

  const { data: catData } = useQuery<ListCategoriesData>(LIST_CATEGORIES_QUERY, {
    fetchPolicy: "cache-and-network",
  })

  const [deleteMutation] = useMutation<
    DeleteTransactionMutationData,
    DeleteTransactionMutationVariables
  >(DELETE_TRANSACTION_MUTATION, {
    refetchQueries: [LIST_TRANSACTIONS_QUERY, FINANCIAL_SUMMARY_QUERY, LIST_CATEGORIES_QUERY, CATEGORY_SUMMARY_QUERY],
  })

  function setPage(page: number) {
    setFilters((prev) => ({ ...prev, page }))
  }

  function updateFilter(partial: Partial<TransactionFiltersInput>) {
    setFilters((prev) => ({ ...prev, ...partial, page: 1 }))
  }

  async function deleteTransaction(id: string) {
    await deleteMutation({ variables: { id } })
  }

  const transactions = txData?.transactions ?? { items: [], total: 0, page: 1, limit: 10 }

  return {
    loading,
    filters,
    transactions,
    categories: catData?.categories ?? [],
    setPage,
    updateFilter,
    deleteTransaction,
  }
}
