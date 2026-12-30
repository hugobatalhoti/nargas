import { useEffect, useState, type ReactNode } from 'react'
import { Check, Eye, EyeOff, Pause, Play, RotateCcw, Shuffle, X } from 'lucide-react'
import { Comecar } from '@/components/Comecar'
import { Barra, Mesa, Placar, Regras } from '@/components/jogo'
import { Avatar } from '@/components/comum'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { aoAcaso, semRepetir, EU_NUNCA, MIMICAS, PALAVRAS } from '@/lib/palavras'
import { useRodadas } from '@/lib/rodadas'
import { useDados, PESSOAS, type Jogando, type Pessoa } from '@/lib/store'

type Partida = ReturnType<typeof useRodadas>

/** O que toda partida por rodadas tem: rodada atual, desfazer, regras e encerrar. */
function Corpo({ jogo, partida, children }: { jogo: string; partida: Partida; children: ReactNode }) {
  const m = partida.m!
  return (
    <div className="cascata flex flex-col gap-3">
      <p className="text-center text-muted-foreground">{m.empate ? 'Desempate · ' : ''}Rodada <span key={m.feitas} className="estoura inline-block font-semibold text-foreground">{m.feitas + 1}</span> de {m.total}</p>
      {children}
      <Regras jogo={jogo} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" disabled={!m.antes.length} onClick={partida.desfazer}><RotateCcw />Desfazer</Button>
        <Button variant="ghost" className="text-destructive" onClick={() => confirmar('Encerrar partida?', 'Ninguém ganha ponto no ranking.', 'Encerrar', partida.encerrar)}>Encerrar</Button>
      </div>
    </div>
  )
}

const Inicio = ({ jogo, children }: { jogo: string; children: ReactNode }) => <div className="cascata flex flex-col gap-6">{children}<Regras jogo={jogo} aberto /></div>

/** Uma coluna para cada pessoa, com os pontos desta partida. */
function usePessoas(m: Jogando | undefined, botao?: string, marcar?: (p: Pessoa) => void, vez?: Pessoa | null) {
  const d = useDados()
  return PESSOAS.map((p) => ({ id: p, quem: [p], nome: d.perfis[p].nome, valor: m?.pontos[p] ?? 0, vez: p === vez, botao, marcar: marcar && (() => marcar(p)) }))
}

/** Uno é jogado com o baralho de verdade: o app conta quem ganhou cada rodada. */
export function Uno() {
  const partida = useRodadas('uno')
  const colunas = usePessoas(partida.m, '+1', (p) => partida.jogar([p], true))
  if (!partida.m) return <Inicio jogo="uno"><Comecar rodadas={[3, 5, 10]} comecar={partida.comecar} /></Inicio>
  return (
    <Corpo jogo="uno" partida={partida}>
      <Placar colunas={colunas} />
      <p className="text-center text-muted-foreground">Toque no +1 de quem ganhou a rodada</p>
    </Corpo>
  )
}

const LETRAS = 'ABCDEFGHIJLMNOPRSTUV'.split('')
export function Stop() {
  const partida = useRodadas('stop')
  const [letra, setLetra] = useState('')
  const [inicio, setInicio] = useState(0)
  const [segundos, setSegundos] = useState(0)
  useEffect(() => {
    if (!inicio) return
    const t = setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 200)
    return () => clearInterval(t)
  }, [inicio])
  const parou = !!letra && !inicio
  const colunas = usePessoas(partida.m, '+1', parou ? (p) => { setLetra(''); partida.jogar([p], true) } : undefined)
  if (!partida.m) return <Inicio jogo="stop"><Comecar rodadas={[3, 5, 10]} comecar={partida.comecar} /></Inicio>
  return (
    <Corpo jogo="stop" partida={partida}>
      <Placar colunas={colunas} />
      <Mesa>
        <span key={letra} className="estoura text-[96px] leading-[96px] font-bold">{letra || '?'}</span>
        <span className="tabular-nums">{parou ? 'Marque o +1 de quem ganhou' : letra ? `${segundos} s` : 'Sorteiem a letra'}</span>
        <span className="text-xs">Nome · Animal · Cor · Lugar · Comida · Objeto</span>
      </Mesa>
      <Barra>
        {inicio
          ? <Button onClick={() => setInicio(0)}><Pause />Stop!</Button>
          : <Button variant={parou ? 'secondary' : 'default'} onClick={() => { setLetra(semRepetir(LETRAS)); setSegundos(0); setInicio(Date.now()) }}><Shuffle />Sortear letra</Button>}
      </Barra>
    </Corpo>
  )
}

