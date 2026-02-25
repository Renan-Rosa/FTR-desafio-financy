import { gql } from "@apollo/client"

export const ME_QUERY = gql`
  query Me($id: String!) {
    me(id: $id) {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`

export interface MeQueryVariables {
  id: string
}

export interface MeQueryData {
  me: {
    id: string
    name: string
    email: string
    createdAt: string
    updatedAt: string
  }
}
