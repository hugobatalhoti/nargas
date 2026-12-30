import { useState, type FormEvent } from 'react'
import { type LucideIcon, ArrowLeftRight, Check, Copy, Flame, Pencil, Plus, QrCode, Receipt, Tag, CalendarClock, Trash2, CalendarDays, User, Users, Scale, UtensilsCrossed } from 'lucide-react'
import { CampoData, nomeDoDia } from '@/components/CampoData'
import { Escolhedor } from '@/components/Escolhedor'
import { toast } from 'sonner'
import { confirmar } from '@/components/sobreposto'
import { Avatar, Barras, Campo, Escolha, Flutuante, Folha, Item, Linha, Numero, Pessoas, Secao, Vazio, Divisao } from '@/components/comum'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { pixCopiaECola } from '@/lib/pix'
import { useDados, fazer, lancar, saldo, casalDe, nomeCasal, CASAIS, PESSOAS, type Casal, type Dados, type Pessoa } from '@/lib/store'
import { centavos, cn, hoje, reais, uid } from '@/lib/utils'

export async function copiar(texto: string, aviso: string) {
  try { await navigator.clipboard.writeText(texto); toast(aviso, { id: 'acao', action: undefined }) }
  catch { toast.error('Não deu para copiar', { id: 'acao' }) }
}

export const quemPagou = (d: Dados, ps: Pessoa[]) => `${ps.map((p) => d.perfis[p].nome).join(' e ')} ${ps.length > 1 ? 'pagaram' : 'pagou'}`

