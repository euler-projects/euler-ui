import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"

const alertVariants = cva(
  "euler:group/alert euler:relative euler:grid euler:w-full euler:gap-0.5 euler:rounded-2xl euler:border euler:px-4 euler:py-3 euler:text-left euler:text-sm euler:has-data-[slot=alert-action]:relative euler:has-data-[slot=alert-action]:pr-18 euler:has-[>svg]:grid-cols-[auto_1fr] euler:has-[>svg]:gap-x-2.5 euler:*:[svg]:row-span-2 euler:*:[svg]:translate-y-0.5 euler:*:[svg]:text-current euler:*:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "euler:bg-card euler:text-card-foreground",
        destructive:
          "euler:bg-card euler:text-destructive euler:*:data-[slot=alert-description]:text-destructive/90 euler:*:[svg]:text-current",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "euler:font-medium euler:group-has-[>svg]/alert:col-start-2 euler:[&_a]:underline euler:[&_a]:underline-offset-3 euler:[&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "euler:text-sm euler:text-balance euler:text-muted-foreground euler:md:text-pretty euler:[&_a]:underline euler:[&_a]:underline-offset-3 euler:[&_a]:hover:text-foreground euler:[&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("euler:absolute euler:top-2.5 euler:right-3", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
