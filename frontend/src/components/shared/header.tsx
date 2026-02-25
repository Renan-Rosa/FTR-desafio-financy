import { NavLink, useNavigate } from "react-router-dom"
import { useQuery } from "@apollo/client/react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  ME_QUERY,
  type MeQueryData,
  type MeQueryVariables,
} from "@/graphql/auth/queries/me.query"
import { useAuthStore } from "@/store/auth.store"
import { getInitials } from "@/utils/get-initials"

const navLinks = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Transações", to: "/transactions" },
  { label: "Categorias", to: "/categories" },
]

export function Header() {
  const navigate = useNavigate()
  const { userId } = useAuthStore()

  const { data } = useQuery<MeQueryData, MeQueryVariables>(ME_QUERY, {
    variables: { id: userId! },
    skip: !userId,
  })

  const initials = data?.me.name ? getInitials(data.me.name) : "?"

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-3 items-center px-8">
        <img src="/logo.svg" alt="Financy" className="h-7 justify-self-start" />

        <nav className="flex items-center justify-center gap-6">
          {navLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "text-brand-base"
                    : "text-gray-600 hover:text-gray-800"
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => navigate("/profile")}
          className="group flex items-center justify-self-end"
          title="Perfil"
        >
          <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-transparent transition-all group-hover:ring-brand-base">
            <AvatarFallback className="bg-gray-300 text-sm font-semibold text-gray-800">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </div>
    </header>
  )
}
