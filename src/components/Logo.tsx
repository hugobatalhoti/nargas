import { useDados, type Dados } from '@/lib/store'

export const LOGOS: [Dados['logo'], string][] = [['vaso', 'Cheio'], ['linha', 'Traço'], ['solto', 'Sem fundo']]

// narguilé: rosh em cima, prato, corpo, vaso e a mangueira saindo para o lado
const Cheio = () => (
  <g fill="currentColor">
    <path d="M14 6h12l-3 7h-6z" />
    <rect x="18" y="12" width="4" height="16" />
    <rect x="12" y="16" width="16" height="3" rx="1.5" />
    <path d="M17 26h6c0 3 7 5 7 10 0 3-2 5-4 6H14c-2-1-4-3-4-6 0-5 7-7 7-10z" />
    <path d="M21 23c7 0 7 10 12 10s5-6 5-13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <rect x="36" y="12" width="4" height="9" rx="2" />
  </g>
)
const Traco = () => (
  <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 7h12l-3 6h-6z" />
    <path d="M20 13v13M13 18h14" />
    <path d="M17 26h6c0 4 7 5 7 10 0 3-2 5-4 6H14c-2-1-4-3-4-6 0-5 7-6 7-10z" />
    <path d="M20 22c10 0 8 12 14 12 5 0 5-7 5-14" />
  </g>
)

export function Logo({ variante, className }: { variante?: Dados['logo']; className?: string }) {
  const v = useDados().logo
  const tipo = variante ?? v
  const fundo = tipo !== 'solto'
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="Nargas" className={className} style={{ color: fundo ? 'var(--primary-foreground)' : 'var(--primary)' }}>
      {fundo && <rect width="48" height="48" rx="12" fill="var(--primary)" />}
      <g transform={fundo ? 'translate(4.8 4.8) scale(.8)' : undefined}>{tipo === 'linha' ? <Traco /> : <Cheio />}</g>
    </svg>
  )
}

/** Só o desenho, na cor do texto. */
export const Narguile = ({ className }: { className?: string }) => <svg viewBox="0 0 48 48" aria-hidden className={className}><Cheio /></svg>
