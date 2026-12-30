import { useState } from 'react'
import { Check, ChevronRight, ListPlus, type LucideIcon } from 'lucide-react'
import { Modal } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Campo de toque: abre uma janela com as opções (uma ou várias). */
export function Escolhedor({ valor, opcoes, mudar, titulo, varios, vazio = 'Escolher' }: {
  valor: string[]; opcoes: { nome: string; icone: LucideIcon }[]; mudar: (v: string[]) => void; titulo: string; varios?: boolean; vazio?: string
}) {
  const [aberto, setAberto] = useState(false)
  const Icone = opcoes.find((o) => o.nome === valor[0])?.icone ?? ListPlus
  const tocar = (nome: string) => {
    if (!varios) { mudar([nome]); return setAberto(false) }
    mudar(valor.includes(nome) ? valor.filter((v) => v !== nome) : [...valor, nome])
  }
  return (
    <>
      <Button type="button" variant="secondary" className="justify-start gap-3" onClick={() => setAberto(true)}>
        <Icone /><span className={cn('min-w-0 flex-1 truncate text-left', !valor.length && 'text-muted-foreground')}>{valor.join(', ') || vazio}</span><ChevronRight />
      </Button>
      <Modal aberto={aberto} fechar={() => setAberto(false)} titulo={titulo}>
        <div className="cascata divide-texto flex flex-col rounded-md bg-muted px-1" style={{ '--recuo': '40px' } as React.CSSProperties}>
          {opcoes.map((o) => (
            <button key={o.nome} type="button" aria-pressed={valor.includes(o.nome)} onClick={() => tocar(o.nome)} className="relative flex h-11 shrink-0 items-center gap-3 px-2 text-left font-medium">
              <o.icone className="size-4 text-muted-foreground" /><span className="flex-1">{o.nome}</span>{valor.includes(o.nome) && <Check className="estoura size-4 text-primary" />}
            </button>
          ))}
        </div>
        {varios && <Button type="button" onClick={() => setAberto(false)}>Pronto</Button>}
      </Modal>
    </>
  )
}
