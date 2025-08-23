import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 min-h-[44px] min-w-[44px]",
  {
    variants: {
      variant: {
        // Primary: Emerald Green background, white text
        default: "bg-primary text-white rounded-xl shadow-soft hover:bg-primary-dark hover:shadow-medium active:scale-[0.98] disabled:bg-primary/40 disabled:text-white/70",
        
        // Secondary: White background, Emerald Green text/border
        secondary: "bg-white text-primary border border-primary rounded-xl shadow-soft hover:bg-muted hover:shadow-medium active:scale-[0.98] disabled:bg-muted disabled:text-primary/40 disabled:border-primary/40",
        
        // Tertiary/Ghost: Text only, Dark Gray
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground rounded-xl underline-offset-4 hover:underline active:scale-[0.98] disabled:text-muted-foreground",
        
        // Destructive: Red for dangerous actions
        destructive: "bg-destructive text-destructive-foreground rounded-xl shadow-soft hover:bg-destructive/90 hover:shadow-medium active:scale-[0.98] disabled:bg-destructive/40 disabled:text-destructive-foreground/70",
        
        // Accent: Gold for special actions
        accent: "bg-accent text-accent-foreground rounded-xl shadow-soft hover:bg-accent/90 hover:shadow-medium active:scale-[0.98] disabled:bg-accent/40 disabled:text-accent-foreground/70",
        
        // Outline: Transparent with border
        outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground rounded-xl active:scale-[0.98] disabled:border-input/40 disabled:text-muted-foreground",
        
        // Link: Simple text link
        link: "text-primary underline-offset-4 hover:underline active:scale-[0.98] disabled:text-primary/40",
      },
      size: {
        default: "h-11 px-6 py-3 text-sm",
        sm: "h-9 px-4 py-2 text-xs",
        lg: "h-12 px-8 py-4 text-base",
        xl: "h-14 px-10 py-4 text-lg",
        icon: "h-11 w-11 p-0",
        "icon-sm": "h-9 w-9 p-0",
        "icon-lg": "h-12 w-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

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
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
