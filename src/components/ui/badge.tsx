import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-[22px] items-center whitespace-nowrap rounded-full px-[9px] text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--text)] text-[var(--ground)]",
        secondary:
          "bg-[var(--pill-neutral-bg)] text-[var(--pill-neutral-ink)]",
        destructive:
          "bg-[var(--pill-negative-bg)] text-[var(--pill-negative-ink)]",
        outline: "text-[var(--muted)] shadow-[inset_0_0_0_1px_var(--control)] hover:text-[var(--text)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
