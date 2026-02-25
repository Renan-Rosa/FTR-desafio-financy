import { useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeClosed, Lock, Mail, LogIn, UserRound } from "lucide-react"
import { useMutation } from "@apollo/client/react"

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
import {
  REGISTER_MUTATION,
  type RegisterMutationData,
  type RegisterMutationVariables,
} from "@/graphql/auth/mutations/register.mutation"
import { useAuthStore } from "@/store/auth.store"

const registerSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  email: z.email("Insira um e-mail válido").min(1, "E-mail é obrigatório"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
})

type RegisterFormData = z.infer<typeof registerSchema>

export function RegisterForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)

  const [registerMutation] = useMutation<RegisterMutationData, RegisterMutationVariables>(
    REGISTER_MUTATION
  )

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  async function handleSubmit(data: RegisterFormData) {
    try {
      const result = await registerMutation({
        variables: { data },
      })

      const token = result.data?.register.token
      const refreshToken = result.data?.register.refreshToken
      const userId = result.data?.register.user.id

      if (!token || !refreshToken || !userId) return

      setAuth(token, refreshToken, userId)
      navigate("/dashboard")
    } catch {
      form.setError("root", {
        message: "Não foi possível criar a conta. Tente novamente.",
      })
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="flex flex-col gap-5"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-foreground">
                Nome completo
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <UserRound
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    {...field}
                    type="text"
                    placeholder="Seu nome completo"
                    className="h-11 rounded-lg border-input pl-9 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-foreground">
                E-mail
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    {...field}
                    type="email"
                    placeholder="mail@exemplo.com"
                    className="h-11 rounded-lg border-input pl-9 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm font-medium text-foreground">
                Senha
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    {...field}
                    type={showPassword ? "text" : "password"}
                    placeholder="Digite sua senha"
                    className="h-11 rounded-lg border-input pl-9 pr-10 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showPassword ? <Eye size={16} /> : <EyeClosed size={16} />}
                  </button>
                </div>
              </FormControl>
              <p className="text-xs text-muted-foreground">
                A senha deve ter no mínimo 8 caracteres
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root && (
          <p className="text-sm text-danger">
            {form.formState.errors.root.message}
          </p>
        )}

        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="h-11 w-full rounded-lg bg-brand-base hover:bg-brand-dark text-sm font-medium text-primary-foreground"
        >
          Cadastrar
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-muted-foreground">ou</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Já tem uma conta?
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/login")}
          className="h-11 w-full gap-2 rounded-lg border-input text-foreground hover:bg-secondary"
        >
          <LogIn size={16} />
          Fazer login
        </Button>
      </form>
    </Form>
  )
}
