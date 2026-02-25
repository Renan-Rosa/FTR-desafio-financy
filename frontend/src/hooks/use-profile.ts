import { useQuery, useMutation, useApolloClient } from "@apollo/client/react"
import {
  ME_QUERY,
  type MeQueryData,
  type MeQueryVariables,
} from "@/graphql/auth/queries/me.query"
import {
  UPDATE_PROFILE_MUTATION,
  type UpdateProfileMutationData,
  type UpdateProfileMutationVariables,
} from "@/graphql/auth/mutations/update-user.mutation"
import { LOGOUT_MUTATION } from "@/graphql/auth/mutations/logout.mutation"
import { useAuthStore } from "@/store/auth.store"

export function useProfile() {
  const client = useApolloClient()
  const { userId, clearAuth } = useAuthStore()

  const { data, loading } = useQuery<MeQueryData, MeQueryVariables>(ME_QUERY, {
    variables: { id: userId! },
    skip: !userId,
    fetchPolicy: "cache-and-network",
  })

  const [updateMutation] = useMutation<UpdateProfileMutationData, UpdateProfileMutationVariables>(
    UPDATE_PROFILE_MUTATION,
    { refetchQueries: [ME_QUERY] }
  )

  const [logoutMutation] = useMutation(LOGOUT_MUTATION)

  async function updateProfile(name: string) {
    await updateMutation({ variables: { data: { name } } })
  }

  async function logout() {
    try {
      await logoutMutation()
    } finally {
      clearAuth()
      await client.clearStore()
    }
  }

  return {
    loading,
    user: data?.me ?? null,
    updateProfile,
    logout,
  }
}
