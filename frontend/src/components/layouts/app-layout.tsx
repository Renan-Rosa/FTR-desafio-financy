import { Outlet } from "react-router-dom"
import { Header } from "@/components/shared/header"

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
