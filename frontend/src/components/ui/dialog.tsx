import * as React from "react"
import { Dialog } from "radix-ui"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const DialogRoot = Dialog.Root
const DialogTrigger = Dialog.Trigger

interface DialogContentProps extends React.ComponentProps<typeof Dialog.Content> {
  title?: string
  description?: string
}

function DialogContent({ children, title, description, className, ...props }: DialogContentProps) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
      <Dialog.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-xl",
          className
        )}
        {...props}
      >
        {(title || description) && (
          <div className="mb-5">
            {title && (
              <Dialog.Title className="text-base font-semibold text-gray-900">
                {title}
              </Dialog.Title>
            )}
            {description && (
              <Dialog.Description className="mt-0.5 text-sm text-gray-500">
                {description}
              </Dialog.Description>
            )}
          </div>
        )}

        {children}

        <Dialog.Close className="absolute right-4 top-4 rounded-sm p-0.5 opacity-70 transition-opacity hover:opacity-100">
          <X className="size-4" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  )
}

export { DialogRoot, DialogTrigger, DialogContent }
