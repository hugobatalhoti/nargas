import type { Tela } from '@/App'
import { Vitoria } from '@/components/Vitoria'
import { JOGOS } from '@/lib/jogos'
import { useDados, mudar } from '@/lib/store'
import Truco from '@/screens/jogos/Truco'
import { EuNunca, Impostor, Mimica, Stop, Uno } from '@/screens/jogos/Outros'

const MESAS = { truco: Truco, uno: Uno, stop: Stop, impostor: Impostor, mimica: Mimica, eununca: EuNunca }

export default function Jogo({ ir, secao }: { ir: (t: Tela) => void; secao: string }) {
  const d = useDados()
  const id = secao in MESAS ? (secao as keyof typeof MESAS) : 'truco'
  const Mesa = MESAS[id]
  // terminou uma partida deste jogo: comemora antes de começar outra
  const ultima = d.partidas.find((p) => p.id === d.vitoria && p.jogo === JOGOS[id].nome)
  const outra = () => mudar((x) => { delete x.vitoria })
  if (ultima) return <Vitoria partida={ultima} novaPartida={outra} ranking={() => { outra(); sessionStorage.setItem('abaJogos', 'ranking'); ir('jogos') }} />
  return <Mesa />
}