export default function Contas() {
  const d = useDados()
  const [aba, setAba] = useState<'acerto' | 'extrato'>('acerto')
  const [lancando, setLancando] = useState(false)
  const [pagando, setPagando] = useState(false)
  const [quitando, setQuitando] = useState(false)
  const [vendo, setVendo] = useState<string | null>(null)
  const s = saldo(d)
  const devedor: Casal = s > 0 ? 1 : 0
  const credor: Casal = s > 0 ? 0 : 1
  const valor = Math.abs(s)

  const pago = PESSOAS.map((p) => ({ p, v: d.gastos.reduce((t, g) => t + (g.pagou.includes(p) ? g.valor / g.pagou.length : 0), 0) })).sort((a, b) => b.v - a.v)
  const maior = Math.max(1, ...pago.map((x) => x.v))

  const extrato = [
    ...d.gastos.map((g) => ({ id: g.id, data: g.data, titulo: g.descricao, detalhe: `${quemPagou(d, g.pagou)}${(g.itens?.length ?? 0) > 1 ? ` · ${g.itens!.length} itens` : ''}`, valor: g.valor, quem: g.pagou, acerto: false })),
    ...d.acertos.map((a) => ({ id: a.id, data: a.data, titulo: 'Acerto', detalhe: `${nomeCasal(d, a.de)} pagaram`, valor: a.valor, quem: CASAIS[a.de], acerto: true })),
  ].reverse().sort((a, b) => b.data.localeCompare(a.data))

  return (
    <>
      <Escolha valor={aba} mudar={setAba} opcoes={[['acerto', <><ArrowLeftRight />Acerto</>], ['extrato', <><Receipt />Extrato</>]]} />

      {aba === 'acerto' ? (
        <div className="cascata flex flex-col gap-4">
          <div className="card flex flex-col gap-3">
            <div className="px-2 pt-2">
              <p className="text-xs text-muted-foreground">{s === 0 ? 'Contas em dia' : `${nomeCasal(d, devedor)} devem`}</p>
              <p className="text-3xl font-bold tabular-nums"><Numero valor={valor} formatar={reais} /></p>
              {s !== 0 && <p className="text-xs text-muted-foreground">para {nomeCasal(d, credor)}</p>}
            </div>
            {s !== 0 && (
              <>
                {d.abate !== undefined && (
                  <div className="surge rounded-md bg-muted p-3">
                    <p className="font-medium">Vão pagar no próximo rolê</p>
                    <p className="text-muted-foreground">Uma conta de {reais(valor * 2)} zera tudo.</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={() => setPagando(true)}><QrCode />Pagar com Pix</Button>
                  <Button variant="secondary" onClick={() => setQuitando(true)}><Check />Já pagamos</Button>
                </div>
                {d.abate === undefined
                  ? <Button variant="secondary" onClick={() => fazer('Combinado: abater no próximo rolê', (x) => { x.abate = devedor })}><CalendarClock />Pagar no próximo rolê</Button>
                  : <Button variant="ghost" onClick={() => fazer('Combinado desfeito', (x) => { delete x.abate })}>Desfazer o combinado</Button>}
              </>
            )}
          </div>
          <Secao titulo="Quem pagou quanto">
            <Barras linhas={pago.map(({ p, v }) => ({ id: p, quadro: <Avatar p={p} className="size-12 text-base" />, nome: d.perfis[p].nome, valor: <Numero valor={Math.round(v)} formatar={reais} />, parte: v / maior }))} />
          </Secao>
        </div>
      ) : (
        <div className="cascata flex flex-col gap-2">
          {extrato.length === 0 && <Vazio>Nada por aqui ainda.</Vazio>}
          {extrato.map((h) => (
            <Linha key={h.id} oQue={h.acerto ? 'este acerto' : `o gasto "${h.titulo}"`} apagar={() => fazer(h.acerto ? 'Acerto apagado' : 'Gasto apagado', (x) => { x.gastos = x.gastos.filter((y) => y.id !== h.id); x.acertos = x.acertos.filter((y) => y.id !== h.id) })}>
              <Item abrir={() => setVendo(h.id)} quadro={<Quem ps={h.quem} />} titulo={h.titulo} detalhe={`${nomeDoDia(h.data)} · ${h.detalhe}`} fim={<span className={cn(h.acerto && 'text-success')}>{reais(h.valor)}</span>} />
            </Linha>
          ))}
        </div>
      )}

      <Flutuante onClick={() => setLancando(true)}><Plus className="size-5" />Lançar gasto</Flutuante>
      <NovoGasto aberta={lancando} fechar={() => setLancando(false)} />
      <Folha aberta={quitando} fechar={() => setQuitando(false)} titulo="Quanto foi pago?"><Quitar de={devedor} total={valor} fechar={() => setQuitando(false)} /></Folha>
      <Folha aberta={!!vendo} fechar={() => setVendo(null)} titulo={extrato.find((h) => h.id === vendo)?.titulo ?? ''}>
        {vendo && <Detalhe id={vendo} fechar={() => setVendo(null)} />}
      </Folha>
      <PagarPix aberta={pagando} fechar={() => setPagando(false)} credor={credor} valor={valor} />
    </>
  )
}

/** Quem pagou: uma foto, ou as duas quando foi em dupla. */
function Quem({ ps }: { ps: Pessoa[] }) {
  if (ps.length === 1) return <Avatar p={ps[0]} className="size-12 text-base" />
  return <span className="flex size-12 shrink-0 items-center justify-center -space-x-2">{ps.slice(0, 2).map((p) => <Avatar key={p} p={p} className="size-7 rounded-sm" />)}</span>
}

function Quitar({ de, total, fechar }: { de: Casal; total: number; fechar: () => void }) {
  const [texto, setTexto] = useState((total / 100).toFixed(2).replace('.', ','))
  const v = centavos(texto)
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault(); fechar()
      fazer(v < total ? `Pago ${reais(v)}, faltam ${reais(total - v)}` : 'Contas em dia', (x) => { x.acertos.push({ id: uid(), de, valor: v, data: hoje() }) })
    }}>
      <Campo rotulo="Pode ser só uma parte"><Input inputMode="decimal" value={texto} onChange={(e) => setTexto(e.target.value)} className="text-2xl font-bold md:text-2xl" /></Campo>
      <Button disabled={v <= 0 || v > total}>Registrar</Button>
    </form>
  )
}

