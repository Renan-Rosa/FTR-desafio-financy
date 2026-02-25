import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { CircleArrowDown, CircleArrowUp, Plus } from "lucide-react"
import { useMutation } from "@apollo/client/react"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DialogContent } from "@/components/ui/dialog"
import { SelectField, type SelectOption } from "@/components/ui/select"
import { DatePicker } from "@/components/shared/date-picker"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  CREATE_TRANSACTION_MUTATION,
  type CreateTransactionMutationData,
  type CreateTransactionMutationVariables,
} from "@/graphql/transactions/create-transaction.mutation"
import {
  UPDATE_TRANSACTION_MUTATION,
  type UpdateTransactionMutationData,
  type UpdateTransactionMutationVariables,
} from "@/graphql/transactions/update-transaction.mutation"
import { LIST_TRANSACTIONS_QUERY } from "@/graphql/transactions/list-transactions.query"
import { FINANCIAL_SUMMARY_QUERY } from "@/graphql/transactions/financial-summary.query"
import { LIST_CATEGORIES_QUERY } from "@/graphql/categories/list-categories.query"
import { CATEGORY_SUMMARY_QUERY } from "@/graphql/categories/category-summary.query"
import { CategoryIcon } from "@/components/shared/category-icon"
import { cn } from "@/lib/utils"
import type { Category } from "@/graphql/categories/list-categories.query"
import type { Transaction } from "@/graphql/transactions/list-transactions.query"

const TRANSACTION_REFETCH = [
  LIST_TRANSACTIONS_QUERY,
  FINANCIAL_SUMMARY_QUERY,
  LIST_CATEGORIES_QUERY,
  CATEGORY_SUMMARY_QUERY,
]

const transactionSchema = z.object({
  type: z.enum(["ENTRY", "EXPENSE"]),
  description: z.string().min(1, "Descrição é obrigatória"),
  date: z.string().min(1, "Data é obrigatória"),
  amount: z.number().positive("Valor deve ser positivo"),
  categoryId: z.string().min(1, "Categoria é obrigatória"),
})

type TransactionFormData = z.infer<typeof transactionSchema>

interface TransactionFormProps {
  categories: Category[]
  editTransaction?: Transaction
  onSuccess: () => void
}

export function TransactionForm({ categories, editTransaction, onSuccess }: TransactionFormProps) {
  const navigate = useNavigate()
  const isEdit = !!editTransaction

  const [createMutation] = useMutation<
    CreateTransactionMutationData,
    CreateTransactionMutationVariables
  >(CREATE_TRANSACTION_MUTATION, { refetchQueries: TRANSACTION_REFETCH })

  const [updateMutation] = useMutation<
    UpdateTransactionMutationData,
    UpdateTransactionMutationVariables
  >(UPDATE_TRANSACTION_MUTATION, { refetchQueries: TRANSACTION_REFETCH })

  const form = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "EXPENSE",
      description: "",
      date: "",
      amount: 0,
      categoryId: "",
    },
  })

  useEffect(() => {
    if (editTransaction) {
      form.reset({
        type: editTransaction.type,
        description: editTransaction.description,
        date: editTransaction.date,
        amount: editTransaction.amount,
        categoryId: editTransaction.categoryId,
      })
    } else {
      form.reset({ type: "EXPENSE", description: "", date: "", amount: 0, categoryId: "" })
    }
  }, [editTransaction, form])

  const selectedType = form.watch("type")

  const categoryOptions: SelectOption[] = [
    ...(categories.length === 0
      ? [{ value: "__none__", label: "Nenhuma categoria", disabled: true }]
      : categories.map((cat) => ({
          value: cat.id,
          label: cat.title,
          icon: (
            <CategoryIcon
              name={cat.icon}
              size={14}
              style={{ color: cat.color }}
            />
          ),
        }))),
    { value: "__add__", label: "Adicionar categoria", icon: <Plus size={14} /> },
  ]

  async function handleSubmit(data: TransactionFormData) {
    try {
      if (isEdit) {
        await updateMutation({
          variables: {
            id: editTransaction.id,
            data: {
              description: data.description,
              amount: data.amount,
              date: data.date,
              type: data.type,
              categoryId: data.categoryId,
            },
          },
        })
      } else {
        await createMutation({
          variables: {
            data: {
              description: data.description,
              amount: data.amount,
              date: data.date,
              type: data.type,
              categoryId: data.categoryId,
            },
          },
        })
      }
      form.reset()
      onSuccess()
    } catch (err) {
      const message = err instanceof Error ? err.message : ""
      if (message.includes("Transaction not found")) {
        form.setError("root", { message: "Transação não encontrada." })
      } else if (message.includes("Unauthorized")) {
        form.setError("root", { message: "Sem permissão para editar esta transação." })
      } else {
        form.setError("root", { message: "Erro ao salvar transação. Tente novamente." })
      }
    }
  }

  return (
    <DialogContent
      title={isEdit ? "Editar transação" : "Nova transação"}
      description={isEdit ? "Atualize os dados da transação" : "Registre sua despesa ou receita"}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
          {/* Toggle tipo */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-border p-1">
            {(["EXPENSE", "ENTRY"] as const).map((type) => {
              const isSelected = selectedType === type
              const isExpense = type === "EXPENSE"
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => form.setValue("type", type)}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all",
                    isSelected
                      ? isExpense
                        ? "border border-danger text-danger"
                        : "border border-success text-success"
                      : "text-gray-500 hover:text-gray-700"
                  )}
                >
                  {isExpense ? (
                    <CircleArrowDown size={16} className={isSelected ? "text-danger" : "text-gray-400"} />
                  ) : (
                    <CircleArrowUp size={16} className={isSelected ? "text-success" : "text-gray-400"} />
                  )}
                  {isExpense ? "Despesa" : "Receita"}
                </button>
              )
            })}
          </div>

          {/* Descrição */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. Almoço no restaurante" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Data + Valor */}
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value ? new Date(field.value) : undefined}
                      onSelect={(date) => field.onChange(date ? date.toISOString() : "")}
                      placeholder="Selecione"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        R$
                      </span>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0,00"
                        className="pl-9"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Categoria */}
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Categoria</FormLabel>
                <FormControl>
                  <SelectField
                    value={field.value}
                    onValueChange={(v) => {
                      if (v === "__add__") {
                        navigate("/categories")
                        return
                      }
                      field.onChange(v)
                    }}
                    options={categoryOptions}
                    placeholder="Selecione"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.formState.errors.root && (
            <p className="text-sm text-danger">{form.formState.errors.root.message}</p>
          )}

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="mt-1 h-11 w-full bg-brand-base text-white hover:bg-brand-dark"
          >
            {isEdit ? "Salvar alterações" : "Salvar"}
          </Button>
        </form>
      </Form>
    </DialogContent>
  )
}
