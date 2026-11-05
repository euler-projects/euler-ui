import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { cn } from "@euler/ui-core/utils"
import { ChevronRightIcon, CheckIcon } from "lucide-react"

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="euler:isolate euler:z-50 euler:outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn("euler:z-50 euler:max-h-(--available-height) euler:w-(--anchor-width) euler:min-w-32 euler:origin-(--transform-origin) euler:overflow-x-hidden euler:overflow-y-auto euler:rounded-lg euler:bg-popover euler:p-1 euler:text-popover-foreground euler:shadow-md euler:ring-1 euler:ring-foreground/10 euler:duration-100 euler:outline-none euler:data-[side=bottom]:slide-in-from-top-2 euler:data-[side=inline-end]:slide-in-from-left-2 euler:data-[side=inline-start]:slide-in-from-right-2 euler:data-[side=left]:slide-in-from-right-2 euler:data-[side=right]:slide-in-from-left-2 euler:data-[side=top]:slide-in-from-bottom-2 euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-open:zoom-in-95 euler:data-closed:animate-out euler:data-closed:overflow-hidden euler:data-closed:fade-out-0 euler:data-closed:zoom-out-95", className )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "euler:px-1.5 euler:py-1 euler:text-xs euler:font-medium euler:text-muted-foreground euler:data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "euler:group/dropdown-menu-item euler:relative euler:flex euler:cursor-default euler:items-center euler:gap-1.5 euler:rounded-md euler:px-1.5 euler:py-1 euler:text-sm euler:outline-hidden euler:select-none euler:focus:bg-accent euler:focus:text-accent-foreground euler:not-data-[variant=destructive]:focus:**:text-accent-foreground euler:data-inset:pl-7 euler:data-[variant=destructive]:text-destructive euler:data-[variant=destructive]:focus:bg-destructive/10 euler:data-[variant=destructive]:focus:text-destructive euler:dark:data-[variant=destructive]:focus:bg-destructive/20 euler:data-disabled:pointer-events-none euler:data-disabled:opacity-50 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4 euler:data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "euler:flex euler:cursor-default euler:items-center euler:gap-1.5 euler:rounded-md euler:px-1.5 euler:py-1 euler:text-sm euler:outline-hidden euler:select-none euler:focus:bg-accent euler:focus:text-accent-foreground euler:not-data-[variant=destructive]:focus:**:text-accent-foreground euler:data-inset:pl-7 euler:data-popup-open:bg-accent euler:data-popup-open:text-accent-foreground euler:data-open:bg-accent euler:data-open:text-accent-foreground euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="euler:ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("euler:w-auto euler:min-w-[96px] euler:rounded-lg euler:bg-popover euler:p-1 euler:text-popover-foreground euler:shadow-lg euler:ring-1 euler:ring-foreground/10 euler:duration-100 euler:data-[side=bottom]:slide-in-from-top-2 euler:data-[side=left]:slide-in-from-right-2 euler:data-[side=right]:slide-in-from-left-2 euler:data-[side=top]:slide-in-from-bottom-2 euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-open:zoom-in-95 euler:data-closed:animate-out euler:data-closed:fade-out-0 euler:data-closed:zoom-out-95", className )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "euler:relative euler:flex euler:cursor-default euler:items-center euler:gap-1.5 euler:rounded-md euler:py-1 euler:pr-8 euler:pl-1.5 euler:text-sm euler:outline-hidden euler:select-none euler:focus:bg-accent euler:focus:text-accent-foreground euler:focus:**:text-accent-foreground euler:data-inset:pl-7 euler:data-disabled:pointer-events-none euler:data-disabled:opacity-50 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="euler:pointer-events-none euler:absolute euler:right-2 euler:flex euler:items-center euler:justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "euler:relative euler:flex euler:cursor-default euler:items-center euler:gap-1.5 euler:rounded-md euler:py-1 euler:pr-8 euler:pl-1.5 euler:text-sm euler:outline-hidden euler:select-none euler:focus:bg-accent euler:focus:text-accent-foreground euler:focus:**:text-accent-foreground euler:data-inset:pl-7 euler:data-disabled:pointer-events-none euler:data-disabled:opacity-50 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="euler:pointer-events-none euler:absolute euler:right-2 euler:flex euler:items-center euler:justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("euler:-mx-1 euler:my-1 euler:h-px euler:bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "euler:ml-auto euler:text-xs euler:tracking-widest euler:text-muted-foreground euler:group-focus/dropdown-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
