import { gql } from "@apollo/client"

export const UPDATE_TRANSACTION_MUTATION = gql`
  mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
    updateTransaction(id: $id, data: $data) {
      id
      description
      amount
      date
      type
      categoryId
      updatedAt
    }
  }
`

export interface UpdateTransactionInput {
  description?: string
  amount?: number
  date?: string
  type?: "ENTRY" | "EXPENSE"
  categoryId?: string
}

export interface UpdateTransactionMutationData {
  updateTransaction: {
    id: string
    description: string
    amount: number
    date: string
    type: "ENTRY" | "EXPENSE"
    categoryId: string
    updatedAt: string
  }
}

export interface UpdateTransactionMutationVariables {
  id: string
  data: UpdateTransactionInput
}