/** Tudo sobre um lançamento: quem pagou, quem dividiu e o que mudou na dívida. */
function Detalhe({ id, fechar }: { id: string; fechar: () => void }) {
  const d = useDados()
  const g = d.gastos.find((x) => x.id === id)
  const a = d.acertos.find((x) => x.id === id)
  if (!g && !a) return null
  // positivo: a favor do casal 0
  const efeito = g ? Math.round(g.divide.filter((p) => casalDe(p) === 1).length * (g.valor / g.divide.length) - g.pagou.filter((p) => casalDe(p) === 1).length * (g.valor / g.pagou.length)) : 0
  const gente = (ps: Pessoa[]) => (
    <span className="flex items-center justify-end gap-2">
      <span className="flex gap-1">{ps.map((p) => <Avatar key={p} p={p} className="size-6 rounded-sm ring-0" />)}</span>
      {ps.length === 1 ? d.perfis[ps[0]].nome : ps.length === PESSOAS.length ? 'Os 4' : ''}
    </span>
  )
  const linhas: [LucideIcon, string, React.ReactNode][] = g
    ? [[CalendarDays, 'Quando', nomeDoDia(g.data)], [Tag, 'Tipo', g.categoria], [User, 'Quem pagou', gente(g.pagou)], [Users, 'Dividido entre', gente(g.divide)], [Receipt, 'Cada um', reais(g.valor / g.divide.length)],
      [Scale, 'Na dívida', efeito === 0 ? 'Não muda' : `${reais(Math.abs(efeito))} para ${nomeCasal(d, efeito > 0 ? 0 : 1)}`]]
    : [[CalendarDays, 'Quando', nomeDoDia(a!.data)], [User, 'Quem pagou', gente(CASAIS[a!.de])], [Users, 'Para', gente(CASAIS[a!.de === 0 ? 1 : 0])]]
  return (
    <>
      <p className="px-1 text-3xl font-bold tabular-nums">{reais((g ?? a!).valor)}</p>
      <div className="card divide-texto flex shrink-0 flex-col text-xs" style={{ '--recuo': '36px' } as React.CSSProperties}>
        {linhas.map(([Icone, rotulo, v]) => (
          <div key={rotulo} className="relative flex h-12 items-center gap-3 px-2">
            <Icone className="size-4 shrink-0 text-muted-foreground" />
            <span className="shrink-0 text-muted-foreground">{rotulo}</span><span className="ml-auto min-w-0 truncate font-medium">{v}</span>
          </div>
        ))}
      </div>
      {!!g?.itens?.length && (
        <Campo rotulo="Itens">
          <div className="card flex flex-wrap gap-1">{g.itens.map((i) => <span key={i} className="rounded-md bg-muted px-3 py-1">{i}</span>)}</div>
        </Campo>
      )}
      <Button variant="ghost" className="text-destructive" onClick={() => confirmar('Apagar?', 'A dívida é recalculada.', 'Apagar', () => { fechar(); fazer(g ? 'Gasto apagado' : 'Acerto apagado', (x) => { x.gastos = x.gastos.filter((y) => y.id !== id); x.acertos = x.acertos.filter((y) => y.id !== id) }) })}><Trash2 />Apagar</Button>
    </>
  )
}

function PagarPix({ aberta, fechar, credor, valor }: { aberta: boolean; fechar: () => void; credor: Casal; valor: number }) {
  const d = useDados()
  const [quem, setQuem] = useState<Pessoa>()
  const p = quem && CASAIS[credor].includes(quem) ? quem : CASAIS[credor][0]
  const { pix, nome } = d.perfis[p]
  return (
    <Folha aberta={aberta} fechar={fechar} titulo={`Pagar ${reais(valor)}`}>
      <Campo rotulo="Para quem"><Escolha valor={p} mudar={setQuem} opcoes={CASAIS[credor].map((c) => [c, d.perfis[c].nome])} /></Campo>
      {pix ? (
        <>
          <p className="truncate text-muted-foreground">Chave: {pix}</p>
          <Button onClick={() => copiar(pixCopiaECola(pix, nome, valor), 'Pix copiado, com o valor')}><Copy />Copiar Pix com valor</Button>
          <Button variant="secondary" onClick={() => copiar(pix, 'Chave copiada')}>Copiar só a chave</Button>
        </>
      ) : <p className="text-muted-foreground">{nome} ainda não cadastrou a chave no perfil.</p>}
    </Folha>
  )
}

