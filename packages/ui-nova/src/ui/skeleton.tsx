import { cn } from "@euler-ui/core/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("euler:animate-pulse euler:rounded-md euler:bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
