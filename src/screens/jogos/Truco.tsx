import { useState } from 'react'
import { Hand, Megaphone, RotateCcw } from 'lucide-react'
import { ForcaDasCartas } from '@/components/Cartas'
import { Comecar } from '@/components/Comecar'
import { Grito, type Pedido } from '@/components/Grito'
import { Barra, Placar } from '@/components/jogo'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { festejar } from '@/lib/festa'
import { useDados, fazer, mudar, type Pessoa } from '@/lib/store'
import { hoje, uid } from '@/lib/utils'

const PEDIDOS: Record<number, [number, string] | undefined> = { 1: [3, 'Truco!'], 3: [6, 'Seis!'], 6: [9, 'Nove!'], 9: [12, 'Doze!'] }

export default function Truco() {
  const d = useDados()
  const [vira, setVira] = useState<string>()
  const [sinais, setSinais] = useState(false)
  const [grito, setGrito] = useState<Pedido | null>(null)
  const mesa = d.mesa
  const nomes = (ps: Pessoa[]) => ps.map((p) => d.perfis[p].nome).join(' e ')

  if (!mesa) return (
    <div className="cascata flex flex-col gap-6">
      <Comecar duplas extra={<Button variant="secondary" onClick={() => setSinais(true)}><Hand />Sinais</Button>} comecar={(_, times) => mudar((x) => { x.mesa = { times: times!, pontos: [0, 0], lances: [] } })} />
      {/* a colinha também serve sem placar */}
      <ForcaDasCartas vira={vira} mudar={setVira} sinais={sinais} fecharSinais={() => setSinais(false)} />
    </div>
  )

  const vale = mesa.vale ?? 1
  const pedido = PEDIDOS[vale]
  const guardar = (m: NonNullable<typeof mesa>) => { m.lances.push({ pontos: m.pontos, vale: m.vale, vira: m.vira }) }
  // quem leva a mão soma o que ela vale; a próxima volta a valer 1, sem vira
  const ganhou = (t: 0 | 1) => {
    const pontos: [number, number] = [mesa.pontos[0], mesa.pontos[1]]
    pontos[t] = Math.min(12, pontos[t] + vale)
    if (pontos[t] < 12) return mudar((x) => { guardar(x.mesa!); x.mesa!.pontos = pontos; x.mesa!.vale = 1; delete x.mesa!.vira })
    // a partida fecha e a mesa some: aqui o desfazer vai no aviso
    festejar(() => fazer(`${nomes(mesa.times[t])} venceram`, (x) => {
      const id = uid()
      x.partidas.push({ id, jogo: 'Truco', times: mesa.times, vencedor: t, placar: pontos, data: hoje() })
      x.vitoria = id
      x.mesa = null
    }), 'top')
  }
  const pedir = () => {
    setGrito({ valor: pedido![0], texto: pedido![1] })
    mudar((x) => { guardar(x.mesa!); x.mesa!.vale = pedido![0] })
  }
  // volta um toque de cada vez, até o começo da partida
  const desfazer = () => mudar((x) => {
    const a = x.mesa!.lances.pop()!
    // partidas salvas antes guardavam só os pontos
    Object.assign(x.mesa!, Array.isArray(a) ? { pontos: a, vale: 1 } : a)
  })

  return (
    <div className="cascata flex shrink-0 grow flex-col justify-between gap-3">
      <Placar colunas={([0, 1] as const).map((t) => ({ id: String(t), quem: mesa.times[t], nome: nomes(mesa.times[t]), valor: mesa.pontos[t], botao: `+${vale}`, marcar: () => ganhou(t) }))} />
      <div className="flex flex-col gap-2">
        <ForcaDasCartas vira={mesa.vira} mudar={(v) => mudar((x) => { x.mesa!.vira = v })} sinais={sinais} fecharSinais={() => setSinais(false)} />
      </div>
      <div className="flex flex-col gap-2">
        <Button variant="secondary" onClick={() => setSinais(true)}><Hand />Sinais</Button>
        <Button size="sm" variant="ghost" className="self-center text-destructive" onClick={() => confirmar('Encerrar partida?', 'O placar atual se perde.', 'Encerrar', () => fazer('Partida encerrada', (x) => { x.mesa = null }))}>Encerrar partida</Button>
      </div>
      <Barra>
        <div className="flex gap-2">
          <Button className="h-16 flex-1 text-xl font-bold [&_svg]:size-6" disabled={!pedido} onClick={pedir}><Megaphone />{pedido ? pedido[1] : 'Vale doze'}</Button>
          <Button variant="secondary" className="h-16 w-24 flex-col gap-1 px-0 text-xs" disabled={!mesa.lances.length} onClick={desfazer}><RotateCcw />Desfazer</Button>
        </div>
      </Barra>
      {grito && <Grito pedido={grito} fim={() => setGrito(null)} />}
    </div>
  )
}
