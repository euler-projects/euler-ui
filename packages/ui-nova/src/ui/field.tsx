"use client"

import { useMemo } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@euler/ui-core/utils"
import { Label } from "./label"
import { Separator } from "./separator"

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "euler:flex euler:flex-col euler:gap-4 euler:has-[>[data-slot=checkbox-group]]:gap-3 euler:has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "euler:mb-1.5 euler:font-medium euler:data-[variant=label]:text-sm euler:data-[variant=legend]:text-base",
        className
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "euler:group/field-group euler:@container/field-group euler:flex euler:w-full euler:flex-col euler:gap-5 euler:data-[slot=checkbox-group]:gap-3 euler:*:data-[slot=field-group]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva(
  "euler:group/field euler:flex euler:w-full euler:gap-2 euler:data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "euler:flex-col euler:*:w-full euler:[&>.sr-only]:w-auto euler:[&>[class~='euler:sr-only']]:w-auto",
        horizontal:
          "euler:flex-row euler:items-center euler:has-[>[data-slot=field-content]]:items-start euler:*:data-[slot=field-label]:flex-auto euler:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        responsive:
          "euler:flex-col euler:*:w-full euler:@md/field-group:flex-row euler:@md/field-group:items-center euler:@md/field-group:*:w-auto euler:@md/field-group:has-[>[data-slot=field-content]]:items-start euler:@md/field-group:*:data-[slot=field-label]:flex-auto euler:[&>.sr-only]:w-auto euler:[&>[class~='euler:sr-only']]:w-auto euler:@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "euler:group/field-content euler:flex euler:flex-1 euler:flex-col euler:gap-0.5 euler:leading-snug",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "euler:group/field-label euler:peer/field-label euler:flex euler:w-fit euler:gap-2 euler:leading-snug euler:group-data-[disabled=true]/field:opacity-50 euler:has-data-checked:border-primary/30 euler:has-data-checked:bg-primary/5 euler:has-[>[data-slot=field]]:rounded-lg euler:has-[>[data-slot=field]]:border euler:has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 euler:has-[>[data-slot=field]]:has-[:focus-visible]:border-ring euler:has-[>[data-slot=field]]:has-[:focus-visible]:ring-3 euler:has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 euler:*:data-[slot=field]:p-2.5 euler:dark:has-data-checked:border-primary/20 euler:dark:has-data-checked:bg-primary/10",
        "euler:has-[>[data-slot=field]]:w-full euler:has-[>[data-slot=field]]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "euler:flex euler:w-fit euler:items-center euler:gap-2 euler:text-sm euler:font-medium euler:group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "euler:text-left euler:text-sm euler:leading-normal euler:font-normal euler:text-muted-foreground euler:group-has-data-horizontal/field:text-balance euler:[[data-variant=legend]+&]:-mt-1.5",
        "euler:last:mt-0 euler:nth-last-2:-mt-1",
        "euler:[&>a]:underline euler:[&>a]:underline-offset-4 euler:[&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "euler:relative euler:-my-2 euler:h-5 euler:text-sm euler:group-data-[variant=outline]/field-group:-mb-2",
        className
      )}
      {...props}
    >
      <Separator className="euler:absolute euler:inset-0 euler:top-1/2" />
      {children && (
        <span
          className="euler:relative euler:mx-auto euler:block euler:w-fit euler:bg-background euler:px-2 euler:text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="euler:ml-4 euler:flex euler:list-disc euler:flex-col euler:gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("euler:text-sm euler:font-normal euler:text-destructive", className)}
      {...props}
    >
      {content}
    </div>
  )
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
}
