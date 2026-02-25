import { gql } from "@apollo/client"

export const UPDATE_CATEGORY_MUTATION = gql`
  mutation UpdateCategory($id: String!, $data: UpdateCategoryInput!) {
    updateCategory(id: $id, data: $data) {
      id
      title
      description
      icon
      color
    }
  }
`

export interface UpdateCategoryInput {
  title?: string
  description?: string
  icon?: string
  color?: string
}

export interface UpdateCategoryMutationData {
  updateCategory: {
    id: string
    title: string
    description: string | null
    icon: string
    color: string
  }
}

export interface UpdateCategoryMutationVariables {
  id: string
  data: UpdateCategoryInput
}
