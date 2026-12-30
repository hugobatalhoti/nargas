import { useState } from 'react'
import { Club, Diamond, Heart, Spade } from 'lucide-react'
import { Escolha, Folha } from '@/components/comum'
import { Modal } from '@/components/sobreposto'
import { CARTAS, comuns, manilha, NAIPES, SINAIS } from '@/lib/truco'
import { cn } from '@/lib/utils'

const ICONE = { Zap: Club, Copas: Heart, Espadilha: Spade, 'Pica-fumo': Diamond }
type Naipe = (typeof NAIPES)[number]
const cor = (n?: Naipe) => (n?.vermelho ? 'text-[#e0342c]' : 'text-[#141414]')
const Simbolo = ({ n, className }: { n: Naipe; className?: string }) => { const I = ICONE[n.nome as keyof typeof ICONE]; return <I className={className} fill="currentColor" /> }

/** Carta branca: valor em cima, naipe embaixo, como na mesa de verdade. */
const Carta = ({ valor, naipe, className }: { valor: string; naipe?: Naipe; className?: string }) => (
  <span className={cn('flex h-28 flex-col items-start justify-between rounded-md bg-white p-3 text-left', cor(naipe), className)}>
    <span className="text-3xl font-medium">{valor}</span>
    {naipe && <Simbolo n={naipe} className="size-6" />}
  </span>
)
/** Carta virada para baixo. */
const Verso = ({ className }: { className?: string }) => (
  <span className={cn('block h-28 rounded-md bg-white p-1', className)}>
    <span className="block size-full rounded-sm" style={{ background: 'repeating-linear-gradient(45deg,#fff 0 4px,#1b1d21 4px 8px)' }} />
  </span>
)

/** O vira, a ordem de força e os sinais. Usado na mesa e na colinha. */
export function ForcaDasCartas({ vira, mudar, sinais, fecharSinais }: { vira?: string; mudar: (v: string) => void; sinais: boolean; fecharSinais: () => void }) {
  const [escolhendo, setEscolhendo] = useState(false)
  const m = vira && manilha(vira)
  return (
    <>
      <button type="button" aria-label="Escolher o vira" onClick={() => setEscolhendo(true)} className="flex flex-col items-center gap-1 self-center transition-transform active:scale-95">
        {vira ? <Carta key={vira} valor={vira} className="estoura w-20" /> : <span className="grid h-28 w-20 place-items-center rounded-md border border-dashed border-muted-foreground text-3xl text-muted-foreground">?</span>}
        <span className="text-xs text-muted-foreground">{vira ? 'Vira' : 'Toque no vira'}</span>
      </button>

      <div key={vira ?? 'sem'} className="flex flex-col gap-2">
        <p className="px-1 text-xs text-muted-foreground">Da mais forte para a mais fraca</p>
        <div className="cascata grid grid-cols-4 gap-1">
          {NAIPES.map((n) => (
            <span key={n.nome} className="flex min-w-0 flex-col gap-1">
              {m ? <Carta valor={m} naipe={n} /> : <Verso />}
              <span className="text-center text-xs text-muted-foreground">{n.nome}</span>
            </span>
          ))}
        </div>
        {vira && <div className="cascata grid grid-cols-9 gap-1">{comuns(vira).map((c) => <span key={c} className="grid h-12 place-items-center rounded-sm bg-white font-medium text-[#141414]">{c}</span>)}</div>}
      </div>

      <Folha aberta={sinais} fechar={fecharSinais} titulo="Sinais">
        <div className="card divide-texto flex shrink-0 flex-col" style={{ '--recuo': '52px' } as React.CSSProperties}>
          {[...NAIPES.map((n) => ({ id: n.nome as keyof typeof SINAIS, naipe: n as Naipe | undefined })), { id: 'Três' as const, naipe: undefined }].map((s) => (
            <div key={s.id} className="relative flex items-center gap-3 px-2 py-2">
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-md bg-white font-bold ring-1 ring-border', cor(s.naipe))}>{s.naipe ? <Simbolo n={s.naipe} className="size-4" /> : '3'}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{SINAIS[s.id]}</span><span className="block text-xs text-muted-foreground">{s.id}</span></span>
            </div>
          ))}
        </div>
      </Folha>

      <Modal aberto={escolhendo} fechar={() => setEscolhendo(false)} titulo="Qual é o vira?">
        <Escolha valor={vira ?? ''} colunas={5} mudar={(v) => { mudar(v); setEscolhendo(false) }} opcoes={CARTAS.map((c): [string, string] => [c, c])} />
      </Modal>
    </>
  )
}
