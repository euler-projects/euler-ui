import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "../lib/utils"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"

const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("euler:scroll-my-1.5 euler:p-1.5", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("euler:flex euler:flex-1 euler:text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "euler:flex euler:w-fit euler:items-center euler:justify-between euler:gap-1.5 euler:rounded-3xl euler:border euler:border-transparent euler:bg-input/50 euler:px-3 euler:py-2 euler:text-sm euler:whitespace-nowrap euler:transition-[color,box-shadow,background-color] euler:outline-none euler:focus-visible:border-ring euler:focus-visible:ring-3 euler:focus-visible:ring-ring/30 euler:disabled:cursor-not-allowed euler:disabled:opacity-50 euler:aria-invalid:border-destructive euler:aria-invalid:ring-3 euler:aria-invalid:ring-destructive/20 euler:data-placeholder:text-muted-foreground euler:data-[size=default]:h-9 euler:data-[size=sm]:h-8 euler:*:data-[slot=select-value]:line-clamp-1 euler:*:data-[slot=select-value]:flex euler:*:data-[slot=select-value]:items-center euler:*:data-[slot=select-value]:gap-1.5 euler:dark:aria-invalid:border-destructive/50 euler:dark:aria-invalid:ring-destructive/40 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon className="euler:pointer-events-none euler:size-4 euler:text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="euler:isolate euler:z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn("euler:relative euler:isolate euler:z-50 euler:max-h-(--available-height) euler:w-(--anchor-width) euler:min-w-36 euler:origin-(--transform-origin) euler:overflow-x-hidden euler:overflow-y-auto euler:rounded-3xl euler:bg-popover euler:text-popover-foreground euler:shadow-lg euler:ring-1 euler:ring-foreground/5 euler:duration-100 euler:data-[align-trigger=true]:animate-none euler:data-[side=bottom]:slide-in-from-top-2 euler:data-[side=inline-end]:slide-in-from-left-2 euler:data-[side=inline-start]:slide-in-from-right-2 euler:data-[side=left]:slide-in-from-right-2 euler:data-[side=right]:slide-in-from-left-2 euler:data-[side=top]:slide-in-from-bottom-2 euler:dark:ring-foreground/10 euler:data-open:animate-in euler:data-open:fade-in-0 euler:data-open:zoom-in-95 euler:data-closed:animate-out euler:data-closed:fade-out-0 euler:data-closed:zoom-out-95", className )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("euler:px-3 euler:py-2.5 euler:text-xs euler:text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "euler:relative euler:flex euler:w-full euler:cursor-default euler:items-center euler:gap-2.5 euler:rounded-2xl euler:py-2 euler:pr-8 euler:pl-3 euler:text-sm euler:font-medium euler:outline-hidden euler:select-none euler:focus:bg-accent euler:focus:text-accent-foreground euler:not-data-[variant=destructive]:focus:**:text-accent-foreground euler:data-disabled:pointer-events-none euler:data-disabled:opacity-50 euler:[&_svg]:pointer-events-none euler:[&_svg]:shrink-0 euler:[&_svg:not([class*='size-'])]:size-4 euler:*:[span]:last:flex euler:*:[span]:last:items-center euler:*:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="euler:flex euler:flex-1 euler:shrink-0 euler:gap-2 euler:whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="euler:pointer-events-none euler:absolute euler:right-2 euler:flex euler:size-4 euler:items-center euler:justify-center" />
        }
      >
        <CheckIcon className="euler:pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(
        "euler:pointer-events-none euler:-mx-1.5 euler:my-1.5 euler:h-px euler:bg-border",
        className
      )}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "euler:top-0 euler:z-10 euler:flex euler:w-full euler:cursor-default euler:items-center euler:justify-center euler:bg-popover euler:py-1 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "euler:bottom-0 euler:z-10 euler:flex euler:w-full euler:cursor-default euler:items-center euler:justify-center euler:bg-popover euler:py-1 euler:[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