type Rodada = { tema: string; palavra: string; impostor: Pessoa; vez: number; aberta: boolean }
export function Impostor() {
  const d = useDados()
  const partida = useRodadas('impostor')
  const [r, setR] = useState<Rodada | null>(null)
  const [revelado, setRevelado] = useState(false)
  const nome = (p: Pessoa) => d.perfis[p].nome
  const p = r && r.vez < PESSOAS.length ? PESSOAS[r.vez] : null
  const colunas = usePessoas(partida.m, undefined, undefined, p)
  if (!partida.m) return <Inicio jogo="impostor"><Comecar rodadas={[3, 5, 10]} comecar={(n) => { setR(null); partida.comecar(n) }} /></Inicio>
  // cada rodada é um sorteio novo, sem ordem: pode até repetir a pessoa
  const sortear = () => {
    const tema = aoAcaso(Object.keys(PALAVRAS))
    setRevelado(false)
    setR({ tema, palavra: semRepetir(PALAVRAS[tema]), impostor: aoAcaso(PESSOAS), vez: 0, aberta: false })
  }
  const fim = (pegaram: boolean) => { partida.jogar(pegaram ? PESSOAS.filter((x) => x !== r!.impostor) : [r!.impostor], true); setR(null) }
  return (
    <Corpo jogo="impostor" partida={partida}>
      <Placar colunas={colunas} />
      <Mesa>
        <div key={`${r?.vez}-${r?.aberta}-${revelado}`} className="estoura flex flex-col items-center gap-2">
          {!r ? <><span className="text-3xl font-bold">Impostor</span><span>Um celular para os quatro</span></>
            : p && !r.aberta ? <><Avatar p={p} className="size-20 text-3xl ring-0" /><span className="text-2xl font-bold">Passe para {nome(p)}</span><span>Ninguém mais pode olhar</span></>
            : p ? <><span className="text-xs">Tema: {r.tema}</span><span className={p === r.impostor ? 'text-3xl font-bold text-[#d42a2a]' : 'text-3xl font-bold'}>{p === r.impostor ? 'Você é o impostor' : r.palavra}</span></>
            : revelado ? <><Avatar p={r.impostor} className="size-20 text-3xl ring-0" /><span className="text-2xl font-bold">{nome(r.impostor)} era o impostor</span><span>A palavra era {r.palavra}</span></>
            : <><span className="text-xs">Tema: {r.tema}</span><span className="text-2xl font-bold">Cada um dá uma dica</span><span>Depois votem em quem é o impostor</span></>}
        </div>
      </Mesa>
      <Barra>
        {!r ? <Button onClick={sortear}><Shuffle />Começar rodada</Button>
          : p ? <Button onClick={() => setR(r.aberta ? { ...r, aberta: false, vez: r.vez + 1 } : { ...r, aberta: true })}>{r.aberta ? <><EyeOff />Esconder e passar</> : <><Eye />Ver minha carta</>}</Button>
          : !revelado ? <Button onClick={() => setRevelado(true)}><Eye />Revelar o impostor</Button>
          : <div className="grid grid-cols-2 gap-2"><Button onClick={() => fim(true)}>Pegamos</Button><Button variant="secondary" onClick={() => fim(false)}>Escapou</Button></div>}
      </Barra>
    </Corpo>
  )
}

