import { useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeClosed, Lock, Mail, UserRoundPlus } from "lucide-react"
import { useMutation } from "@apollo/client/react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  LOGIN_MUTATION,
  type LoginMutationData,
  type LoginMutationVariables,
} from "@/graphql/auth/mutations/login.mutation"
import { useAuthStore } from "@/store/auth.store"

const loginSchema = z.object({
  email: z.email("Insira um e-mail válido").min(1, "E-mail é obrigatório"),
  password: z.string().min(6, "Senha precisa ter no mínimo 6 caracteres"),
  rememberMe: z.boolean(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)

  const [loginMutation] = useMutation<LoginMutationData, LoginMutationVariables>(
    LOGIN_MUTATION
  )

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  async function handleSubmit(data: LoginFormData) {
    try {
      const result = await loginMutation({
        variables: { data: { email: data.email, password: data.password } },
      })

      const token = result.data?.login.token
      const refreshToken = result.data?.login.refreshToken
      const userId = result.data?.login.user.id

      if (!token || !refreshToken || !userId) return

      setAuth(token, refreshToken, userId)
      navigate("/dashboard")
    } catch {
      form.setError("root", {
        message: "E-mail ou senha inválidos",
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
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-between">
          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-[state=checked]:border-brand-base data-[state=checked]:bg-brand-base"
                  />
                </FormControl>
                <Label className="cursor-pointer text-sm font-normal text-muted-foreground">
                  Lembrar-me
                </Label>
              </FormItem>
            )}
          />

          <Button
            variant="link"
            onClick={() => navigate("/forgot-password")}
            className="text-sm font-medium text-brand-base transition-colors"
          >
            Recuperar senha
          </Button>
        </div>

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
          Entrar
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-muted-foreground">ou</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Ainda não tem uma conta?
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/register")}
          className="h-11 w-full gap-2 rounded-lg border-input text-foreground hover:bg-secondary"
        >
          <UserRoundPlus size={16} />
          Criar conta
        </Button>
      </form>
    </Form>
  )
}
