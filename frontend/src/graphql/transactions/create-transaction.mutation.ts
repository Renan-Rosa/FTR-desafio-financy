import { gql } from "@apollo/client"

export const CREATE_TRANSACTION_MUTATION = gql`
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
      id
      description
      amount
      date
      type
      categoryId
      createdAt
    }
  }
`

export interface CreateTransactionInput {
  description: string
  amount: number
  date: string
  type: "ENTRY" | "EXPENSE"
  categoryId: string
}

export interface CreateTransactionMutationData {
  createTransaction: {
    id: string
    description: string
    amount: number
    date: string
    type: "ENTRY" | "EXPENSE"
    categoryId: string
    createdAt: string
  }
}

export interface CreateTransactionMutationVariables {
  data: CreateTransactionInput
}
