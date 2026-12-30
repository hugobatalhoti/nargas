// Quais ações viram notificação. Título e descrição de uma linha cada.
import { CASAIS, GRUPOS, PESSOAS, type Dados, type Pessoa } from './store'
import { reais } from './utils'

export type Novo = { chave: string; tipo: keyof Dados['avisos']; titulo: string; texto: string; tela: 'inicio' | 'contas' | 'lista' | 'jogos'; vale: (d: Dados) => boolean }

const dia = (iso: string) => (iso === new Date().toLocaleDateString('en-CA') ? 'hoje' : `${iso.slice(8)}/${iso.slice(5, 7)}`)
const e = (ns: string[]) => ns.join(', ').replace(/, ([^,]*)$/, ' e $1')

export function novidades(antes: Dados, d: Dados, eu: Pessoa): Novo[] {
  const saida: Novo[] = []
  const nome = (p: Pessoa) => d.perfis[p].nome
  const novos = <T extends { id: string }>(a: T[], b: T[]) => b.filter((x) => !a.some((y) => y.id === x.id))

  for (const r of d.roles) {
    const velho = antes.roles.find((x) => x.id === r.id)
    const quando = [r.titulo, dia(r.data), r.hora, r.local].filter(Boolean).join(' · ')
    const igual = (x: Dados) => x.roles.find((y) => y.id === r.id)
    if (!velho) { saida.push({ chave: `role:${r.id}`, tipo: 'roles', titulo: `${nome(eu)} marcou um rolê`, texto: quando, tela: 'inicio', vale: (x) => !!igual(x) }); continue }
    if (velho.data !== r.data || velho.hora !== r.hora || velho.local !== r.local || velho.titulo !== r.titulo)
      saida.push({ chave: `muda:${r.id}`, tipo: 'roles', titulo: `${nome(eu)} mudou o rolê`, texto: quando, tela: 'inicio', vale: (x) => igual(x)?.hora === r.hora && igual(x)?.data === r.data })
    const vou = r.respostas[eu]
    if (vou !== undefined && vou !== velho.respostas[eu]) {
      const todos = GRUPOS[r.grupo].quem.every((p) => r.respostas[p])
      saida.push({ chave: `resposta:${r.id}`, tipo: 'roles', titulo: todos ? 'Rolê fechado' : `${nome(eu)} ${vou ? 'vai' : 'não vai'}`, texto: todos ? `${r.titulo}: todo mundo vai` : quando, tela: 'inicio', vale: (x) => igual(x)?.respostas[eu] === vou })
    }
  }
  for (const r of novos(d.roles, antes.roles)) if (r.por === eu)
    saida.push({ chave: `cancela:${r.id}`, tipo: 'roles', titulo: `${nome(eu)} cancelou o rolê`, texto: `${r.titulo} · ${dia(r.data)} ${r.hora}`, tela: 'inicio', vale: (x) => !x.roles.some((y) => y.id === r.id) })

  for (const g of novos(antes.gastos, d.gastos))
    saida.push({ chave: `gasto:${g.id}`, tipo: 'contas', titulo: `${nome(eu)} lançou um gasto`, texto: `${g.descricao} · ${reais(g.valor)}`, tela: 'contas', vale: (x) => x.gastos.some((y) => y.id === g.id) })
  for (const a of novos(antes.acertos, d.acertos))
    saida.push({ chave: `acerto:${a.id}`, tipo: 'contas', titulo: `${e(CASAIS[a.de].map(nome))} pagaram`, texto: `Acerto de ${reais(a.valor)}`, tela: 'contas', vale: (x) => x.acertos.some((y) => y.id === a.id) })
  for (const i of d.estoque) {
    const velho = antes.estoque.find((x) => x.id === i.id)
    if (velho && velho.qtd > velho.avisa && i.qtd <= i.avisa)
      saida.push({ chave: `estoque:${i.id}`, tipo: 'estoque', titulo: `${i.nome} acabando`, texto: `Restam ${i.qtd}, já está na lista`, tela: 'lista', vale: (x) => x.estoque.some((y) => y.id === i.id && y.qtd <= y.avisa) })
  }
  for (const p of novos(antes.partidas, d.partidas)) {
    const ganhou = p.times[p.vencedor]
    saida.push({ chave: `partida:${p.id}`, tipo: 'jogos', titulo: ganhou.length > 1 ? `${e(ganhou.map(nome))} venceram` : `${nome(ganhou[0])} venceu`, texto: [p.jogo, p.placar && `${p.placar[p.vencedor]} a ${p.placar[p.vencedor ? 0 : 1]}`].filter(Boolean).join(' · '), tela: 'jogos', vale: (x) => x.partidas.some((y) => y.id === p.id) })
  }
  return saida
}
export const outros = (eu: Pessoa) => PESSOAS.filter((p) => p !== eu)
