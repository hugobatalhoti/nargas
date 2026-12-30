import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { hoje, uid } from './utils'
import type { Capa } from './cores'
import { aplicar, diferenca, emOrdem } from './linhas'
import { supabase } from './supabase'

export type Pessoa = 'hugo' | 'cecilia' | 'alan' | 'bruna'
export type Casal = 0 | 1
export const PESSOAS: Pessoa[] = ['hugo', 'cecilia', 'alan', 'bruna']
export const CASAIS: [Pessoa, Pessoa][] = [['hugo', 'cecilia'], ['alan', 'bruna']]
export const casalDe = (p: Pessoa): Casal => (CASAIS[0].includes(p) ? 0 : 1)
export const GRUPOS = {
  todos: { nome: 'Todos', quem: PESSOAS },
  meninas: { nome: 'Meninas', quem: ['cecilia', 'bruna'] as Pessoa[] },
  meninos: { nome: 'Meninos', quem: ['hugo', 'alan'] as Pessoa[] },
}
export type Grupo = keyof typeof GRUPOS

export type Role = { id: string; titulo: string; local: string; data: string; hora: string; grupo: Grupo; por: Pessoa; respostas: Partial<Record<Pessoa, boolean>> }
export type Gasto = { id: string; descricao: string; valor: number; categoria: string; pagou: Pessoa[]; divide: Pessoa[]; data: string; itens?: string[] }
export type Acerto = { id: string; de: Casal; valor: number; data: string }
export type Item = { id: string; nome: string; qtd: number; avisa: number }
export type Uso = { id: string; data: string; itens: Record<string, number> }
/** Item da lista de compras; com estoqueId, volta para o estoque do Roch. */
export type ItemLista = { id: string; nome: string; qtd: number; preco: number; pego: boolean; estoqueId?: string; de?: string }
export type Ingrediente = { id: string; nome: string; tenho: boolean }
export type Favorito = { id: string; tipo: 'pedir' | 'fazer'; nome: string; nota: number; campos: Record<string, string>; itens?: Ingrediente[] }
export type Partida = { id: string; jogo: string; times: Pessoa[][]; vencedor: 0 | 1; placar?: [number, number]; data: string }
/** Como a mesa estava antes de cada toque, para voltar um por um. */
export type Lance = { pontos: [number, number]; vale?: number; vira?: string }
export type Mesa = { times: Pessoa[][]; pontos: [number, number]; lances: Lance[]; vale?: number; vira?: string }

/** Partida por rodadas em andamento; `antes` é o que dá para desfazer. */
export type Jogando = { total: number; feitas: number; pontos: Record<string, number>; times?: Pessoa[][]; empate?: boolean; antes: { feitas: number; pontos: Record<string, number> }[] }
export type Recebido = { id: string; titulo: string; texto: string; quando: string; lida: boolean; tela: 'inicio' | 'contas' | 'roch' | 'jogos' | 'lista'; de?: Pessoa }

export type Dados = {
  recebidos: Recebido[]; logo: 'vaso' | 'linha' | 'solto'
  versao: number
  perfis: Record<Pessoa, { nome: string; pix: string; foto?: string; capa?: Capa; textura?: import('@/components/Textura').Textura }>
  roles: Role[]; gastos: Gasto[]; acertos: Acerto[]; estoque: Item[]; usos: Uso[]; lista: ItemLista[]; comprovante?: string; vez: number; abate?: Casal
  favoritos: Favorito[]; partidas: Partida[]; mesa: Mesa | null; vitoria?: string; jogando?: Record<string, Jogando>; ajuste?: number
  // só deste aparelho
  eu: Pessoa | null; tema: 'dark' | 'light' | 'system'; 
  avisos: { roles: boolean; contas: boolean; estoque: boolean; jogos: boolean }
}

