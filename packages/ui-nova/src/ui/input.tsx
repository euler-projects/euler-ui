import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@euler/ui-core/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "euler:h-8 euler:w-full euler:min-w-0 euler:rounded-lg euler:border euler:border-input euler:bg-transparent euler:px-2.5 euler:py-1 euler:text-base euler:transition-colors euler:outline-none euler:file:inline-flex euler:file:h-6 euler:file:border-0 euler:file:bg-transparent euler:file:text-sm euler:file:font-medium euler:file:text-foreground euler:placeholder:text-muted-foreground euler:focus-visible:border-ring euler:focus-visible:ring-3 euler:focus-visible:ring-ring/50 euler:disabled:pointer-events-none euler:disabled:cursor-not-allowed euler:disabled:bg-input/50 euler:disabled:opacity-50 euler:aria-invalid:border-destructive euler:aria-invalid:ring-3 euler:aria-invalid:ring-destructive/20 euler:md:text-sm euler:dark:bg-input/30 euler:dark:disabled:bg-input/80 euler:dark:aria-invalid:border-destructive/50 euler:dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
