import { festejar } from '@/lib/festa'
import { JOGOS } from '@/lib/jogos'
import { useDados, mudar, PESSOAS, type Dados, type Jogando, type Pessoa } from '@/lib/store'
import { hoje, uid } from '@/lib/utils'

/**
 * Partida por rodadas. Quem terminar na frente ganha 1 ponto no ranking; empate pede mais uma rodada.
 * Os pontos são por pessoa, ou por dupla ("0" e "1") quando há times.
 */
export function useRodadas(jogo: string) {
  const d = useDados()
  const m = d.jogando?.[jogo]

  const gravar = (x: Dados, n: Jogando) => { (x.jogando ??= {})[jogo] = n }
  const comecar = (total: number, times?: Pessoa[][]) => mudar((x) => gravar(x, { total, feitas: 0, pontos: {}, times, antes: [] }))

  /** Marca pontos e/ou fecha a rodada. */
  const jogar = (ids: string[], fecha: boolean) => {
    const n = structuredClone(m!)
    n.antes.push({ feitas: m!.feitas, pontos: { ...m!.pontos } })
    for (const id of ids) n.pontos[id] = (n.pontos[id] ?? 0) + 1
    if (fecha) n.feitas++
    if (n.feitas < n.total) return mudar((x) => gravar(x, n))

    const lados = n.times ? ['0', '1'] : PESSOAS
    const maior = Math.max(...lados.map((l) => n.pontos[l] ?? 0))
    const frente = lados.filter((l) => (n.pontos[l] ?? 0) === maior)
    if (frente.length > 1) return mudar((x) => gravar(x, { ...n, total: n.total + 1, empate: true }))

    const ganhou = n.times ? n.times[Number(frente[0])] : [frente[0] as Pessoa]
    festejar(() => mudar((x) => {
      const id = uid()
      const placar: [number, number] | undefined = n.times ? [maior, n.pontos[frente[0] === '0' ? '1' : '0'] ?? 0] : undefined
      x.partidas.push({ id, jogo: JOGOS[jogo].nome, times: [ganhou, PESSOAS.filter((p) => !ganhou.includes(p))], vencedor: 0, placar, data: hoje() })
      x.vitoria = id
      delete x.jogando![jogo]
    }), 'top')
  }
  const desfazer = () => mudar((x) => { const a = x.jogando![jogo]; Object.assign(a, a.antes.pop()) })
  const encerrar = () => mudar((x) => { delete x.jogando![jogo] })
  return { m, comecar, jogar, desfazer, encerrar }
}
