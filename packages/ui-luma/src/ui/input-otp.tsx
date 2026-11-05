import * as React from "react"
import { cn } from "../lib/utils"
import { OTPInput, OTPInputContext } from "input-otp"
import { MinusIcon } from "lucide-react"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "cn-input-otp euler:flex euler:items-center euler:has-disabled:opacity-50",
        containerClassName
      )}
      spellCheck={false}
      className={cn("euler:disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        // Detached boxes, not the registry's connected segment strip:
        // every slot carries its own full border and the group spaces
        // them apart. Row geometry (resize recipe for future edits):
        //   C = 320px  the form column (w-80);
        //   i = 12px   inset of the secondary-action labels below - the
        //              link Buttons' px-3 at size sm - which the row ends
        //              must align with;
        //   R = C - 2i = 296px  the usable row width;
        //   n = 6 slots, g = gap, s = slot size, R = n*s + (n-1)*g;
        //   pick g on the tailwind gap scale first, then s = (R - 5g)/6
        //   must come out integral: g=10 (gap-2.5) => s=41 (size-[41px]);
        //   r = slot radius ~ 0.27*s, the approved proportion carried
        //   over from the original 36px/10px boxes => r=11px here.
        // The row is centred, so a 296px row leaves exactly i per side
        // and its ends line up with the Back/Resend labels. Concentric/
        // proportion rules reserve the theme's large radius steps for
        // larger surfaces, and full circles would put the shape ahead
        // of the digits.
        "euler:flex euler:items-center euler:gap-2.5 euler:rounded-[11px] euler:has-aria-invalid:border-destructive euler:has-aria-invalid:ring-3 euler:has-aria-invalid:ring-destructive/20 euler:dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        // s and r from the row-geometry recipe on InputOTPGroup:
        // s = 41px, r = 11px.
        "euler:relative euler:flex euler:size-[41px] euler:items-center euler:justify-center euler:rounded-[11px] euler:border euler:border-input euler:bg-input/50 euler:text-sm euler:transition-all euler:outline-none euler:aria-invalid:border-destructive euler:data-[active=true]:z-10 euler:data-[active=true]:border-ring euler:data-[active=true]:ring-3 euler:data-[active=true]:ring-ring/30 euler:data-[active=true]:aria-invalid:ring-destructive/20 euler:dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="euler:pointer-events-none euler:absolute euler:inset-0 euler:flex euler:items-center euler:justify-center">
          <div className="euler:h-4 euler:w-px euler:animate-caret-blink euler:bg-foreground euler:duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className={cn("euler:flex euler:items-center euler:[&_svg:not([class*='size-'])]:size-4", className)}
      role="separator"
      {...props}
    >
      <MinusIcon
      />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
