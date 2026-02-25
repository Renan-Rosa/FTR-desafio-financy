import { gql } from "@apollo/client"

export const CREATE_CATEGORY_MUTATION = gql`
  mutation CreateCategory($data: CreateCategoryInput!) {
    createCategory(data: $data) {
      id
      title
      description
      icon
      color
    }
  }
`

export interface CreateCategoryInput {
  title: string
  description?: string
  icon: string
  color: string
}

export interface CreateCategoryMutationData {
  createCategory: {
    id: string
    title: string
    description: string | null
    icon: string
    color: string
  }
}

export interface CreateCategoryMutationVariables {
  data: CreateCategoryInput
}
