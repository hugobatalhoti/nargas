// O truco pedido toma a tela: a palavra em cima, a carta com o valor no meio e os naipes voando.
import { createPortal } from 'react-dom'
import { Club, Diamond, Heart, Spade } from 'lucide-react'

export type Pedido = { texto: string; valor: number }
const NAIPES = [Club, Heart, Spade, Diamond]

export function Grito({ pedido, fim }: { pedido: Pedido; fim: () => void }) {
  return createPortal(
    <div role="status" key={pedido.valor} onClick={fim} onAnimationEnd={(e) => e.target === e.currentTarget && fim()} className="grito fixed inset-0 z-50 overflow-hidden bg-primary text-white">
      <div className="grito-treme flex size-full flex-col items-center justify-center gap-8">
        {[0, 1].map((i) => <span key={i} aria-hidden className="grito-anel absolute top-1/2 left-1/2 -mt-40 -ml-40 size-80 rounded-full border-4 border-white/30" style={{ animationDelay: `${120 + i * 240}ms` }} />)}
        {Array.from({ length: 12 }, (_, i) => {
          const N = NAIPES[i % 4], a = (i / 12) * Math.PI * 2 + 0.3, longe = i % 2 ? 320 : 220
          return <N key={i} aria-hidden className="grito-naipe absolute top-1/2 left-1/2 -mt-4 -ml-4 size-8 fill-white" style={{ '--x': `${Math.round(Math.cos(a) * longe)}px`, '--y': `${Math.round(Math.sin(a) * longe)}px`, animationDelay: `${160 + (i % 3) * 40}ms` } as React.CSSProperties} />
        })}
        <span className="grito-texto relative text-[80px] leading-[80px] font-black tracking-tight uppercase italic">{pedido.texto}</span>
        <span className="grito-carta relative flex h-64 w-48 flex-col items-center justify-center rounded-xl bg-white text-primary">
          <Spade aria-hidden className="absolute top-4 left-4 size-6 fill-current" />
          <Spade aria-hidden className="absolute right-4 bottom-4 size-6 rotate-180 fill-current" />
          <span className="text-[128px] leading-[128px] font-black tabular-nums">{pedido.valor}</span>
        </span>
        <span className="grito-base relative rounded-md bg-white/20 px-4 py-2 text-xl font-semibold">A mão vale {pedido.valor}</span>
      </div>
    </div>,
    document.body,
  )
}
