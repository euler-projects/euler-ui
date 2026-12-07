import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@euler-ui/core/utils"

const buttonVariants = cva(
  "euler:group/button euler:inline-flex euler:shrink-0 euler:items-center euler:justify-center euler:rounded-lg euler:border euler:border-transparent euler:bg-clip-padding euler:text-sm euler:font-medium euler:whitespace-nowrap euler:transition-all euler:outline-none euler:select-none euler:focus-visible:border-ring euler:focus-visible:ring-3 euler:focus-visible:ring-ring/50 euler:active:not-aria-[haspopup]:translate-y-px euler:disabled:pointer-events-none euler:disabled:opacity-50 euler:aria-invalid:border-destructive euler:aria-invalid:ring-3 euler:aria-invalid:ring-destructive/20 euler:dark:aria-invalid:border-destructive/50 euler:dark:aria-invalid:ring-destructive/40 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "euler:bg-primary euler:text-primary-foreground euler:hover:bg-primary/80",
        outline:
          "euler:border-border euler:bg-background euler:hover:bg-muted euler:hover:text-foreground euler:aria-expanded:bg-muted euler:aria-expanded:text-foreground euler:dark:border-input euler:dark:bg-input/30 euler:dark:hover:bg-input/50",
        secondary:
          "euler:bg-secondary euler:text-secondary-foreground euler:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] euler:aria-expanded:bg-secondary euler:aria-expanded:text-secondary-foreground",
        ghost:
          "euler:hover:bg-muted euler:hover:text-foreground euler:aria-expanded:bg-muted euler:aria-expanded:text-foreground euler:dark:hover:bg-muted/50",
        destructive:
          "euler:bg-destructive/10 euler:text-destructive euler:hover:bg-destructive/20 euler:focus-visible:border-destructive/40 euler:focus-visible:ring-destructive/20 euler:dark:bg-destructive/20 euler:dark:hover:bg-destructive/30 euler:dark:focus-visible:ring-destructive/40",
        link: "euler:text-primary euler:underline-offset-4 euler:hover:underline",
      },
      size: {
        default:
          "euler:h-8 euler:gap-1.5 euler:px-2.5 euler:has-data-[icon=inline-end]:pr-2 euler:has-data-[icon=inline-start]:pl-2",
        xs: "euler:h-6 euler:gap-1 euler:rounded-[min(var(--radius-md),10px)] euler:px-2 euler:text-xs euler:in-data-[slot=button-group]:rounded-lg euler:has-data-[icon=inline-end]:pr-1.5 euler:has-data-[icon=inline-start]:pl-1.5 euler:[&_svg:not([class*='size-'])]:size-3",
        sm: "euler:h-7 euler:gap-1 euler:rounded-[min(var(--radius-md),12px)] euler:px-2.5 euler:text-[0.8rem] euler:in-data-[slot=button-group]:rounded-lg euler:has-data-[icon=inline-end]:pr-1.5 euler:has-data-[icon=inline-start]:pl-1.5 euler:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "euler:h-9 euler:gap-1.5 euler:px-2.5 euler:has-data-[icon=inline-end]:pr-2 euler:has-data-[icon=inline-start]:pl-2",
        icon: "euler:size-8",
        "icon-xs":
          "euler:size-6 euler:rounded-[min(var(--radius-md),10px)] euler:in-data-[slot=button-group]:rounded-lg euler:[&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "euler:size-7 euler:rounded-[min(var(--radius-md),12px)] euler:in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "euler:size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
