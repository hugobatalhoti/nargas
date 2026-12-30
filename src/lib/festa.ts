// Onda de cor que atravessa a tela ("Sweep", de liquidglass.onemorethink.dev, MIT: ver sweep/LICENSE).
import { flushSync } from 'react-dom'
import { sweepFrom, sweepPage, type SweepFrom } from '@/lib/sweep/glass-sweep'

/** As quatro cores da onda saem da cor do tema: funda, viva, clara e quase branca. */
function cores() {
  const base = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
  const n = parseInt(base.slice(1), 16)
  const misturar = (alvo: number, q: number) => '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - q) + alvo * q).toString(16).padStart(2, '0')).join('')
  return [misturar(0, 0.4), base, misturar(255, 0.35), misturar(255, 0.75)]
}

export function festejar(mudanca: () => void, de: SweepFrom = 'center') {
  const tocado = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : document.querySelector('main')!
  const tocou = sweepPage({ ...sweepFrom(tocado, de), under: null, from: de, colors: cores(), work: Promise.resolve(), change: () => flushSync(mudanca) })
  // sem WebGL ou com "reduzir movimento", a tela muda sem a onda
  if (!tocou) mudanca()
}
