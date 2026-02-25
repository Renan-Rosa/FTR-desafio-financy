import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from "@apollo/client"
import { setContext } from "@apollo/client/link/context"

const httpLink = new HttpLink({
    uri: import.meta.env.VITE_BACKEND_URL ?? "http://localhost:4000/graphql",
})

const authLink = setContext((_, { headers }) => {
    const auth = localStorage.getItem("auth")
    const token = auth ? (JSON.parse(auth) as { state: { token: string | null } }).state.token : null

    return {
        headers: {
            ...headers,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    }
})

export const apolloClient = new ApolloClient({
    link: ApolloLink.from([authLink, httpLink]),
    cache: new InMemoryCache(),
})
