import { gql } from "@apollo/client"

export const LOGIN_MUTATION = gql`
  mutation Login($data: LoginInput!) {
    login(data: $data) {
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

export interface LoginMutationVariables {
  data: {
    email: string
    password: string
  }
}

export interface LoginMutationData {
  login: {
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
