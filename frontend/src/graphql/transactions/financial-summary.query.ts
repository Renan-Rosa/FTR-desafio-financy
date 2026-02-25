import { gql } from "@apollo/client"

export const FINANCIAL_SUMMARY_QUERY = gql`
  query FinancialSummary($month: Int!, $year: Int!) {
    financialSummary(month: $month, year: $year) {
      balance
      monthlyIncome
      monthlyExpenses
    }
  }
`

export interface FinancialSummary {
  balance: number
  monthlyIncome: number
  monthlyExpenses: number
}

export interface FinancialSummaryData {
  financialSummary: FinancialSummary
}

export interface FinancialSummaryVars {
  month: number
  year: number
}
