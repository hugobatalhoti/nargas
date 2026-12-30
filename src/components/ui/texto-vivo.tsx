// As letras pulam para dentro enquanto se digita. O campo de verdade continua por baixo
// (cursor, seleção, colar); só o desenho do texto é nosso.
import * as React from 'react'

type Letra = { id: number; c: string; nova?: number; saiu?: boolean }
type Campo = HTMLInputElement | HTMLTextAreaElement
const COPIAR = ['fontFamily', 'fontSize', 'fontWeight', 'fontVariantNumeric', 'lineHeight', 'letterSpacing', 'textAlign', 'paddingTop', 'paddingLeft', 'paddingRight', 'borderTopWidth', 'borderLeftWidth', 'borderRightWidth'] as const

let proximo = 0
const letra = (c: string, nova?: number): Letra => ({ id: ++proximo, c, nova })

/** Mantém as letras que não mudaram; anima só o que entrou e o que saiu. */
function comparar(antes: Letra[], texto: string) {
  const vivas = antes.filter((l) => !l.saiu), novo = [...texto]
  let a = 0, z = 0
  while (a < vivas.length && a < novo.length && vivas[a].c === novo[a]) a++
  while (z < vivas.length - a && z < novo.length - a && vivas[vivas.length - 1 - z].c === novo[novo.length - 1 - z]) z++
  return [
    ...vivas.slice(0, a),
    ...vivas.slice(a, vivas.length - z).map((l) => ({ ...l, saiu: true })),
    ...novo.slice(a, novo.length - z).map((c, i) => letra(c, Math.min(i, 12) * 18)),
    ...vivas.slice(vivas.length - z),
  ]
}

export function TextoVivo({ campo, linhas }: { campo: React.RefObject<Campo | null>; linhas?: boolean }) {
  // o que já estava preenchido aparece parado
  const [letras, setLetras] = React.useState<Letra[]>([])
  const texto = React.useRef<string | null>(null)
  const caixa = React.useRef<HTMLDivElement>(null)
  const dentro = React.useRef<HTMLDivElement>(null)

  const rolar = () => { const el = campo.current; if (el && dentro.current) dentro.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)` }
  const ler = () => {
    const el = campo.current
    if (!el || el.value === texto.current) return rolar()
    const primeiro = texto.current === null
    texto.current = el.value
    setLetras((l) => (primeiro ? [...el.value].map((c) => letra(c)) : comparar(l, el.value)))
  }

  // campo controlado muda no render; campo solto avisa por evento
  React.useLayoutEffect(() => { ler(); rolar() })
  React.useEffect(() => {
    const el = campo.current!, estilo = getComputedStyle(el), alvo = caixa.current!
    for (const k of COPIAR) alvo.style[k] = estilo[k]
    const eventos = ['input', 'scroll', 'keyup', 'pointerup']
    const ouvir = () => requestAnimationFrame(ler)
    eventos.forEach((e) => el.addEventListener(e, ouvir))
    return () => eventos.forEach((e) => el.removeEventListener(e, ouvir))
  }, [])

  const tirar = (id: number) => setLetras((l) => l.filter((x) => x.id !== id))
  const desenhar = (l: Letra) => l.saiu
    ? <span key={l.id} className="relative inline-block w-0"><span className="letra-sai absolute top-0 left-0" onAnimationEnd={() => tirar(l.id)}>{l.c}</span></span>
    : <span key={l.id} className={l.nova === undefined ? 'inline-block whitespace-pre' : 'letra-entra inline-block whitespace-pre'} style={{ animationDelay: `${l.nova}ms` }}>{l.c}</span>

  // no campo de várias linhas, a palavra não pode quebrar no meio
  const palavras = letras.reduce<Letra[][]>((g, l) => {
    const ultimo = g[g.length - 1]
    if (ultimo && !/\s/.test(l.c) && !/\s/.test(ultimo[0].c)) ultimo.push(l)
    else g.push([l])
    return g
  }, [])

  return (
    <div ref={caixa} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden border-solid border-transparent text-foreground [font-kerning:none] [font-variant-ligatures:none] ${linhas ? '' : 'flex flex-col justify-center !pt-0'}`}>
      <div ref={dentro} className={linhas ? 'break-words whitespace-pre-wrap' : 'whitespace-pre'}>
        {linhas ? palavras.map((g) => (/\s/.test(g[0].c) ? <React.Fragment key={g[0].id}>{g[0].c}</React.Fragment> : <span key={g[0].id} className="inline-block max-w-full">{g.map(desenhar)}</span>)) : letras.map(desenhar)}
      </div>
    </div>
  )
}
