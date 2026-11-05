import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { useTranslation } from "react-i18next"

import { cn } from "@euler/ui-core/utils"
import { Button } from "./button"
import { XIcon } from "lucide-react"

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "euler:fixed euler:inset-0 euler:z-50 euler:bg-black/10 euler:transition-opacity euler:duration-150 euler:data-ending-style:opacity-0 euler:data-starting-style:opacity-0 euler:supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  const { t } = useTranslation()
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "euler:fixed euler:z-50 euler:flex euler:flex-col euler:gap-4 euler:bg-popover euler:bg-clip-padding euler:text-sm euler:text-popover-foreground euler:shadow-lg euler:transition euler:duration-200 euler:ease-in-out euler:data-ending-style:opacity-0 euler:data-starting-style:opacity-0 euler:data-[side=bottom]:inset-x-0 euler:data-[side=bottom]:bottom-0 euler:data-[side=bottom]:h-auto euler:data-[side=bottom]:border-t euler:data-[side=bottom]:data-ending-style:translate-y-[2.5rem] euler:data-[side=bottom]:data-starting-style:translate-y-[2.5rem] euler:data-[side=left]:inset-y-0 euler:data-[side=left]:left-0 euler:data-[side=left]:h-full euler:data-[side=left]:w-3/4 euler:data-[side=left]:border-r euler:data-[side=left]:data-ending-style:translate-x-[-2.5rem] euler:data-[side=left]:data-starting-style:translate-x-[-2.5rem] euler:data-[side=right]:inset-y-0 euler:data-[side=right]:right-0 euler:data-[side=right]:h-full euler:data-[side=right]:w-3/4 euler:data-[side=right]:border-l euler:data-[side=right]:data-ending-style:translate-x-[2.5rem] euler:data-[side=right]:data-starting-style:translate-x-[2.5rem] euler:data-[side=top]:inset-x-0 euler:data-[side=top]:top-0 euler:data-[side=top]:h-auto euler:data-[side=top]:border-b euler:data-[side=top]:data-ending-style:translate-y-[-2.5rem] euler:data-[side=top]:data-starting-style:translate-y-[-2.5rem] euler:data-[side=left]:sm:max-w-sm euler:data-[side=right]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="euler:absolute euler:top-3 euler:right-3"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="euler:sr-only">{t('common.close')}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("euler:flex euler:flex-col euler:gap-0.5 euler:p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("euler:mt-auto euler:flex euler:flex-col euler:gap-2 euler:p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "euler:text-base euler:font-medium euler:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("euler:text-sm euler:text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
