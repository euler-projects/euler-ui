import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"

import { cn } from "@euler/ui-core/utils"

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "euler:group/avatar euler:relative euler:flex euler:size-8 euler:shrink-0 euler:rounded-full euler:select-none euler:after:absolute euler:after:inset-0 euler:after:rounded-full euler:after:border euler:after:border-border euler:after:mix-blend-darken euler:data-[size=lg]:size-10 euler:data-[size=sm]:size-6 euler:dark:after:mix-blend-lighten",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "euler:aspect-square euler:size-full euler:rounded-full euler:object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "euler:flex euler:size-full euler:items-center euler:justify-center euler:rounded-full euler:bg-muted euler:text-sm euler:text-muted-foreground euler:group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "euler:absolute euler:right-0 euler:bottom-0 euler:z-10 euler:inline-flex euler:items-center euler:justify-center euler:rounded-full euler:bg-primary euler:text-primary-foreground euler:bg-blend-color euler:ring-2 euler:ring-background euler:select-none",
        "euler:group-data-[size=sm]/avatar:size-2 euler:group-data-[size=sm]/avatar:[&>svg]:hidden",
        "euler:group-data-[size=default]/avatar:size-2.5 euler:group-data-[size=default]/avatar:[&>svg]:size-2",
        "euler:group-data-[size=lg]/avatar:size-3 euler:group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "euler:group/avatar-group euler:flex euler:-space-x-2 euler:*:data-[slot=avatar]:ring-2 euler:*:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "euler:relative euler:flex euler:size-8 euler:shrink-0 euler:items-center euler:justify-center euler:rounded-full euler:bg-muted euler:text-sm euler:text-muted-foreground euler:ring-2 euler:ring-background euler:group-has-data-[size=lg]/avatar-group:size-10 euler:group-has-data-[size=sm]/avatar-group:size-6 euler:[&>svg]:size-4 euler:group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 euler:group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
