// Peças que se mexem: pulo, número que rola e estrelas. Escritas para o app.
import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const MOLA = 'cubic-bezier(.3,1.8,.5,1)'
export function mexer(el: Element | null | undefined, quadros: Keyframe[], duracao = 400, atraso = 0) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.animate(quadros, { duration: duracao, delay: atraso, easing: MOLA, fill: 'backwards' })
}
export const pular = (el: Element | null | undefined, de = 0.7, atraso = 0) => mexer(el, [{ scale: de }, { scale: 1 }], 400, atraso)

/** O número antigo sai para um lado e o novo entra pelo outro: para cima ao somar, para baixo ao tirar. */
export function Rolar({ valor, className }: { valor: number; className?: string }) {
  const [n, setN] = useState<{ atual: number; antes?: number }>({ atual: valor })
  if (n.atual !== valor) setN({ atual: valor, antes: n.atual })
  const dir = { '--dir': valor > (n.antes ?? valor) ? 1 : -1 } as React.CSSProperties
  return (
    <span className={cn('relative inline-block overflow-hidden text-center align-bottom tabular-nums', className)} style={dir}>
      <span key={n.atual} className={cn('block', n.antes !== undefined && 'rola-entra')}>{n.atual}</span>
      {n.antes !== undefined && <span key={`${n.antes}-${n.atual}`} aria-hidden className="rola-sai absolute inset-0">{n.antes}</span>}
    </span>
  )
}

const PALAVRAS = ['Toque numa estrela', 'Ruim', 'Fraco', 'Bom', 'Ótimo', 'Amamos']
/** Nota de 1 a 5: as estrelas acendem em fila e a palavra rola até a da nota. */
export function Estrelas({ nota, mudar }: { nota: number; mudar: (n: number) => void }) {
  const [antes, setAntes] = useState(nota)
  const dar = (n: number, grupo: Element) => {
    setAntes(nota)
    grupo.querySelectorAll('svg').forEach((s, i) => { if (i < n && (i >= nota || i === n - 1)) pular(s, 0.6, Math.max(0, i - nota) * 50) })
    mudar(n)
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex w-full justify-between">
        {[1, 2, 3, 4, 5].map((n) => (
          <Button key={n} type="button" variant="ghost" size="icon" aria-label={`Nota ${n}`} aria-pressed={n === nota} onClick={(e) => dar(n, e.currentTarget.parentElement!)}>
            <Star className={cn('size-8 fill-muted text-muted transition-[fill,color] duration-300', n <= nota && 'fill-primary text-primary')} style={{ transitionDelay: `${n <= nota ? Math.max(0, n - 1 - antes) * 50 : 0}ms` }} />
          </Button>
        ))}
      </div>
      <div className="h-6 overflow-hidden text-center font-medium">
        <div className="transition-transform duration-300" style={{ transform: `translateY(${-24 * nota}px)`, transitionTimingFunction: MOLA }}>
          {PALAVRAS.map((p, i) => <div key={p} aria-hidden={i !== nota} className="h-6">{p}</div>)}
        </div>
      </div>
    </div>
  )
}