const vazio: Dados = {
  ajuste: 10,
  versao: 5,
  perfis: {
    hugo: { nome: 'Hugo', pix: '' }, cecilia: { nome: 'Cecília', pix: '', foto: '/fotos/cecilia.jpg' },
    alan: { nome: 'Allan', pix: '', foto: '/fotos/alan.jpg' }, bruna: { nome: 'Bruna', pix: '', foto: '/fotos/bruna.jpg' },
  },
  roles: [], gastos: [], acertos: [], usos: [], lista: [], vez: 0, favoritos: [], partidas: [], mesa: null,
  estoque: [
    { id: 'carvao', nome: 'Carvão', qtd: 0, avisa: 2 },
    { id: 'essencia', nome: 'Essência', qtd: 0, avisa: 1 },
    { id: 'papel', nome: 'Papel alumínio', qtd: 0, avisa: 2 },
  ],
  eu: null, tema: 'dark', logo: 'vaso', recebidos: [],
  avisos: { roles: true, contas: true, estoque: true, jogos: true },
}

/** Dados inventados, só para ver as telas cheias. Apagar em Perfil. */
const exemplo = (): Dados => ({
  ...structuredClone(vazio),
  recebidos: [
    { id: uid(), titulo: 'Allan propôs um rolê', texto: 'Hoje, 20:00 · Casa da Bruna', quando: 'há 10 min', lida: false, tela: 'inicio' },
    { id: uid(), titulo: 'Bruna lançou um gasto', texto: 'Essência · R$ 36,00', quando: 'há 1 h', lida: false, tela: 'contas' },
    { id: uid(), titulo: 'Carvão acabando', texto: 'Dá para mais um rolê', quando: 'ontem', lida: true, tela: 'roch' },
  ],
  roles: [{ id: uid(), titulo: 'Narga', local: 'Casa da Bruna', data: hoje(), hora: '20:00', grupo: 'todos', por: 'alan', respostas: { alan: true, bruna: true, cecilia: true } }],
  gastos: [
    { id: uid(), descricao: 'Janta de hoje', valor: 12000, categoria: 'Comida', pagou: ['hugo'], divide: PESSOAS, data: hoje() },
    { id: uid(), descricao: 'Essência', valor: 3600, categoria: 'Narguilé', pagou: ['bruna'], divide: PESSOAS, data: hoje() },
  ],
  estoque: [
    { id: 'carvao', nome: 'Carvão', qtd: 4, avisa: 4 },
    { id: 'essencia', nome: 'Essência', qtd: 5, avisa: 1 },
    { id: 'papel', nome: 'Papel alumínio', qtd: 6, avisa: 2 },
  ],
  lista: [{ id: uid(), nome: 'Carvão', qtd: 1, preco: 0, pego: false, estoqueId: 'carvao', de: 'Roch' }],
  usos: [{ id: uid(), data: hoje(), itens: { carvao: 3, essencia: 1, papel: 1 } }],
  favoritos: [
    { id: uid(), tipo: 'pedir', nome: 'Hamburgueria do bairro', nota: 5, campos: { pedido: '4 smash com batata', preco: 'R$ 120', link: '' } },
    { id: uid(), tipo: 'fazer', nome: 'Pizza de frigideira', nota: 4, campos: { preparo: 'Dourar a massa e tampar.', tempo: '30 min' }, itens: ['Massa', 'Molho', 'Queijo', 'Calabresa'].map((nome, i) => ({ id: uid(), nome, tenho: i === 1 })) },
  ],
  partidas: [
    { id: uid(), jogo: 'Truco', times: [CASAIS[0], CASAIS[1]], vencedor: 0, placar: [12, 7], data: hoje() },
    { id: uid(), jogo: 'Truco', times: [['hugo', 'alan'], ['cecilia', 'bruna']], vencedor: 1, placar: [9, 12], data: hoje() },
  ],
})

