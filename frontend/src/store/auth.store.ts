import { create } from "zustand"
import { persist } from "zustand/middleware"

interface AuthState {
  token: string | null
  refreshToken: string | null
  userId: string | null
  setAuth: (token: string, refreshToken: string, userId: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      userId: null,
      setAuth: (token, refreshToken, userId) => set({ token, refreshToken, userId }),
      clearAuth: () => set({ token: null, refreshToken: null, userId: null }),
    }),
    {
      name: "auth",
    }
  )
)
