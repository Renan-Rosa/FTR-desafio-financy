import { useState } from "react"
import { Plus, Tag, ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DialogRoot, DialogTrigger } from "@/components/ui/dialog"
import { CategorySummaryCard } from "@/components/featured/categories/category-summary-card"
import { CategoryCard } from "@/components/featured/categories/category-card"
import { CategoryForm } from "@/components/featured/categories/category-form"
import { CategoryIcon } from "@/components/shared/category-icon"
import { useCategories } from "@/hooks/use-categories"
import type { Category } from "@/graphql/categories/list-categories.query"

export default function CategoriesPage() {
  const { loading, categories, summary, totalTransactions, createCategory, updateCategory, deleteCategory } =
    useCategories()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const mostUsed = summary?.mostUsedCategory

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
          <p className="text-sm text-gray-500">Organize suas transações por categorias</p>
        </div>

        <DialogRoot open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-brand-base px-5 text-white hover:bg-brand-dark">
              <Plus size={16} />
              Nova categoria
            </Button>
          </DialogTrigger>
          <CategoryForm
            onSubmit={createCategory as Parameters<typeof CategoryForm>[0]["onSubmit"]}
            onSuccess={() => setIsCreateOpen(false)}
          />
        </DialogRoot>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <CategorySummaryCard
          label="Total de categorias"
          value={String(summary?.totalCategories ?? 0)}
          icon={<Tag size={28} className="text-gray-600" />}
        />
        <CategorySummaryCard
          label="Total de transações"
          value={String(totalTransactions)}
          icon={<ArrowUpDown size={28} className="text-purple-base" />}
        />
        <CategorySummaryCard
          label="Categoria mais utilizada"
          value={mostUsed?.title ?? "Nenhuma"}
          icon={
            mostUsed ? (
              <CategoryIcon name={mostUsed.icon} size={28} style={{ color: mostUsed.color }} />
            ) : (
              <Tag size={28} className="text-gray-400" />
            )
          }
        />
      </div>

      {/* Categories grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-gray-500">Carregando...</div>
      ) : categories.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Nenhuma categoria criada ainda.
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-380px)] min-h-64">
          <div className="grid grid-cols-4 gap-4 pr-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onDelete={deleteCategory}
                onEdit={setEditingCategory}
              />
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Edit dialog */}
      <DialogRoot
        open={!!editingCategory}
        onOpenChange={(open) => { if (!open) setEditingCategory(null) }}
      >
        {editingCategory && (
          <CategoryForm
            editCategory={editingCategory}
            onSubmit={(data) => updateCategory(editingCategory.id, data)}
            onSuccess={() => setEditingCategory(null)}
          />
        )}
      </DialogRoot>
    </div>
  )
}
