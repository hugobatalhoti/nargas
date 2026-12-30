// Os dados do app vistos como linhas soltas (coleção/id → valor). É o que viaja entre os celulares
// e o que o Desfazer restaura, sem passar por cima do que outra pessoa mudou.
import type { Dados, Pessoa } from './store'

const LISTAS = ['roles', 'gastos', 'acertos', 'estoque', 'usos', 'lista', 'favoritos', 'partidas'] as const
export type Linhas = Map<string, string>

export function linhas(d: Dados): Linhas {
  const m: Linhas = new Map()
  const por = (chave: string, v: unknown) => { if (v !== undefined && v !== null) m.set(chave, JSON.stringify(v)) }
  for (const c of LISTAS) for (const x of d[c]) por(`${c}/${x.id}`, c === 'roles' ? { ...x, respostas: undefined } : x)
  // cada resposta é uma linha: dois "Vou" ao mesmo tempo não se apagam
  for (const r of d.roles) for (const [p, vai] of Object.entries(r.respostas)) por(`respostas/${r.id}:${p}`, vai)
  for (const [p, perfil] of Object.entries(d.perfis)) por(`perfis/${p}`, perfil)
  if (d.eu) por(`preferencias/${d.eu}`, d.avisos)
  por('geral/vez', d.vez); por('geral/abate', d.abate); por('geral/comprovante', d.comprovante); por('mesa/truco', d.mesa)
  for (const [jogo, v] of Object.entries(d.jogando ?? {})) por(`jogando/${jogo}`, v)
  return m
}

/** Escreve uma linha nos dados; `json` ausente apaga. */
export function aplicar(d: Dados, chave: string, json: string | undefined) {
  const i = chave.indexOf('/'), c = chave.slice(0, i), id = chave.slice(i + 1)
  const v = json === undefined ? undefined : JSON.parse(json)
  if ((LISTAS as readonly string[]).includes(c)) {
    const lista = d[c as (typeof LISTAS)[number]] as { id: string; respostas?: object }[]
    const n = lista.findIndex((x) => x.id === id)
    if (v === undefined) { if (n >= 0) lista.splice(n, 1); return }
    if (c === 'roles') v.respostas = lista[n]?.respostas ?? {}
    if (n >= 0) lista[n] = v; else lista.push(v)
  } else if (c === 'respostas') {
    const [role, p] = id.split(':'), r = d.roles.find((x) => x.id === role)
    if (!r) return
    if (v === undefined) delete r.respostas[p as Pessoa]; else r.respostas[p as Pessoa] = v
  } else if (c === 'perfis') { if (v) d.perfis[id as Pessoa] = v }
  else if (c === 'preferencias') { if (v && id === d.eu) d.avisos = v }
  else if (c === 'geral') { if (id === 'vez') d.vez = v ?? 0; else if (id === 'abate') d.abate = v; else d.comprovante = v }
  else if (c === 'mesa') d.mesa = v ?? null
  else if (c === 'jogando') { d.jogando ??= {}; if (v === undefined) delete d.jogando[id]; else d.jogando[id] = v }
}

/** O que mudou de um estado para outro. */
export function diferenca(antes: Dados, depois: Dados) {
  const a = linhas(antes), b = linhas(depois)
  const chaves = new Set([...a.keys(), ...b.keys()])
  return [...chaves].filter((k) => a.get(k) !== b.get(k)).map((k) => ({ chave: k, antes: a.get(k), depois: b.get(k) }))
}
/** Roles entram antes das respostas. */
export const emOrdem = <T extends { chave: string }>(l: T[]) => l.sort((a, b) => Number(a.chave.startsWith('respostas/')) - Number(b.chave.startsWith('respostas/')))
