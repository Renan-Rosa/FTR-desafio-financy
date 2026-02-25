import { gql } from "@apollo/client"

export const REGISTER_MUTATION = gql`
  mutation Register($data: RegisterInput!) {
    register(data: $data) {
      token
      refreshToken
      user {
        id
        name
        email
        createdAt
      }
    }
  }
`

export interface RegisterMutationVariables {
  data: {
    name: string
    email: string
    password: string
  }
}

export interface RegisterMutationData {
  register: {
    token: string
    refreshToken: string
    user: {
      id: string
      name: string
      email: string
      createdAt: string
    }
  }
}
