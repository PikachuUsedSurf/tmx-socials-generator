import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Buttons follow the sheet: a 44px box with a 36px pill drawn inside (tmx-app.css .tc-btn).
// "default" is the view's one primary: an inverted pill (white on dark, near-black on light).
// The data hue never touches a button.
const buttonVariants = cva("tc-btn", {
  variants: {
    variant: {
      default: "tc-btn-primary",
      destructive: "tc-btn-destructive",
      outline: "",
      secondary: "",
      ghost: "tc-btn-ghost",
      link: "tc-btn-ghost",
    },
    size: {
      default: "",
      sm: "",
      lg: "",
      icon: "tc-btn-icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
