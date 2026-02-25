import { gql } from "@apollo/client"

export const DELETE_CATEGORY_MUTATION = gql`
  mutation DeleteCategory($id: String!) {
    deleteCategory(id: $id)
  }
`

export interface DeleteCategoryMutationData {
  deleteCategory: boolean
}

export interface DeleteCategoryMutationVariables {
  id: string
}
