// As peças de toda mesa de jogo. Botão tem um tamanho só; o ponto se marca embaixo do placar.
import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { Avatar } from '@/components/comum'
import { Rolar } from '@/components/vivo'
import { Button } from '@/components/ui/button'
import { JOGOS } from '@/lib/jogos'
import { type Pessoa } from '@/lib/store'
import { cn } from '@/lib/utils'

export function Recolhivel({ titulo, children, comecaAberto = false }: { titulo: string; children: ReactNode; comecaAberto?: boolean }) {
  const [aberto, setAberto] = useState(comecaAberto)
  return (
    <div className="card shrink-0">
      <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)} className="flex h-11 w-full items-center justify-between px-2 font-semibold">
        {titulo}<ChevronDown className={cn('size-5 text-muted-foreground transition-transform duration-300', aberto && 'rotate-180')} />
      </button>
      <div className={cn('grid transition-[grid-template-rows,visibility] duration-300', aberto ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]')}>
        <div className="flex min-h-0 flex-col overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

export const Regras = ({ jogo, aberto }: { jogo: string; aberto?: boolean }) => (
  <Recolhivel titulo="Como joga" comecaAberto={aberto}>
    {JOGOS[jogo].regras.map((r, i) => <p key={r} className="flex gap-3 px-2 py-2"><span className="font-bold text-primary">{i + 1}</span>{r}</p>)}
  </Recolhivel>
)

/** As ações do jogo, sempre no polegar. */
export const Barra = ({ children }: { children: ReactNode }) => createPortal(
  <div className="flutuante surge fixed inset-x-3 z-30 flex flex-col gap-2 rounded-xl bg-card p-2 ring-1 ring-border" style={{ bottom: 'calc(12px + var(--safe-bottom))' }}>{children}</div>,
  document.body,
)

/** Placar de quem está na mesa, com o botão de marcar embaixo de cada um. */
export function Placar({ colunas }: { colunas: { id: string; quem: Pessoa[]; nome: string; valor: number; vez?: boolean; botao?: string; marcar?: () => void }[] }) {
  return (
    <div className="grid shrink-0 gap-2" style={{ gridTemplateColumns: `repeat(${colunas.length}, minmax(0, 1fr))` }}>
      {colunas.map((c) => (
        <div key={c.id} className={cn('flex min-w-0 flex-col items-center gap-1 rounded-xl transition-colors', c.vez && 'bg-card')}>
          <span className="flex -space-x-2 pt-2">{c.quem.map((p) => <Avatar key={p} p={p} className="size-12 text-base ring-background" />)}</span>
          <span className="max-w-full truncate px-1 text-xs text-muted-foreground">{c.nome}</span>
          <span className="text-[48px] leading-[56px] font-bold tabular-nums"><Rolar valor={c.valor} className="h-14 w-16" /></span>
          {c.marcar && <Button variant="secondary" className="h-16 w-full px-0 text-xl font-bold tabular-nums" aria-label={`${c.botao} ${c.nome}`} onClick={c.marcar}>{c.botao}</Button>}
        </div>
      ))}
    </div>
  )
}

/** A carta do meio, onde o jogo acontece. */
export const Mesa = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-56 shrink-0 flex-col items-center justify-center gap-2 rounded-xl bg-white p-6 text-center text-[#141414]">{children}</div>
)
