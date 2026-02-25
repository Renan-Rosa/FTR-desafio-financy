import { cn } from "@/lib/utils"

export type TagColor =
  | "green"
  | "blue"
  | "orange"
  | "pink"
  | "yellow"
  | "purple"
  | "red"

const colorMap: Record<TagColor, string> = {
  green: "bg-green-light text-green-dark",
  blue: "bg-blue-light text-blue-dark",
  orange: "bg-orange-light text-orange-dark",
  pink: "bg-pink-light text-pink-dark",
  yellow: "bg-yellow-light text-yellow-dark",
  purple: "bg-purple-light text-purple-dark",
  red: "bg-red-light text-red-dark",
}

function isTagColor(color: string): color is TagColor {
  return color in colorMap
}

interface CategoryTagProps {
  label: string
  color: string
  className?: string
}

export function CategoryTag({ label, color, className }: CategoryTagProps) {
  const base = "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"

  if (isTagColor(color)) {
    return (
      <span className={cn(base, colorMap[color], className)}>{label}</span>
    )
  }

  return (
    <span
      className={cn(base, className)}
      style={{ backgroundColor: `${color}22`, color }}
    >
      {label}
    </span>
  )
}
