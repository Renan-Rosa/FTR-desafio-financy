import { icons, Package } from "lucide-react"
import type { LucideProps } from "lucide-react"

interface CategoryIconProps extends LucideProps {
  name: string
}

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const Icon = icons[name as keyof typeof icons]
  if (!Icon) return <Package {...props} />
  return <Icon {...props} />
}