// com o servidor ligado, os dados de teste do protótipo nunca sobem
const CHAVE = supabase ? 'nargas-nuvem' : 'nargas-v1'
/** Traz o que foi salvo por versões anteriores do protótipo. */
function atualizar(d: Dados): Dados {
  if (d.versao === 5) return d
  // v5: só azul e laranja, e uma lista de compras para tudo
  d.lista = d.estoque.filter((i) => i.qtd <= i.avisa).map((i) => ({ id: uid(), nome: i.nome, qtd: 1, preco: 0, pego: false, estoqueId: i.id, de: 'Roch' }))
  d.vez = 0
  if (d.versao === 4) { d.versao = 5; return d }
  d.roles.filter((r) => r.titulo === 'Narga e truco' && r.por === 'alan').forEach((r) => { r.respostas = { alan: true, bruna: true, cecilia: true } })
  const lista = (p: unknown) => (Array.isArray(p) ? p : [p]) as Pessoa[]
  d.gastos.forEach((g) => { g.pagou = lista(g.pagou) })
  d.favoritos.forEach((f) => {
    if (f.tipo === 'fazer' && !f.itens) f.itens = (f.campos.ingredientes ?? '').split(/[,\n]/).map((n) => n.trim()).filter(Boolean).map((nome) => ({ id: uid(), nome, tenho: false }))
  })
  d.avisos = { roles: true, contas: true, estoque: true, jogos: true }
  if (!d.recebidos.length) d.recebidos = exemplo().recebidos
  d.versao = 5
  return d
}
const semDados = (): Dados => {
  const d = structuredClone(vazio)
  for (const p of PESSOAS) delete d.perfis[p].foto
  return d
}
const ler = (): Dados => {
  if (supabase) {
    try { return { ...semDados(), ...JSON.parse(localStorage.getItem(CHAVE) ?? '{}') } } catch { return semDados() }
  }
  try {
    // Allan tem dois L (os ids são minúsculos e não mudam)
    const salvo = localStorage.getItem(CHAVE)?.replace(/\bAlan\b/g, 'Allan')
    if (salvo) {
      const d = atualizar({ ...vazio, ...JSON.parse(salvo), versao: JSON.parse(salvo).versao })
      for (const r of d.roles) if (r.titulo === 'Narga e truco') r.titulo = 'Narga'
      // um rolê gasta 4 carvões e 2 papéis; essência tem de sobra
      if (!salvo.includes('"ajuste":10')) {
        for (const i of d.estoque) i.avisa = i.id === 'carvao' ? 4 : i.id === 'papel' ? 2 : i.avisa
        const e = d.estoque.find((i) => i.id === 'essencia')
        if (e) { e.qtd = Math.max(e.qtd, 5); d.lista = d.lista.filter((l) => l.estoqueId !== 'essencia' || l.pego) }
        d.ajuste = 10
      }
      // antes o título era a lista inteira de itens
      for (const g of d.gastos) {
        const so = g.descricao.match(/^(.*) \(só (.*)\)$/)
        if (so) { g.itens = so[1].split(', '); g.descricao = `Só ${so[2]}` }
        else if (!g.itens && g.descricao.includes(', ')) { g.itens = g.descricao.split(', '); g.descricao = g.categoria === 'Comida' ? 'Mercado' : g.categoria }
      }
      for (const p of ['alan', 'bruna', 'cecilia'] as const) d.perfis[p].foto ||= vazio.perfis[p].foto
      return d
    }
  } catch { /* dado corrompido: recomeça */ }
  return exemplo()
}
/** Só no protótipo local: a cada F5 o rolê de hoje às 20h volta a perguntar se você vai. */
function reabrir(d: Dados) {
  if (!import.meta.env.DEV || supabase) return d
  let r = d.roles.find((x) => x.titulo === 'Narga' && x.hora === '20:00' && x.por === 'alan')
  if (!r) d.roles.push(r = { id: uid(), titulo: 'Narga', local: 'Casa da Bruna', data: hoje(), hora: '20:00', grupo: 'todos', por: 'alan', respostas: { alan: true, bruna: true, cecilia: true } })
  r.data = hoje()
  if (d.eu) delete r.respostas[d.eu]
  return d
}
let dados = reabrir(ler())
const ouvintes = new Set<() => void>()
let envio: ((antes: Dados, depois: Dados) => void) | undefined
/** Quem sincroniza fica sabendo do que mudou neste aparelho. */
export const aoGravar = (f: typeof envio) => { envio = f }
export const atual = () => dados
const gravar = (novo: Dados, deFora = false) => {
  const antes = dados
  dados = novo
  if (!deFora) envio?.(antes, novo)
  try { localStorage.setItem(CHAVE, JSON.stringify(novo)) } catch { toast.error('Sem espaço neste aparelho') }
  ouvintes.forEach((f) => f())
}
export const useDados = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => dados)

