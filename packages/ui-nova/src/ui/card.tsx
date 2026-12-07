import * as React from "react"

import { cn } from "@euler-ui/core/utils"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "euler:group/card euler:flex euler:flex-col euler:gap-(--card-spacing) euler:overflow-hidden euler:rounded-xl euler:bg-card euler:py-(--card-spacing) euler:text-sm euler:text-card-foreground euler:ring-1 euler:ring-foreground/10 euler:[--card-spacing:--spacing(4)] euler:has-data-[slot=card-footer]:pb-0 euler:has-[>img:first-child]:pt-0 euler:data-[size=sm]:[--card-spacing:--spacing(3)] euler:data-[size=sm]:has-data-[slot=card-footer]:pb-0 euler:*:[img:first-child]:rounded-t-xl euler:*:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "euler:group/card-header euler:@container/card-header euler:grid euler:auto-rows-min euler:items-start euler:gap-1 euler:rounded-t-xl euler:px-(--card-spacing) euler:has-data-[slot=card-action]:grid-cols-[1fr_auto] euler:has-data-[slot=card-description]:grid-rows-[auto_auto] euler:[.border-b]:pb-(--card-spacing) euler:[[class~='euler:border-b']]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "euler:text-base euler:leading-snug euler:font-medium euler:group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("euler:text-sm euler:text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "euler:col-start-2 euler:row-span-2 euler:row-start-1 euler:self-start euler:justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("euler:px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "euler:flex euler:items-center euler:rounded-b-xl euler:border-t euler:bg-muted/50 euler:p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
