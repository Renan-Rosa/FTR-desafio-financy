import { gql } from "@apollo/client"

export const CATEGORY_SUMMARY_QUERY = gql`
  query CategorySummary {
    categorySummary {
      mostUsedCategory {
        id
        title
        icon
        color
      }
      mostUsedCategoryTransactionCount
      totalCategories
    }
  }
`

export interface CategorySummaryOutput {
  mostUsedCategory: {
    id: string
    title: string
    icon: string
    color: string
  } | null
  mostUsedCategoryTransactionCount: number
  totalCategories: number
}

export interface CategorySummaryData {
  categorySummary: CategorySummaryOutput
}
