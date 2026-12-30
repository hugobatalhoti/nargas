// As peças do app. Cada função tem um componente só, usado em todas as telas.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronRight, Minus, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { mexer, pular, Rolar } from '@/components/vivo'
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription } from '@/components/ui/drawer'
import { Label } from '@/components/ui/label'
import { useDados, PESSOAS, type Pessoa } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Folha que sobe de baixo: todo formulário e detalhe. Raio 32, margem 20, dentro 12. */
export function Folha({ aberta, fechar, titulo, children }: { aberta: boolean; fechar: () => void; titulo: string; children: ReactNode }) {
  // o aviso da ação anterior não fica por cima da folha
  useEffect(() => { if (aberta) toast.dismiss('acao') }, [aberta])
  return (
    <Drawer open={aberta} onOpenChange={(o) => !o && fechar()} repositionInputs={false}>
      <DrawerContent className="max-h-[92%]! rounded-t-[32px]! outline-none"
        onInteractOutside={(e) => { if ((e.target as Element).closest?.('[data-acima], [data-sonner-toaster]')) e.preventDefault() }}>
        <div className="overflow-y-auto px-5 pt-4" style={{ paddingBottom: 'calc(20px + var(--safe-bottom))' }}>
          <DrawerTitle className="text-xl">{titulo}</DrawerTitle>
          <DrawerDescription className="sr-only">{titulo}</DrawerDescription>
          <div className="cascata mt-4 flex flex-col gap-4">{children}</div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return <div className="flex flex-col gap-2"><Label className="text-xs text-muted-foreground">{rotulo}</Label>{children}</div>
}

/** A moldura de toda escolha: faixa cinza e o marcado em destaque. */
export function Moldura({ opcoes, marcado, tocar, colunas, papel = 'tab', className }: {
  opcoes: [string, ReactNode][]; marcado: (v: string) => boolean; tocar: (v: string) => void; colunas?: number; papel?: 'tab' | 'botao'; className?: string
}) {
  return (
    <div role={papel === 'tab' ? 'tablist' : 'group'} className={cn('grid shrink-0 gap-1 rounded-md bg-muted p-1', className)} style={{ gridTemplateColumns: `repeat(${colunas ?? opcoes.length}, minmax(0, 1fr))` }}>
      {opcoes.map(([v, rotulo]) => (
        <button key={v} type="button" onClick={() => tocar(v)}
          {...(papel === 'tab' ? { role: 'tab', 'aria-selected': marcado(v) } : { 'aria-pressed': marcado(v) })}
          className={cn('flex h-9 min-w-0 items-center justify-center gap-1 rounded-sm px-1 font-medium whitespace-nowrap text-muted-foreground transition-all duration-200 active:scale-95 [&_svg]:size-4 [&_svg]:shrink-0', marcado(v) && 'bg-ativo text-foreground ring-1 ring-border')}>
          {rotulo}
        </button>
      ))}
    </div>
  )
}

/** Uma opção entre várias. */
export function Escolha<T extends string>({ valor, mudar, opcoes, colunas }: { valor: T | ''; mudar: (v: T) => void; opcoes: [T, ReactNode][]; colunas?: number }) {
  return <Moldura opcoes={opcoes} colunas={colunas} marcado={(v) => v === valor} tocar={(v) => mudar(v as T)} />
}

/** Uma ou mais pessoas, na mesma moldura. */
export function Pessoas({ valor, mudar }: { valor: Pessoa[]; mudar: (p: Pessoa[]) => void }) {
  const d = useDados()
  return (
    <Moldura papel="botao" opcoes={PESSOAS.map((p) => [p, d.perfis[p].nome])} marcado={(p) => valor.includes(p as Pessoa)}
      tocar={(p) => mudar(valor.includes(p as Pessoa) ? valor.filter((x) => x !== p) : PESSOAS.filter((x) => x === p || valor.includes(x)))} />
  )
}

export function Avatar({ p, className }: { p: Pessoa; className?: string }) {
  const { perfis } = useDados()
  const { nome, foto } = perfis[p]
  return (
    <span className={cn('grid size-8 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-xs font-semibold ring-2 ring-card', className)} title={nome}>
      {foto ? <img src={foto} alt={nome} className="size-full object-cover" /> : nome.slice(0, 1)}
    </span>
  )
}

export function Secao({ titulo, acao, children }: { titulo: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section className="cascata flex shrink-0 flex-col gap-2">
      <div className="flex min-h-8 items-center justify-between px-1"><h2 className="font-semibold">{titulo}</h2>{acao}</div>
      {children}
    </section>
  )
}

export const Vazio = ({ children }: { children: ReactNode }) => <p className="card p-6 text-center text-muted-foreground">{children}</p>

/** Quadro de 48 à esquerda de toda linha. */
export const Quadro = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn('grid size-12 shrink-0 place-items-center rounded-md bg-muted [&>svg]:size-5', className)}>{children}</span>
)

