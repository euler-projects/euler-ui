import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "../lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "euler:h-9 euler:w-full euler:min-w-0 euler:rounded-3xl euler:border euler:border-transparent euler:bg-input/50 euler:px-3 euler:py-1 euler:text-base euler:transition-[color,box-shadow,background-color] euler:outline-none euler:file:inline-flex euler:file:h-7 euler:file:border-0 euler:file:bg-transparent euler:file:text-sm euler:file:font-medium euler:file:text-foreground euler:placeholder:text-muted-foreground euler:focus-visible:border-ring euler:focus-visible:ring-3 euler:focus-visible:ring-ring/30 euler:disabled:pointer-events-none euler:disabled:cursor-not-allowed euler:disabled:opacity-50 euler:aria-invalid:border-destructive euler:aria-invalid:ring-3 euler:aria-invalid:ring-destructive/20 euler:md:text-sm euler:dark:aria-invalid:border-destructive/50 euler:dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
