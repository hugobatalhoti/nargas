import { createPortal } from 'react-dom'
import { Handshake, Heart, PartyPopper, Sparkles, Trophy, type LucideIcon } from 'lucide-react'
import { Avatar } from '@/components/comum'
import { Button } from '@/components/ui/button'
import { casalDe, useDados, type Partida, type Pessoa } from '@/lib/store'

/** O clima muda com a dupla: casal ganha coração; amigos ganham festa. */
function clima(ps: Pessoa[]): { frase: string; selo: LucideIcon; chuva: LucideIcon[]; cor: string } {
  if (ps.length === 1) return { frase: 'Levou a melhor', selo: Trophy, chuva: [Sparkles, PartyPopper], cor: 'var(--primary)' }
  if (casalDe(ps[0]) === casalDe(ps[1])) return { frase: 'O amor venceu', selo: Heart, chuva: [Heart], cor: '#ff2e7e' }
  const meninas = ps.every((p) => p === 'cecilia' || p === 'bruna'), meninos = ps.every((p) => p === 'hugo' || p === 'alan')
  return { frase: meninas ? 'As meninas mandaram' : meninos ? 'Os meninos mandaram' : 'A amizade prevaleceu', selo: Handshake, chuva: [Sparkles, PartyPopper, Handshake], cor: 'var(--primary)' }
}

export function Vitoria({ partida, novaPartida, ranking }: { partida: Partida; novaPartida: () => void; ranking: () => void }) {
  const d = useDados()
  const { times, vencedor, placar } = partida
  const ganhou = times[vencedor], perdeu = times[vencedor ? 0 : 1]
  const nomes = (ps: Pessoa[]) => ps.map((p) => d.perfis[p].nome).join(' e ')
  const c = clima(ganhou)
  return (
    <div className="cascata flex flex-col gap-3 pt-6 text-center">
      {createPortal(
        <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden" style={{ color: c.cor }}>
          {Array.from({ length: 20 }, (_, i) => {
            const Icone = c.chuva[i % c.chuva.length]
            return <Icone key={i} className={i % 3 ? 'sobe size-6' : 'sobe size-8'} fill={c.chuva.length === 1 ? 'currentColor' : 'none'} style={{ left: `${(i * 37) % 92}%`, animationDelay: `${(i * 7) % 20 * 120}ms` }} />
          })}
        </div>,
        document.body,
      )}
      <div className="flex flex-col items-center">
        <div className="relative flex -space-x-4">
          {ganhou.map((p) => <Avatar key={p} p={p} className="estoura size-28 rounded-xl text-3xl ring-4 ring-background" />)}
          <span className="estoura absolute -bottom-4 left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-card ring-4 ring-background" style={{ color: c.cor }}><c.selo className="size-6" /></span>
        </div>
        <p className="mt-8 text-2xl font-bold">{nomes(ganhou)}</p>
        <p className="text-muted-foreground">{c.frase}</p>
      </div>
      {placar && (
        <div className="card flex items-center">
          <div className="min-w-0 flex-1 py-2"><p className="text-3xl font-bold tabular-nums">{placar[vencedor]}</p><p className="truncate text-xs text-muted-foreground">{nomes(ganhou)}</p></div>
          <span className="text-muted-foreground">×</span>
          <div className="min-w-0 flex-1 py-2"><p className="text-3xl font-bold text-muted-foreground tabular-nums">{placar[vencedor ? 0 : 1]}</p><p className="truncate text-xs text-muted-foreground">{nomes(perdeu)}</p></div>
        </div>
      )}
      <Button onClick={novaPartida}>Nova partida</Button>
      <Button variant="secondary" onClick={ranking}>Ver ranking</Button>
    </div>
  )
}
