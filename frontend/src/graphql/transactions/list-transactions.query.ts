import { gql } from "@apollo/client"

export const LIST_TRANSACTIONS_QUERY = gql`
  query Transactions($filters: TransactionFiltersInput) {
    transactions(filters: $filters) {
      items {
        id
        description
        amount
        date
        type
        categoryId
        category {
          id
          title
          icon
          color
        }
      }
      total
      page
      limit
    }
  }
`

export interface TransactionCategory {
  id: string
  title: string
  icon: string
  color: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  date: string
  type: "ENTRY" | "EXPENSE"
  categoryId: string
  category: TransactionCategory | null
}

export interface TransactionFiltersInput {
  search?: string
  type?: "ENTRY" | "EXPENSE"
  categoryId?: string
  month?: number
  year?: number
  page?: number
  limit?: number
}

export interface ListTransactionsData {
  transactions: {
    items: Transaction[]
    total: number
    page: number
    limit: number
  }
}
