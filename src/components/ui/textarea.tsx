import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[60px] w-full px-3.5 py-2.5 rounded-[var(--radius-inner)] border-0 bg-[var(--raised)] text-sm text-[var(--text)] shadow-[inset_0_0_0_1px_var(--control)] transition-shadow placeholder:text-[var(--faint)] hover:shadow-[inset_0_0_0_1px_var(--muted)] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--text)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--pill-negative-ink)] disabled:cursor-not-allowed disabled:opacity-40",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
