import { useState } from 'react'
import { Gamepad2, Trophy } from 'lucide-react'
import type { Tela } from '@/App'
import { nomeDoDia } from '@/components/CampoData'
import { Escolhedor } from '@/components/Escolhedor'
import { Atalho, Avatar, Barras, Escolha, Item, Linha, Numero, Quadro, Secao, Vazio } from '@/components/comum'
import { JOGOS } from '@/lib/jogos'
import { useDados, fazer, PESSOAS, type Pessoa } from '@/lib/store'

export default function Jogos({ ir }: { ir: (t: Tela) => void }) {
  const d = useDados()
  const [aba, setAba] = useState<'jogar' | 'ranking'>(() => {
    const pedida = sessionStorage.getItem('abaJogos')
    sessionStorage.removeItem('abaJogos')
    return pedida === 'ranking' ? 'ranking' : 'jogar'
  })
  return (
    <>
      <Escolha valor={aba} mudar={setAba} opcoes={[['jogar', <><Gamepad2 />Jogar</>], ['ranking', <><Trophy />Ranking</>]]} />
      <div key={aba} className="cascata flex flex-col gap-2">
        {aba === 'ranking' ? <Ranking /> : Object.entries(JOGOS).map(([id, j]) => (
          <Atalho key={id} icone={<j.icone />} titulo={j.nome} abrir={() => ir(`jogo/${id}` as Tela)}
            detalhe={id === 'truco' && d.mesa ? `Partida rolando: ${d.mesa.pontos[0]} a ${d.mesa.pontos[1]}` : j.resumo} />
        ))}
      </div>
    </>
  )
}

function Ranking() {
  const d = useDados()
  const [jogo, setJogo] = useState('todos')
  const jogados = [...new Set(d.partidas.map((p) => p.jogo))]
  const partidas = d.partidas.filter((p) => jogo === 'todos' || p.jogo === jogo)
  const nomes = (ps: Pessoa[]) => ps.map((p) => d.perfis[p].nome).join(' e ')
  const vitorias = PESSOAS.map((p) => ({ p, n: partidas.filter((m) => m.times[m.vencedor].includes(p)).length })).sort((a, b) => b.n - a.n)
  const max = Math.max(1, ...vitorias.map((v) => v.n))
  const duplas = new Map<string, { ps: Pessoa[]; n: number }>()
  for (const m of partidas) {
    const ps = PESSOAS.filter((p) => m.times[m.vencedor].includes(p))
    if (ps.length !== 2) continue
    duplas.set(ps.join(), { ps, n: (duplas.get(ps.join())?.n ?? 0) + 1 })
  }
  const icone = (nome: string) => Object.values(JOGOS).find((j) => j.nome === nome)?.icone ?? Trophy
  return (
    <>
      {jogados.length > 1 && <Escolhedor titulo="Qual jogo?" valor={[jogo === 'todos' ? 'Todos os jogos' : jogo]} opcoes={['Todos os jogos', ...jogados].map((nome) => ({ nome, icone: icone(nome) }))} mudar={(v) => setJogo(v[0] === 'Todos os jogos' ? 'todos' : v[0])} />}
      <Secao titulo="Vitórias de cada um">
        <Barras linhas={vitorias.map(({ p, n }) => ({ id: p, quadro: <Avatar p={p} className="size-12 text-base" />, nome: d.perfis[p].nome, valor: <Numero valor={n} />, parte: n / max }))} />
      </Secao>
      {duplas.size > 0 && (
        <Secao titulo="Vitórias por dupla">
          <Barras linhas={[...duplas.values()].sort((a, b) => b.n - a.n).map(({ ps, n }) => ({ id: ps.join(), quadro: <Quadro><span className="flex">{ps.map((p) => <Avatar key={p} p={p} className="size-5 rounded-sm bg-card ring-1 ring-border" />)}</span></Quadro>, nome: nomes(ps), valor: <Numero valor={n} />, parte: n / max }))} />
        </Secao>
      )}
      <Secao titulo="Partidas">
        {partidas.length === 0 && <Vazio>Nenhuma partida ainda.</Vazio>}
        {[...partidas].reverse().map((m) => {
          const Icone = icone(m.jogo)
          return (
            <Linha key={m.id} oQue="esta partida" apagar={() => fazer('Partida apagada', (x) => { x.partidas = x.partidas.filter((y) => y.id !== m.id) })}>
              <Item quadro={<Quadro className="text-muted-foreground"><Icone /></Quadro>} titulo={nomes(m.times[m.vencedor])} detalhe={`${nomeDoDia(m.data)} · ${m.jogo}${m.placar ? ` · ${m.placar[m.vencedor]} a ${m.placar[m.vencedor ? 0 : 1]}` : ''}`} />
            </Linha>
          )
        })}
      </Secao>
    </>
  )
}
