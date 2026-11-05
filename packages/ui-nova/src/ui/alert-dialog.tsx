import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"

import { cn } from "@euler/ui-core/utils"
import { Button } from "./button"

function AlertDialog({ ...props }: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: AlertDialogPrimitive.Trigger.Props) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

function AlertDialogPortal({ ...props }: AlertDialogPrimitive.Portal.Props) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

function AlertDialogOverlay({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={cn(
        "euler:fixed euler:inset-0 euler:isolate euler:z-50 euler:bg-black/10 euler:duration-100 euler:supports-backdrop-filter:backdrop-blur-xs euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-closed:animate-out euler:data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  size = "default",
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  size?: "default" | "sm"
}) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          "euler:group/alert-dialog-content euler:fixed euler:top-1/2 euler:left-1/2 euler:z-50 euler:grid euler:w-full euler:-translate-x-1/2 euler:-translate-y-1/2 euler:gap-4 euler:rounded-xl euler:bg-popover euler:p-4 euler:text-popover-foreground euler:ring-1 euler:ring-foreground/10 euler:duration-100 euler:outline-none euler:data-[size=default]:max-w-xs euler:data-[size=sm]:max-w-xs euler:data-[size=default]:sm:max-w-sm euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-open:zoom-in-95 euler:data-closed:animate-out euler:data-closed:fade-out-0 euler:data-closed:zoom-out-95",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "euler:grid euler:grid-rows-[auto_1fr] euler:place-items-center euler:gap-1.5 euler:text-center euler:has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] euler:has-data-[slot=alert-dialog-media]:gap-x-4 euler:sm:group-data-[size=default]/alert-dialog-content:place-items-start euler:sm:group-data-[size=default]/alert-dialog-content:text-left euler:sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "euler:-mx-4 euler:-mb-4 euler:flex euler:flex-col-reverse euler:gap-2 euler:rounded-b-xl euler:border-t euler:bg-muted/50 euler:p-4 euler:group-data-[size=sm]/alert-dialog-content:grid euler:group-data-[size=sm]/alert-dialog-content:grid-cols-2 euler:sm:flex-row euler:sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "euler:mb-2 euler:inline-flex euler:size-10 euler:items-center euler:justify-center euler:rounded-md euler:bg-muted euler:sm:group-data-[size=default]/alert-dialog-content:row-span-2 euler:*:[svg:not([class*='size-'])]:size-6",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "euler:text-base euler:font-medium euler:sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "euler:text-sm euler:text-balance euler:text-muted-foreground euler:md:text-pretty euler:*:[a]:underline euler:*:[a]:underline-offset-3 euler:*:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: AlertDialogPrimitive.Close.Props &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
