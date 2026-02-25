import { useEffect, useRef } from "react"
import { useApolloClient } from "@apollo/client/react"
import type { DocumentNode } from "@apollo/client"

export function useRefetchOnFocus(queries: DocumentNode[]) {
  const client = useApolloClient()
  const queriesRef = useRef(queries)

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        client.refetchQueries({ include: queriesRef.current })
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [client])
}
