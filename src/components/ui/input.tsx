import * as React from "react"
import { TextoVivo } from "@/components/ui/texto-vivo"
import { cn } from "@/lib/utils"

function Input({ className, type, caixa, ...props }: React.ComponentProps<"input"> & { caixa?: string }) {
  const campo = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(props.ref, () => campo.current!)
  return (
    <span className={cn("relative flex w-full min-w-0 flex-col", caixa)}>
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 py-1 text-base transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-background file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        type !== 'password' && "text-transparent caret-foreground [font-kerning:none] [font-variant-ligatures:none]",
        className
      )}
      {...props}
      ref={campo}
    />
    {type !== 'password' && <TextoVivo campo={campo} />}
    </span>
  )
}

export { Input }
