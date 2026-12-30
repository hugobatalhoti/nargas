import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Play, Shuffle } from 'lucide-react'
import { Avatar, Escolha, Secao } from '@/components/comum'
import { Barra } from '@/components/jogo'
import { Button } from '@/components/ui/button'
import { DUPLAS, type Dupla } from '@/lib/duplas'
import { useDados, type Pessoa } from '@/lib/store'

/** A tela de começo de todo jogo: cada escolha no seu bloco, com folga, e o botão no polegar. */
export function Comecar({ duplas, rodadas, comecar, extra }: { duplas?: boolean; rodadas?: number[]; comecar: (rodadas: number, times?: Pessoa[][]) => void; extra?: ReactNode }) {
  const d = useDados()
  const [dupla, setDupla] = useState<Dupla>('casais')
  const [total, setTotal] = useState(String(rodadas?.[1] ?? 0))
  const nomes = (ps: Pessoa[]) => ps.map((p) => d.perfis[p].nome).join(' e ')
  const [sorteando, setSorteando] = useState(false)
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(relogio.current), [])
  // começa rápido e vai parando: o suspense está nas últimas trocas
  const sortear = () => {
    const todas = Object.keys(DUPLAS) as Dupla[]
    const final = Math.floor(Math.random() * todas.length)
    const esperas: number[] = []
    for (let e = 60; e < 640; e *= 1.15) esperas.push(e)
    let n = 0
    const passo = () => {
      n++
      setDupla(todas[(final + (esperas.length - n) * (todas.length - 1)) % todas.length])
      if (n < esperas.length) relogio.current = setTimeout(passo, esperas[n])
      else setSorteando(false)
    }
    setSorteando(true)
    passo()
  }
  const time = (ps: Pessoa[]) => (
    <div key={ps.join()} className="estoura flex min-w-0 flex-col items-center gap-2">
      <span className="flex -space-x-2">{ps.map((p) => <Avatar key={p} p={p} className="size-14 text-xl" />)}</span>
      <span className="max-w-full truncate text-xs text-muted-foreground">{nomes(ps)}</span>
    </div>
  )
  return (
    <>
      {duplas && (
        <Secao titulo="Duplas" acao={<Button size="sm" variant="ghost" aria-label="Sortear duplas" disabled={sorteando} onClick={sortear}><Shuffle />{sorteando ? 'Sorteando…' : 'Sortear'}</Button>}>
          <div className="card grid grid-cols-[1fr_auto_1fr] items-center gap-2 !px-4 !py-6">
            {time(DUPLAS[dupla].times[0])}<span className="pb-6 text-xl text-muted-foreground">×</span>{time(DUPLAS[dupla].times[1])}
          </div>
          <Escolha valor={dupla} mudar={(v: Dupla) => !sorteando && setDupla(v)} opcoes={(Object.keys(DUPLAS) as Dupla[]).map((k) => [k, DUPLAS[k].nome])} />
        </Secao>
      )}
      {rodadas && (
        <Secao titulo="Rodadas">
          <Escolha valor={total} mudar={setTotal} opcoes={rodadas.map((n): [string, string] => [String(n), String(n)])} />
        </Secao>
      )}
      <Barra>
        <div className="flex gap-2">
          {extra}
          <Button className="flex-1" disabled={sorteando} onClick={() => comecar(Number(total), duplas ? DUPLAS[dupla].times : undefined)}><Play />Começar partida</Button>
        </div>
      </Barra>
    </>
  )
}
