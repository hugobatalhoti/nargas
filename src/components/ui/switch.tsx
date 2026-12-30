import * as React from "react"
import { cn } from "@/lib/utils"
import { Switch as SwitchPrimitive } from "radix-ui"

/** A bolinha estica na direção do toque: a borda da frente vai primeiro, a de trás alcança. */
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-block h-8 w-[52px] shrink-0 rounded-full border-4 border-transparent bg-input transition-colors duration-300 outline-none focus-visible:ring-4 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="interruptor pointer-events-none absolute inset-y-0 block rounded-full bg-white" />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
