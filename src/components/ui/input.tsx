import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full px-3.5 py-1 tabular-nums file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground rounded-[var(--radius-inner)] border-0 bg-[var(--raised)] text-sm text-[var(--text)] shadow-[inset_0_0_0_1px_var(--control)] transition-shadow placeholder:text-[var(--faint)] hover:shadow-[inset_0_0_0_1px_var(--muted)] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--text)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--pill-negative-ink)] disabled:cursor-not-allowed disabled:opacity-40",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
