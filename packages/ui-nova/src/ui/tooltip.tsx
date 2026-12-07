"use client"

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@euler-ui/core/utils"

function TooltipProvider({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  )
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="euler:isolate euler:z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "euler:z-50 euler:inline-flex euler:w-fit euler:max-w-xs euler:origin-(--transform-origin) euler:items-center euler:gap-1.5 euler:rounded-md euler:bg-foreground euler:px-3 euler:py-1.5 euler:text-xs euler:text-background euler:has-data-[slot=kbd]:pr-1.5 euler:data-[side=bottom]:slide-in-from-top-2 euler:data-[side=inline-end]:slide-in-from-left-2 euler:data-[side=inline-start]:slide-in-from-right-2 euler:data-[side=left]:slide-in-from-right-2 euler:data-[side=right]:slide-in-from-left-2 euler:data-[side=top]:slide-in-from-bottom-2 euler:**:data-[slot=kbd]:relative euler:**:data-[slot=kbd]:isolate euler:**:data-[slot=kbd]:z-50 euler:**:data-[slot=kbd]:rounded-sm euler:data-[state=delayed-open]:animate-in euler:data-[state=delayed-open]:fade-in-0 euler:data-[state=delayed-open]:zoom-in-95 euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-open:zoom-in-95 euler:data-closed:animate-out euler:data-closed:fade-out-0 euler:data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="euler:z-50 euler:size-2.5 euler:translate-y-[calc(-50%-2px)] euler:rotate-45 euler:rounded-[2px] euler:bg-foreground euler:fill-foreground euler:data-[side=bottom]:top-1 euler:data-[side=inline-end]:top-1/2! euler:data-[side=inline-end]:-left-1 euler:data-[side=inline-end]:-translate-y-1/2 euler:data-[side=inline-start]:top-1/2! euler:data-[side=inline-start]:-right-1 euler:data-[side=inline-start]:-translate-y-1/2 euler:data-[side=left]:top-1/2! euler:data-[side=left]:-right-1 euler:data-[side=left]:-translate-y-1/2 euler:data-[side=right]:top-1/2! euler:data-[side=right]:-left-1 euler:data-[side=right]:-translate-y-1/2 euler:data-[side=top]:-bottom-2.5" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