/** Muda os dados sem aviso (digitação, preferências). */
export function mudar(fn: (d: Dados) => void) {
  const novo = structuredClone(dados); fn(novo)
  // o combinado de abater acaba quando a dívida zera ou vira de lado
  if (novo.abate !== undefined && devedor(novo) !== novo.abate) delete novo.abate
  gravar(novo)
}
/** Toda ação do usuário: muda, avisa e deixa desfazer. Um aviso só, para Desfazer não pular ações. */
export function fazer(aviso: string, fn: (d: Dados) => void) {
  const antes = dados
  mudar(fn)
  // desfaz só o que esta ação mudou: o que chegou dos outros fica
  const feito = emOrdem(diferenca(antes, dados))
  const lidas = antes.recebidos
  toast.success(aviso, { id: 'acao', action: { label: 'Desfazer', onClick: () => mudar((d) => { for (const m of feito) aplicar(d, m.chave, m.antes); d.recebidos = lidas }) } })
}
/** Uma linha que outra pessoa mudou. */
export function receber(chave: string, json: string | undefined) {
  const novo = structuredClone(dados); aplicar(novo, chave, json); gravar(novo, true)
}
/** Tudo o que está no servidor, no lugar do que havia aqui. */
export function substituir(l: { chave: string; json: string | undefined }[], recebidos: Recebido[]) {
  const novo = semDados()
  novo.estoque = []
  Object.assign(novo, { eu: dados.eu, tema: dados.tema, logo: dados.logo, vitoria: dados.vitoria, recebidos })
  for (const x of l) aplicar(novo, x.chave, x.json)
  gravar(novo, true)
}
export const zerar = () => fazer('Dados de exemplo apagados', (d) => Object.assign(d, structuredClone(vazio), { eu: d.eu, tema: d.tema, logo: d.logo }))

/** Quanto o casal 1 deve ao casal 0, em centavos (negativo = o casal 0 deve). */
export function saldo(d: Dados) {
  let s = 0
  for (const g of d.gastos) {
    if (!g.divide.length || !g.pagou.length) continue
    // o casal 1 deve o que consumiu menos o que ele mesmo pagou
    for (const p of g.divide) if (casalDe(p) === 1) s += g.valor / g.divide.length
    for (const p of g.pagou) if (casalDe(p) === 1) s -= g.valor / g.pagou.length
  }
  for (const a of d.acertos) s += a.de === 1 ? -a.valor : a.valor
  return Math.round(s)
}
export const devedor = (d: Dados): Casal | undefined => { const s = saldo(d); return s > 0 ? 1 : s < 0 ? 0 : undefined }
/** Lança gastos e, se o combinado era abater, diz quanto saiu da dívida. */
export function lancar(aviso: string, fn: (d: Dados) => void) {
  const depois = structuredClone(dados); fn(depois)
  const abateu = dados.abate === undefined ? 0 : Math.abs(saldo(dados)) - (devedor(depois) === dados.abate ? Math.abs(saldo(depois)) : 0)
  fazer(abateu > 0 ? `Abateu ${(abateu / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} da dívida` : aviso, fn)
}
export const nomeCasal = (d: Dados, c: Casal) => CASAIS[c].map((p) => d.perfis[p].nome).join(' e ')
export const acabando = (d: Dados) => d.estoque.filter((i) => i.qtd <= i.avisa)

/** Põe um item do estoque na lista, se ainda não estiver lá. */
export function porNaLista(x: Dados, i: Item) {
  if (!x.lista.some((l) => l.estoqueId === i.id)) x.lista.push({ id: uid(), nome: i.nome, qtd: 1, preco: 0, pego: false, estoqueId: i.id, de: 'Roch' })
}
