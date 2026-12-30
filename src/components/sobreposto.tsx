import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { AlertDialog, Dialog } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Janelas por cima de tudo. data-acima impede que a folha de trás feche ao tocar nelas.
const FUNDO = 'fixed inset-0 z-[80] bg-black/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0'
const CAIXA = 'pointer-events-auto fixed inset-x-0 bottom-0 z-[80] flex max-h-[80%] flex-col gap-3 overflow-y-auto rounded-t-[32px] bg-card px-5 pt-5 pb-[calc(20px+var(--safe-bottom))] outline-none duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom'

export function Modal({ aberto, fechar, titulo, children }: { aberto: boolean; fechar: () => void; titulo: string; children: ReactNode }) {
  return (
    <Dialog.Root open={aberto} onOpenChange={(o) => !o && fechar()}>
      <Dialog.Portal>
        <Dialog.Overlay data-acima className={FUNDO} />
        <Dialog.Content data-acima aria-describedby={undefined} className={CAIXA}>
          <Dialog.Title className="text-xl font-semibold">{titulo}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type Pedido = { titulo: string; texto: string; botao: string; fazer: () => void } | null
let pedido: Pedido = null
const ouvintes = new Set<() => void>()
const definir = (p: Pedido) => { pedido = p; ouvintes.forEach((f) => f()) }
/** "Tem certeza?" antes de apagar. */
export const confirmar = (titulo: string, texto: string, botao: string, fazer: () => void) => definir({ titulo, texto, botao, fazer })

export function Confirmacao() {
  const atual = useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => pedido)
  const ultimo = useRef(atual)
  if (atual) ultimo.current = atual
  const p = ultimo.current
  return (
    <AlertDialog.Root open={!!atual} onOpenChange={(o) => !o && definir(null)}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay data-acima className={FUNDO} />
        <AlertDialog.Content data-acima className={CAIXA}>
          <AlertDialog.Title className="text-xl font-semibold">{p?.titulo}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{p?.texto}</AlertDialog.Description>
          <div className="grid grid-cols-2 gap-2">
            <AlertDialog.Cancel asChild><Button variant="secondary">Voltar</Button></AlertDialog.Cancel>
            <AlertDialog.Action asChild><Button variant="destructive" onClick={() => p?.fazer()}>{p?.botao}</Button></AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

/** Roleta de rolar, como a do iPhone. */
export function Roleta({ opcoes, valor, mudar, rotulo }: { opcoes: [string, string][]; valor: string; mudar: (v: string) => void; rotulo: string }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [inicial] = useState(() => Math.max(0, opcoes.findIndex((o) => o[0] === valor)))
  useEffect(() => { const t = setTimeout(() => caixa.current?.scrollTo({ top: inicial * 40 })); return () => clearTimeout(t) }, [inicial])
  return (
    <div className="relative min-w-0 flex-1" data-vaul-no-drag>
      <div className="pointer-events-none absolute inset-x-0 top-20 h-10 rounded-md bg-muted" />
      <div ref={caixa} role="listbox" aria-label={rotulo} className="relative h-[200px] snap-y snap-mandatory overflow-y-auto py-20"
        onScroll={(e) => { const o = opcoes[Math.round(e.currentTarget.scrollTop / 40)]; if (o && o[0] !== valor) mudar(o[0]) }}>
        {opcoes.map(([v, nome], i) => (
          <button key={v} type="button" role="option" aria-selected={v === valor} onClick={() => caixa.current?.scrollTo({ top: i * 40, behavior: 'smooth' })}
            className={cn('flex h-10 w-full snap-center items-center justify-center tabular-nums transition-all duration-200', v === valor ? 'text-xl font-semibold' : 'text-muted-foreground opacity-60')}>
            {nome}
          </button>
        ))}
      </div>
    </div>
  )
}
