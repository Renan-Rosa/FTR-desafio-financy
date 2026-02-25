import { useMemo } from "react"
import { useQuery, useMutation } from "@apollo/client/react"
import { useRefetchOnFocus } from "@/hooks/use-refetch-on-focus"
import {
  LIST_CATEGORIES_QUERY,
  type ListCategoriesData,
} from "@/graphql/categories/list-categories.query"
import {
  CATEGORY_SUMMARY_QUERY,
  type CategorySummaryData,
} from "@/graphql/categories/category-summary.query"
import { LIST_TRANSACTIONS_QUERY } from "@/graphql/transactions/list-transactions.query"
import {
  CREATE_CATEGORY_MUTATION,
  type CreateCategoryMutationData,
  type CreateCategoryMutationVariables,
  type CreateCategoryInput,
} from "@/graphql/categories/create-category.mutation"
import {
  UPDATE_CATEGORY_MUTATION,
  type UpdateCategoryMutationData,
  type UpdateCategoryMutationVariables,
  type UpdateCategoryInput,
} from "@/graphql/categories/update-category.mutation"
import {
  DELETE_CATEGORY_MUTATION,
  type DeleteCategoryMutationData,
  type DeleteCategoryMutationVariables,
} from "@/graphql/categories/delete-category.mutation"

// create: só precisa atualizar categorias
const CREATE_REFETCH = [LIST_CATEGORIES_QUERY, CATEGORY_SUMMARY_QUERY]
// update/delete: title/color/icon mudam o join em transações também
const MUTATE_REFETCH = [LIST_CATEGORIES_QUERY, CATEGORY_SUMMARY_QUERY, LIST_TRANSACTIONS_QUERY]

export function useCategories() {
  useRefetchOnFocus([LIST_CATEGORIES_QUERY, CATEGORY_SUMMARY_QUERY])

  const { data: catData, loading } = useQuery<ListCategoriesData>(LIST_CATEGORIES_QUERY, {
    fetchPolicy: "cache-and-network",
  })
  const { data: summaryData } = useQuery<CategorySummaryData>(CATEGORY_SUMMARY_QUERY, {
    fetchPolicy: "cache-and-network",
  })

  const [createMutation] = useMutation<CreateCategoryMutationData, CreateCategoryMutationVariables>(
    CREATE_CATEGORY_MUTATION,
    { refetchQueries: CREATE_REFETCH }
  )
  const [updateMutation] = useMutation<UpdateCategoryMutationData, UpdateCategoryMutationVariables>(
    UPDATE_CATEGORY_MUTATION,
    { refetchQueries: MUTATE_REFETCH }
  )
  const [deleteMutation] = useMutation<DeleteCategoryMutationData, DeleteCategoryMutationVariables>(
    DELETE_CATEGORY_MUTATION,
    { refetchQueries: MUTATE_REFETCH }
  )

  const totalTransactions = useMemo(
    () => catData?.categories.reduce((sum, cat) => sum + (cat.transactionCount ?? 0), 0) ?? 0,
    [catData]
  )

  async function createCategory(data: CreateCategoryInput) {
    await createMutation({ variables: { data } })
  }

  async function updateCategory(id: string, data: UpdateCategoryInput) {
    await updateMutation({ variables: { id, data } })
  }

  async function deleteCategory(id: string) {
    await deleteMutation({ variables: { id } })
  }

  return {
    loading,
    categories: catData?.categories ?? [],
    summary: summaryData?.categorySummary ?? null,
    totalTransactions,
    createCategory,
    updateCategory,
    deleteCategory,
  }
}
