import { RegisterForm } from "@/components/featured/auth/register-form"

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <img src="/logo.svg" alt="Financy" className="mb-8 h-8" />

      <div className="w-full max-w-110 rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-card-foreground">Criar conta</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Comece a controlar suas finanças ainda hoje
          </p>
        </div>

        <RegisterForm />
      </div>
    </main>
  )
}
