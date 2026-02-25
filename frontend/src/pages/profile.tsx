import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { User, Mail, LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useProfile } from "@/hooks/use-profile"
import { getInitials } from "@/utils/get-initials"

const profileSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, loading, updateProfile, logout } = useProfile()

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "" },
  })

  useEffect(() => {
    if (user) {
      form.reset({ name: user.name })
    }
  }, [user, form])

  async function handleSubmit(data: ProfileFormData) {
    try {
      await updateProfile(data.name)
      form.reset({ name: data.name })
    } catch {
      form.setError("root", { message: "Erro ao salvar alterações. Tente novamente." })
    }
  }

  async function handleLogout() {
    await logout()
    navigate("/")
  }

  const initials = user?.name ? getInitials(user.name) : "?"

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 shadow-sm">
        {/* Avatar + info */}
        <div className="mb-6 flex flex-col items-center gap-2">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="bg-gray-200 text-xl font-semibold text-gray-700">
              {loading ? "..." : initials}
            </AvatarFallback>
          </Avatar>
          <p className="text-lg font-bold text-gray-900">{user?.name ?? "—"}</p>
          <p className="text-sm text-gray-500">{user?.email ?? "—"}</p>
        </div>

        <div className="mb-6 border-t border-border" />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome completo</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User
                        size={16}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <Input placeholder="Seu nome" className="pl-9" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>E-mail</FormLabel>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <Input
                  value={user?.email ?? ""}
                  disabled
                  className="pl-9 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
              <p className="text-xs text-gray-400">O e-mail não pode ser alterado</p>
            </FormItem>

            {form.formState.errors.root && (
              <p className="text-sm text-danger">{form.formState.errors.root.message}</p>
            )}

            <Button
              type="submit"
              disabled={form.formState.isSubmitting || loading}
              className="h-11 w-full bg-brand-base text-white hover:bg-brand-dark"
            >
              Salvar alterações
            </Button>
          </form>
        </Form>

        <Button
          type="button"
          variant="outline"
          onClick={handleLogout}
          className="mt-3 h-11 w-full gap-2 border-border text-danger hover:border-danger hover:bg-red-50 hover:text-danger"
        >
          <LogOut size={16} />
          Sair da conta
        </Button>
      </div>
    </div>
  )
}
