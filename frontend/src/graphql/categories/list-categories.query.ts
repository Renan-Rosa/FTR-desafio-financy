import { gql } from "@apollo/client"

export const LIST_CATEGORIES_QUERY = gql`
  query Categories {
    categories {
      id
      title
      description
      icon
      color
      transactionCount
      totalExpenses
    }
  }
`

export interface Category {
  id: string
  title: string
  description: string | null
  icon: string
  color: string
  transactionCount: number | null
  totalExpenses: number | null
}

export interface ListCategoriesData {
  categories: Category[]
}
