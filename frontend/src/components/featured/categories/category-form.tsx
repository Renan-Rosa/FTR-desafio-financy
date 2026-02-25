import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Utensils, ShoppingCart, DollarSign, Car, Home, Pill,
  Gamepad2, Plane, Smartphone, GraduationCap, Briefcase, Trophy,
  Music, BookOpen, Gift, Zap, Wrench, Dog,
  Pizza, Clapperboard, Laptop, Star, Building2, Target,
  Heart, Leaf, Palette, Shield, Dumbbell, Sparkles,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DialogContent } from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { CategoryIcon } from "@/components/shared/category-icon"
import type { Category } from "@/graphql/categories/list-categories.query"
import type { CreateCategoryInput } from "@/graphql/categories/create-category.mutation"
import type { UpdateCategoryInput } from "@/graphql/categories/update-category.mutation"

const ICON_OPTIONS: Array<{ name: string; Icon: LucideIcon }> = [
  { name: "Utensils", Icon: Utensils },
  { name: "ShoppingCart", Icon: ShoppingCart },
  { name: "DollarSign", Icon: DollarSign },
  { name: "Car", Icon: Car },
  { name: "Home", Icon: Home },
  { name: "Pill", Icon: Pill },
  { name: "Gamepad2", Icon: Gamepad2 },
  { name: "Plane", Icon: Plane },
  { name: "Smartphone", Icon: Smartphone },
  { name: "GraduationCap", Icon: GraduationCap },
  { name: "Briefcase", Icon: Briefcase },
  { name: "Trophy", Icon: Trophy },
  { name: "Music", Icon: Music },
  { name: "BookOpen", Icon: BookOpen },
  { name: "Gift", Icon: Gift },
  { name: "Zap", Icon: Zap },
  { name: "Wrench", Icon: Wrench },
  { name: "Dog", Icon: Dog },
  { name: "Pizza", Icon: Pizza },
  { name: "Clapperboard", Icon: Clapperboard },
  { name: "Laptop", Icon: Laptop },
  { name: "Star", Icon: Star },
  { name: "Building2", Icon: Building2 },
  { name: "Target", Icon: Target },
  { name: "Heart", Icon: Heart },
  { name: "Leaf", Icon: Leaf },
  { name: "Palette", Icon: Palette },
  { name: "Shield", Icon: Shield },
  { name: "Dumbbell", Icon: Dumbbell },
  { name: "Sparkles", Icon: Sparkles },
]

const COLOR_OPTIONS = [
  "#6366F1", "#EC4899", "#EF4444", "#F97316",
  "#EAB308", "#22C55E", "#14B8A6", "#3B82F6",
  "#8B5CF6", "#06B6D4", "#F43F5E", "#84CC16",
  "#A78BFA", "#FB923C", "#34D399", "#60A5FA",
]

const categorySchema = z.object({
  title: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  icon: z.string().min(1, "Selecione um ícone"),
  color: z.string().min(1, "Selecione uma cor"),
})

type CategoryFormData = z.infer<typeof categorySchema>

interface CategoryFormProps {
  editCategory?: Category
  onSubmit: (data: CreateCategoryInput | UpdateCategoryInput) => Promise<void>
  onSuccess: () => void
}

export function CategoryForm({ editCategory, onSubmit, onSuccess }: CategoryFormProps) {
  const isEdit = !!editCategory

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      title: "",
      description: "",
      icon: "",
      color: "",
    },
  })

  useEffect(() => {
    if (editCategory) {
      form.reset({
        title: editCategory.title,
        description: editCategory.description ?? "",
        icon: editCategory.icon,
        color: editCategory.color,
      })
    } else {
      form.reset({ title: "", description: "", icon: "", color: "" })
    }
  }, [editCategory, form])

  const selectedIcon = form.watch("icon")
  const selectedColor = form.watch("color")

  async function handleSubmit(data: CategoryFormData) {
    try {
      await onSubmit({
        title: data.title,
        description: data.description || undefined,
        icon: data.icon,
        color: data.color,
      })
      form.reset()
      onSuccess()
    } catch (err) {
      const message = err instanceof Error ? err.message : ""
      if (message.includes("Category with this title already exists")) {
        form.setError("title", { message: "Já existe uma categoria com este nome" })
      } else {
        form.setError("root", { message: "Erro ao salvar categoria. Tente novamente." })
      }
    }
  }

  return (
    <DialogContent
      title={isEdit ? "Editar categoria" : "Nova categoria"}
      description={isEdit ? "Atualize os dados da categoria" : "Organize suas transações por categorias"}
      className="max-h-[90vh] overflow-y-auto"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. Alimentação" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Descrição{" "}
                  <span className="font-normal text-gray-400">(opcional)</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Descrição da categoria" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Ícone */}
          <FormField
            control={form.control}
            name="icon"
            render={() => (
              <FormItem>
                <FormLabel>Ícone</FormLabel>
                <FormControl>
                  <div className="grid grid-cols-6 gap-2">
                    {ICON_OPTIONS.map(({ name, Icon }) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => form.setValue("icon", name, { shouldValidate: true })}
                        className={cn(
                          "flex h-10 w-full items-center justify-center rounded-md border transition-all",
                          selectedIcon === name
                            ? "border-brand-base bg-green-50 ring-1 ring-brand-base"
                            : "border-border hover:border-gray-400"
                        )}
                      >
                        <Icon size={18} className={selectedIcon === name ? "text-brand-base" : "text-gray-600"} />
                      </button>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Cor */}
          <FormField
            control={form.control}
            name="color"
            render={() => (
              <FormItem>
                <FormLabel>Cor</FormLabel>
                <FormControl>
                  <div className="grid grid-cols-8 gap-2">
                    {COLOR_OPTIONS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => form.setValue("color", hex, { shouldValidate: true })}
                        className={cn(
                          "h-8 w-full rounded-md border-2 transition-all",
                          selectedColor === hex
                            ? "border-gray-900 scale-105"
                            : "border-transparent hover:scale-105"
                        )}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Preview */}
          {selectedIcon && selectedColor && (
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${selectedColor}22` }}
              >
                <CategoryIcon name={selectedIcon} size={20} style={{ color: selectedColor }} />
              </div>
              <span
                className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ backgroundColor: `${selectedColor}22`, color: selectedColor }}
              >
                {form.watch("title") || "Preview"}
              </span>
            </div>
          )}

          {form.formState.errors.root && (
            <p className="text-sm text-danger">{form.formState.errors.root.message}</p>
          )}

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="h-11 w-full bg-brand-base text-white hover:bg-brand-dark"
          >
            {isEdit ? "Salvar alterações" : "Criar categoria"}
          </Button>
        </form>
      </Form>
    </DialogContent>
  )
}
