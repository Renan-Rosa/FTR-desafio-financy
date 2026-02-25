import type { ReactNode } from "react"
import { Select } from "radix-ui"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

interface SelectFieldProps {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
}

export function SelectField({
  value,
  onValueChange,
  options,
  placeholder,
  className,
}: SelectFieldProps) {
  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none",
          "focus:border-ring focus:ring-[3px] focus:ring-ring/50",
          "data-placeholder:text-muted-foreground",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon asChild>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          className="relative z-50 min-w-32 overflow-hidden rounded-md border border-border bg-card text-sm shadow-md"
          position="popper"
          sideOffset={4}
        >
          <Select.Viewport className="p-1">
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className={cn(
                  "relative flex select-none items-center gap-2 rounded-sm py-1.5 pl-8 pr-3 outline-none",
                  opt.disabled
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer hover:bg-accent data-highlighted:bg-accent"
                )}
              >
                <span className="absolute left-2 flex size-3.5 items-center justify-center">
                  <Select.ItemIndicator>
                    <Check className="size-3" />
                  </Select.ItemIndicator>
                </span>
                {opt.icon && <span className="flex items-center">{opt.icon}</span>}
                <Select.ItemText>{opt.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