/** O formato único de linha: quadro, título, detalhe e o que vai à direita. */
export function Item({ quadro, titulo, detalhe, fim, abrir }: { quadro: ReactNode; titulo: ReactNode; detalhe?: ReactNode; fim?: ReactNode; abrir?: () => void }) {
  const miolo = (
    <>
      {quadro}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{titulo}</span>
        {detalhe && <span className="block truncate text-xs text-muted-foreground tabular-nums">{detalhe}</span>}
      </span>
      {fim && <span className="flex shrink-0 items-center gap-1 pr-2 font-semibold tabular-nums">{fim}</span>}
    </>
  )
  return abrir
    ? <button type="button" onClick={abrir} className="flex w-full min-w-0 items-center gap-3 text-left transition-transform active:scale-[0.98]">{miolo}</button>
    : <span className="flex w-full min-w-0 items-center gap-3">{miolo}</span>
}

/** Cartão que leva a outro lugar. */
export function Atalho({ icone, titulo, detalhe, abrir, alerta }: { icone: ReactNode; titulo: ReactNode; detalhe?: ReactNode; abrir: () => void; alerta?: boolean }) {
  return <div className="card shrink-0"><Item quadro={
    <span className="relative flex shrink-0">
      <Quadro>{icone}</Quadro>
      {alerta && <span className="absolute -top-1 -right-1 size-3" role="status" aria-label="Atenção"><span className="absolute inset-0 animate-ping rounded-full bg-destructive" /><span className="absolute inset-0 rounded-full bg-destructive ring-2 ring-card" /></span>}
    </span>} titulo={titulo} detalhe={detalhe} fim={<ChevronRight className="size-5 text-muted-foreground" />} abrir={abrir} /></div>
}

/** Cartão de linha. Arraste para o lado para apagar; plana = linha dentro de um cartão. */
export function Linha({ children, apagar, oQue = 'este item', plana, className }: { children: ReactNode; apagar?: () => void; oQue?: string; plana?: boolean; className?: string }) {
  const [x, setX] = useState(0)
  const [saindo, setSaindo] = useState(false)
  const toque = useRef<{ x: number; y: number; de: number; arrastou: boolean } | null>(null)
  const base = plana ? 'flex items-center gap-3 bg-card' : 'card flex items-center gap-3'
  if (!apagar) return <div className={cn(base, 'surge shrink-0', className)}>{children}</div>
  const soltar = () => { if (toque.current?.arrastou) setX((v) => (v < -40 ? -88 : 0)) }
  const pedir = () => confirmar('Apagar?', `Tem certeza que quer apagar ${oQue}?`, 'Apagar', () => { setSaindo(true); setTimeout(apagar, 200) })
  return (
    <div className={cn('surge relative shrink-0', saindo && 'sai')} data-vaul-no-drag>
      <button type="button" onClick={pedir} onFocus={() => setX(-88)} aria-label={`Apagar ${oQue}`}
        className={cn('absolute inset-y-0 right-0 flex w-20 flex-col items-center justify-center gap-1 bg-destructive text-xs font-medium text-white transition-opacity', plana ? 'rounded-md' : 'rounded-xl', x === 0 && 'opacity-0')}>
        <Trash2 className="size-5" />Apagar
      </button>
      <div className={cn(base, 'relative touch-pan-y select-none transition-transform duration-300', className)} style={{ transform: `translateX(${x}px)` }}
        onPointerDown={(e) => { toque.current = { x: e.clientX, y: e.clientY, de: x, arrastou: false } }}
        onPointerMove={(e) => {
          const t = toque.current
          if (!t || !e.buttons) return
          const dx = e.clientX - t.x
          if (!t.arrastou && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - t.y))) return
          if (!t.arrastou) { t.arrastou = true; e.currentTarget.setPointerCapture(e.pointerId) }
          setX(Math.max(-88, Math.min(0, t.de + dx)))
        }}
        onPointerUp={soltar} onPointerCancel={soltar}
        onClickCapture={(e) => { if (toque.current?.arrastou) { e.stopPropagation(); e.preventDefault(); toque.current = null } else if (x !== 0) { e.stopPropagation(); setX(0) } }}>
        {children}
      </div>
    </div>
  )
}

