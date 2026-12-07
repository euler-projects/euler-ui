import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@euler-ui/core/utils"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "euler:shrink-0 euler:bg-border euler:data-horizontal:h-px euler:data-horizontal:w-full euler:data-vertical:w-px euler:data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
