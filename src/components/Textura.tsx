import { Club, Diamond, Dices, Flame, Gamepad2, Heart, Puzzle, Spade, type LucideIcon } from 'lucide-react'
import { Narguile } from '@/components/Logo'

const L = 'rgb(255 255 255 / .2)'
type Desenho = { nome: string; icones?: readonly (LucideIcon | typeof Narguile)[]; fundo?: React.CSSProperties }

/** Desenhos repetidos (ícones) e padrões geométricos (fundo). */
export const TEXTURAS = {
  narga: { nome: 'Narga', icones: [Narguile] },
  baralho: { nome: 'Baralho', icones: [Spade, Heart, Club, Diamond] },
  jogos: { nome: 'Jogos', icones: [Dices, Gamepad2, Puzzle] },
  fogo: { nome: 'Brasa', icones: [Flame] },
  listras: { nome: 'Listras', fundo: { backgroundImage: `repeating-linear-gradient(45deg, transparent 0 12px, ${L} 12px 24px)` } },
  xadrez: { nome: 'Xadrez', fundo: { backgroundImage: `conic-gradient(${L} 25%, transparent 0 50%, ${L} 0 75%, transparent 0)`, backgroundSize: '32px 32px' } },
  ondas: { nome: 'Ondas', fundo: { backgroundImage: `repeating-radial-gradient(circle at 50% 100%, transparent 0 16px, ${L} 16px 24px)` } },
  lisa: { nome: 'Lisa' },
} satisfies Record<string, Desenho>
export type Textura = keyof typeof TEXTURAS

/** `mini` é a miniatura da escolha: quatro desenhos inteiros, sem corte. */
export function Padrao({ tipo, mini }: { tipo: Textura; mini?: boolean }) {
  // quem tinha escolhido uma que saiu volta para a primeira
  const { icones, fundo } = (TEXTURAS[tipo] ?? TEXTURAS.narga) as Desenho
  if (fundo) return <div key={tipo} aria-hidden className="surge absolute inset-0" style={fundo} />
  if (!icones) return null
  if (mini) return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-2 place-items-center p-2 text-white/60">
      {[0, 1, 2, 3].map((i) => { const Icone = icones[i % icones.length]; return <Icone key={i} className="size-4 -rotate-12" /> })}
    </div>
  )
  return (
    <div key={tipo} aria-hidden className="surge absolute -inset-4 grid grid-cols-[repeat(10,40px)] content-center justify-center gap-x-0 text-white/30">
      {Array.from({ length: 50 }, (_, i) => {
        const linha = Math.floor(i / 10)
        const Icone = icones[(i + linha) % icones.length]
        return <span key={i} className="grid h-10 place-items-center" style={{ translate: linha % 2 ? '20px 0' : undefined }}><Icone className="size-6 -rotate-12" /></span>
      })}
    </div>
  )
}