/** Linha de checklist: caixinha, texto e, à direita, o que o item pedir. */
export function Marcar({ marcado, tocar, nome, detalhe, riscar, children }: { marcado: boolean; tocar: () => void; nome: string; detalhe?: string; riscar?: boolean; children?: ReactNode }) {
  return (
    <>
      <button type="button" role="checkbox" aria-checked={marcado} aria-label={nome} onClick={(e) => { pular(e.currentTarget.firstElementChild, marcado ? 0.85 : 0.7); tocar() }} className="flex h-12 min-w-0 flex-1 items-center gap-3 px-2 text-left">
        <span className={cn('grid size-6 shrink-0 place-items-center rounded-sm ring-1 ring-muted-foreground transition-colors duration-300', marcado && 'bg-primary text-white ring-primary')}>
          {/* o traço se desenha ao marcar e some na hora ao desmarcar */}
          <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 12.5l4 4L18 8" strokeDasharray={18} className="transition-[stroke-dashoffset,opacity] duration-300" style={{ strokeDashoffset: marcado ? 0 : 18, opacity: marcado ? 1 : 0, transitionDelay: marcado ? '80ms' : '0ms' }} />
          </svg>
        </span>
        <span className="min-w-0">
          <span className={cn('relative block w-fit max-w-full transition-colors duration-300', riscar && marcado && 'text-muted-foreground')}>
            <span className="block truncate">{nome}</span>
            {riscar && <span aria-hidden className="absolute top-1/2 left-0 h-px bg-current transition-[width] duration-300" style={{ width: marcado ? '100%' : 0, transitionDelay: marcado ? '160ms' : '0ms' }} />}
          </span>
          {detalhe && <span className="block truncate text-xs text-muted-foreground">{detalhe}</span>}
        </span>
      </button>
      {children}
    </>
  )
}

/** Quantidade com − e +. */
export function Contador({ valor, mudar, min = 0, max }: { valor: number; mudar: (n: number) => void; min?: number; max?: number }) {
  const numero = useRef<HTMLSpanElement>(null)
  // no limite o botão treme para o lado dele e o número dá um empurrão
  const passo = (d: 1 | -1, botao: Element) => {
    const n = valor + d
    if (n >= min && (max === undefined || n <= max)) return mudar(n)
    mexer(botao, [{ translate: `${d * 8}px` }, { translate: '0' }])
    mexer(numero.current, [{ translate: `${d * 4}px` }, { translate: '0' }])
  }
  const botao = (d: 1 | -1, fim: boolean) => (
    <Button type="button" variant="secondary" size="icon" className={cn(fim && 'opacity-40')} aria-label={d > 0 ? 'Mais' : 'Menos'} aria-disabled={fim} onClick={(e) => passo(d, e.currentTarget)}>{d > 0 ? <Plus /> : <Minus />}</Button>
  )
  return (
    <div className="flex items-center gap-2">
      {botao(-1, valor <= min)}
      <span ref={numero} className="w-8 text-center font-semibold"><Rolar valor={valor} className="h-6 w-8" /></span>
      {botao(1, max !== undefined && valor >= max)}
    </div>
  )
}

/** Conta até o valor: o olho vê o que mudou. */
export function Numero({ valor, formatar = String }: { valor: number; formatar?: (n: number) => string }) {
  const [mostrado, setMostrado] = useState(0)
  const atual = useRef(0)
  useEffect(() => {
    const de = atual.current, inicio = performance.now()
    let quadro = 0
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / 560)
      atual.current = Math.round(de + (valor - de) * (1 - (1 - t) ** 3))
      setMostrado(atual.current)
      if (t < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [valor])
  return <>{formatar(mostrado)}</>
}

/** A ação principal da tela: sempre aqui, acima da barra. */
export function Flutuante({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return createPortal(
    <Button onClick={onClick} className="flutuante estoura fixed right-3 z-30 rounded-full px-4" style={{ bottom: 'calc(88px + var(--safe-bottom))' }}>{children}</Button>,
    document.body,
  )
}

/** Comparação entre pessoas ou duplas: o mesmo desenho em Contas e no Ranking. */
export function Barras({ linhas }: { linhas: { id: string; quadro: ReactNode; nome: ReactNode; valor: ReactNode; parte: number }[] }) {
  return (
    <div className="card divide-texto flex flex-col" style={{ '--recuo': '60px' } as React.CSSProperties}>
      {linhas.map((l) => (
        <div key={l.id} className="relative flex items-center gap-3 py-2 first:pt-0 last:pb-0">
          {l.quadro}
          <div className="min-w-0 flex-1 pr-2">
            <div className="flex items-baseline justify-between gap-3"><span className="truncate font-medium">{l.nome}</span><span className="font-semibold tabular-nums">{l.valor}</span></div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted"><div className="cresce h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${l.parte * 100}%` }} /></div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Quase sempre são os 4: os nomes só aparecem para quem tocar em Mudar. */
export function Divisao({ valor, mudar }: { valor: Pessoa[]; mudar: (p: Pessoa[]) => void }) {
  const d = useDados()
  const [aberto, setAberto] = useState(false)
  const quem = valor.length === PESSOAS.length ? 'os 4' : valor.map((p) => d.perfis[p].nome).join(', ') || 'ninguém'
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 pl-1">
        <span className="min-w-0 truncate text-muted-foreground">Dividido entre {quem}</span>
        <Button type="button" variant="ghost" size="sm" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>{aberto ? 'Pronto' : 'Mudar'}</Button>
      </div>
      {aberto && <div className="surge flex flex-col"><Pessoas valor={valor} mudar={mudar} /></div>}
    </div>
  )
}
