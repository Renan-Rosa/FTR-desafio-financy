import { gql } from "@apollo/client"

export const UPDATE_PROFILE_MUTATION = gql`
  mutation UpdateProfile($data: UpdateProfileInput!) {
    updateProfile(data: $data) {
      id
      name
      email
      updatedAt
    }
  }
`

export interface UpdateProfileInput {
  name?: string
}

export interface UpdateProfileMutationData {
  updateProfile: {
    id: string
    name: string
    email: string
    updatedAt: string
  }
}

export interface UpdateProfileMutationVariables {
  data: UpdateProfileInput
}
