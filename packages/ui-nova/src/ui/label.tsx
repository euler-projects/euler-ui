"use client"

import * as React from "react"

import { cn } from "@euler-ui/core/utils"

// Upstream shadcn (base-nova) also builds Label on the native element:
// Base UI 1.x ships no standalone label primitive, so `htmlFor`
// association behaves identically to a styled `<label>` wrapper.
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "euler:flex euler:items-center euler:gap-2 euler:text-sm euler:leading-none euler:font-medium euler:select-none euler:group-data-[disabled=true]:pointer-events-none euler:group-data-[disabled=true]:opacity-50 euler:peer-disabled:cursor-not-allowed euler:peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
