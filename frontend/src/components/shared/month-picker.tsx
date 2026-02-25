import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril",
  "Maio", "Junho", "Julho", "Agosto",
  "Setembro", "Outubro", "Novembro", "Dezembro",
]

interface MonthPickerProps {
  month: number
  year: number
  onMonthChange: (month: number, year: number) => void
  className?: string
}

export function MonthPicker({ month, year, onMonthChange, className }: MonthPickerProps) {
  const [open, setOpen] = useState(false)
  const selected = new Date(year, month - 1, 1)
  const label = `${MONTHS[month - 1]} / ${year}`

  function handleSelect(date: Date | undefined) {
    if (date) {
      onMonthChange(date.getMonth() + 1, date.getFullYear())
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-9 w-full justify-start gap-2 border-input text-sm font-normal text-foreground",
            className
          )}
        >
          <CalendarIcon className="size-4 opacity-50" />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={handleSelect}
          locale={ptBR}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}