function NovoGasto({ aberta, fechar }: { aberta: boolean; fechar: () => void }) {
  const d = useDados()
  const [pagou, setPagou] = useState<Pessoa[]>([d.eu!])
  const [divide, setDivide] = useState<Pessoa[]>(PESSOAS)
  const [categoria, setCategoria] = useState('Comida')
  const [itens, setItens] = useState<string[]>([])
  const [data, setData] = useState(hoje())
  // o que a gente costuma comprar, conforme o tipo
  const sugestoes = categoria === 'Narguilé' ? d.estoque.map((i) => ({ nome: i.nome, icone: Flame }))
    : categoria === 'Comida' ? ['Janta', 'Lanche', 'Pizza', 'Bebidas', 'Mercado'].map((nome) => ({ nome, icone: UtensilsCrossed })) : []
  const escrever = !sugestoes.length || itens.includes('Outro')
  const [valor, setValor] = useState('')
  const total = centavos(valor)
  const salvar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    if (total <= 0 || !divide.length || !pagou.length) return void toast.error(total <= 0 ? 'Informe o valor' : !pagou.length ? 'Escolha quem pagou' : 'Escolha quem divide', { id: 'acao' })
    const presets = itens.filter((i) => i !== 'Outro'), escrito = f.descricao?.trim() ?? ''
    const todos = [...presets, escrito].filter(Boolean)
    if (!todos.length) return void toast.error('Diga o que foi', { id: 'acao' })
    // título curto e sempre no mesmo padrão; o resto fica dentro do detalhe
    const descricao = categoria === 'Outro' ? escrito.replace(/^./, (c) => c.toUpperCase()) : categoria === 'Comida' && presets.length === 1 && !escrito ? presets[0] : categoria
    lancar('Gasto lançado', (x) => { x.gastos.push({ id: uid(), descricao, itens: categoria === 'Outro' ? undefined : todos, valor: total, categoria, pagou, divide, data }) })
    setValor(''); setItens([]); fechar()
  }
  return (
    <Folha aberta={aberta} fechar={fechar} titulo="Lançar gasto">
      <form onSubmit={salvar} className="flex flex-col gap-3">
        <Campo rotulo="Valor"><Input inputMode="decimal" required placeholder="0,00" value={valor} onChange={(e) => setValor(e.target.value)} className="text-2xl font-bold md:text-2xl" /></Campo>
        <Campo rotulo="Tipo"><Escolha valor={categoria} mudar={(c) => { setCategoria(c); setItens([]) }} opcoes={[['Comida', <><UtensilsCrossed />Comida</>], ['Narguilé', <><Flame />Narguilé</>], ['Outro', <><Tag />Outro</>]]} /></Campo>
        <Campo rotulo="O que foi">
          {sugestoes.length > 0 && <Escolhedor varios titulo="O que foi?" valor={itens} opcoes={[...sugestoes, { nome: 'Outro', icone: Pencil }]} mudar={setItens} />}
          {escrever && <Input name="descricao" placeholder="Escreva aqui" className="surge" />}
        </Campo>
        <Campo rotulo="Quem pagou"><Pessoas valor={pagou} mudar={setPagou} /></Campo>
        <Divisao valor={divide} mudar={setDivide} />
        {total > 0 && divide.length > 0 && <p className="surge px-1 text-muted-foreground">{reais(total / divide.length)} por pessoa</p>}
        <Campo rotulo="Quando"><CampoData passado data={data} mudar={setData} /></Campo>
        <Button>Salvar gasto</Button>
      </form>
    </Folha>
  )
}