export function Mimica() {
  const d = useDados()
  const partida = useRodadas('mimica')
  const m = partida.m
  const [palavra, setPalavra] = useState('')
  const [escondida, setEscondida] = useState(false)
  const [resta, setResta] = useState(60_000)
  const [ate, setAte] = useState(0)
  // a rodada fecha quando as duas duplas jogaram
  const [segunda, setSegunda] = useState(false)
  useEffect(() => {
    if (!ate) return
    const t = setInterval(() => { const r = Math.max(0, ate - Date.now()); setResta(r); if (!r) setAte(0) }, 200)
    return () => clearInterval(t)
  }, [ate])
  const nomes = (ps: Pessoa[]) => ps.map((p) => d.perfis[p].nome).join(' e ')
  const limpar = () => { setPalavra(''); setEscondida(false); setAte(0); setResta(60_000) }

  if (!m?.times) return <Inicio jogo="mimica"><Comecar duplas rodadas={[3, 5, 10]} comecar={(n, times) => { limpar(); setSegunda(false); partida.comecar(n, times) }} /></Inicio>

  const t = segunda ? 1 : 0, quem = m.times[t][m.feitas % 2]
  const resultado = (acertou: boolean) => { partida.jogar([String(acertou ? t : 1 - t)], segunda); setSegunda(!segunda); limpar() }
  const rodando = !!ate, segundos = Math.ceil(resta / 1000), parado = resta === 60_000

  return (
    <Corpo jogo="mimica" partida={partida}>
      <Placar colunas={[0, 1].map((i) => ({ id: String(i), quem: m.times![i], nome: nomes(m.times![i]), valor: m.pontos[i] ?? 0, vez: i === t }))} />
      <Mesa>
        <span>{d.perfis[quem].nome} faz a mímica</span>
        <span key={`${palavra}-${escondida}`} className="estoura text-3xl font-bold">{!palavra ? 'Só quem faz olha' : escondida ? '• • •' : palavra}</span>
        <span className={segundos <= 10 ? 'text-[48px] leading-[56px] font-bold text-[#d42a2a] tabular-nums' : 'text-[48px] leading-[56px] font-bold tabular-nums'}>{segundos}</span>
        {resta === 0 && <span className="estoura font-semibold">Tempo esgotado</span>}
        <div className="h-1 w-full overflow-hidden rounded-full bg-black/10"><div className="h-full bg-primary transition-[width] duration-200 ease-linear" style={{ width: `${(resta / 60_000) * 100}%` }} /></div>
      </Mesa>
      <Barra>
        {!palavra ? <Button onClick={() => setPalavra(semRepetir(MIMICAS))}><Eye />Ver a palavra</Button>
          : rodando ? <Button variant="secondary" onClick={() => setAte(0)}><Pause />Parar o tempo</Button>
          : resta > 0 ? <Button onClick={() => { setEscondida(true); setAte(Date.now() + resta) }}><Play />{parado ? 'Começar 1 minuto' : 'Continuar'}</Button>
          : <Button variant="secondary" onClick={limpar}><RotateCcw />Outra palavra</Button>}
        {!parado && (
          <div className="surge grid grid-cols-2 gap-2">
            <Button onClick={() => resultado(true)}><Check />Acertou</Button>
            <Button variant="secondary" onClick={() => resultado(false)}><X />Errou</Button>
          </div>
        )}
      </Barra>
    </Corpo>
  )
}

export function EuNunca() {
  const partida = useRodadas('eununca')
  const [frase, setFrase] = useState(() => semRepetir(EU_NUNCA))
  const colunas = usePessoas(partida.m, '+1', (p) => partida.jogar([p], false))
  if (!partida.m) return <Inicio jogo="eununca"><Comecar rodadas={[10, 20, 30]} comecar={partida.comecar} /></Inicio>
  return (
    <Corpo jogo="eununca" partida={partida}>
      <Placar colunas={colunas} />
      <Mesa>
        <span>Eu nunca</span>
        <span key={frase} className="estoura text-2xl font-bold">{frase}</span>
      </Mesa>
      <p className="text-center text-muted-foreground">Toque no +1 de quem bebeu</p>
      <Barra><Button onClick={() => { setFrase(semRepetir(EU_NUNCA)); partida.jogar([], true) }}><Shuffle />Próxima frase</Button></Barra>
    </Corpo>
  )
}
