import { useState, type ChangeEvent } from 'react'
import { Camera, Check, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Rolar } from '@/components/vivo'
import { Campo, Contador, Escolha, Moldura, Flutuante, Folha, Linha, Marcar, Numero, Pessoas, Vazio, Divisao } from '@/components/comum'
import { NovoItem } from '@/components/NovoItem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDados, fazer, lancar, mudar, PESSOAS, type ItemLista, type Pessoa } from '@/lib/store'
import { centavos, hoje, reais, uid } from '@/lib/utils'

const emTexto = (c: number) => (c ? (c / 100).toFixed(2).replace('.', ',') : '')

/** Uma lista só: mercado das receitas e coisas do Roch. */
export default function Lista() {
  const d = useDados()
  const [fechando, setFechando] = useState(false)
  const pegos = d.lista.filter((i) => i.pego)
  const soma = pegos.reduce((s, i) => s + i.preco, 0)
  const noItem = (id: string, fn: (i: ItemLista) => void) => mudar((x) => fn(x.lista.find((i) => i.id === id)!))

  return (
    <>
      <NovoItem adicionar={(nome) => mudar((x) => { x.lista.push({ id: uid(), nome, qtd: 1, preco: 0, pego: false }) })} />
      {d.lista.length === 0 ? <Vazio>Lista vazia.</Vazio> : (
        <div className="flex shrink-0 flex-col gap-2">
          <div className="flex items-center gap-3 px-1">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(pegos.length / d.lista.length) * 100}%` }} /></div>
            <span className="text-xs text-muted-foreground tabular-nums"><Rolar valor={pegos.length} className="h-4" /> de {d.lista.length}</span>
          </div>
          <div className="card divide-texto flex flex-col" style={{ '--recuo': '44px' } as React.CSSProperties}>
            {d.lista.map((i) => (
              <div key={i.id} className="relative">
                <Linha plana className="flex-wrap gap-0 rounded-md py-1" oQue={`${i.nome} da lista`} apagar={() => fazer('Item apagado', (x) => { x.lista = x.lista.filter((y) => y.id !== i.id) })}>
                  <Marcar riscar marcado={i.pego} nome={i.nome} detalhe={i.de} tocar={() => noItem(i.id, (y) => { y.pego = !y.pego })}>
                    {i.pego && <Input inputMode="decimal" aria-label={`Preço de ${i.nome}`} placeholder="R$" defaultValue={emTexto(i.preco)} caixa="surge w-24 shrink-0" className="text-right" onChange={(e) => noItem(i.id, (y) => { y.preco = centavos(e.target.value) })} />}
                  </Marcar>
                  {i.pego && i.estoqueId && (
                    <div className="surge flex w-full items-center justify-between pt-1 pl-11">
                      <span className="text-muted-foreground">Quantos</span>
                      <Contador min={1} valor={i.qtd} mudar={(n) => noItem(i.id, (y) => { y.qtd = n })} />
                    </div>
                  )}
                </Linha>
              </div>
            ))}
          </div>
          <p className="px-1 text-xs text-muted-foreground">Arraste um item para o lado para apagar.</p>
        </div>
      )}
      {pegos.length > 0 && <Flutuante onClick={() => setFechando(true)}><Check className="size-5" />Finalizar · {reais(soma)}</Flutuante>}
      <Folha aberta={fechando} fechar={() => setFechando(false)} titulo="Finalizar compra"><Finalizar fechar={() => setFechando(false)} /></Folha>
    </>
  )
}

function Finalizar({ fechar }: { fechar: () => void }) {
  const d = useDados()
  const pegos = d.lista.filter((i) => i.pego)
  const [outroTotal, setOutroTotal] = useState('')
  const [pagou, setPagou] = useState<Pessoa[]>([d.eu!])
  const [divide, setDivide] = useState<Pessoa[]>(PESSOAS)
  // cerveja de um, desodorante de outro: sai da divisão e vai só para quem é
  const [separar, setSeparar] = useState<'nao' | 'sim'>('nao')
  const [dono, setDono] = useState<Record<string, Pessoa>>({})
  const [fora, setFora] = useState<{ id: string; nome: string; valor: string; dono: Pessoa }[]>([])
  const extras = separar === 'sim' ? fora.filter((f) => f.nome.trim() && centavos(f.valor)) : []
  const total = centavos(outroTotal) || pegos.reduce((s, i) => s + i.preco, 0) + extras.reduce((s, f) => s + centavos(f.valor), 0)
  const proprios = separar === 'sim'
    ? [...pegos.filter((i) => dono[i.id]).map((i) => ({ nome: i.nome, valor: i.preco, dono: dono[i.id] })), ...extras.map((f) => ({ nome: f.nome.trim(), valor: centavos(f.valor), dono: f.dono }))]
    : []
  const comum = total - proprios.reduce((s, i) => s + i.valor, 0)
  const faltaPreco = proprios.some((i) => !i.valor)
  const nomesComuns = pegos.filter((i) => separar === 'nao' || !dono[i.id]).map((i) => i.nome)
  const opcoesDono: [string, string][] = [['', 'Todos'], ...PESSOAS.map((p): [string, string] => [p, d.perfis[p].nome])]
  const noFora = (id: string, parte: Partial<(typeof fora)[number]>) => setFora(fora.map((f) => (f.id === id ? { ...f, ...parte } : f)))

  const fotografar = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    try {
      const img = await createImageBitmap(arquivo)
      const k = Math.min(1, 800 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k; c.height = img.height * k
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      mudar((x) => { x.comprovante = c.toDataURL('image/jpeg', 0.7) })
    } catch { toast.error('Não consegui ler essa imagem', { id: 'acao' }) }
  }

  const finalizar = () => {
    fechar()
    lancar('Compra lançada nas contas', (x) => {
      const categoria = pegos.every((i) => i.estoqueId) ? 'Narguilé' : 'Comida'
      if (comum > 0) x.gastos.push({ id: uid(), descricao: categoria === 'Narguilé' ? 'Narguilé' : 'Mercado', itens: nomesComuns, valor: comum, categoria, pagou, divide, data: hoje() })
      for (const p of PESSOAS) {
        const dele = proprios.filter((i) => i.dono === p)
        if (dele.length) x.gastos.push({ id: uid(), descricao: `Só ${x.perfis[p].nome}`, itens: dele.map((i) => i.nome), valor: dele.reduce((s, i) => s + i.valor, 0), categoria: 'Outro', pagou, divide: [p], data: hoje() })
      }
      for (const i of pegos) { const e = x.estoque.find((y) => y.id === i.estoqueId); if (e) e.qtd += i.qtd }
      x.lista = x.lista.filter((i) => !i.pego)
      delete x.comprovante
    })
  }

  return (
    <>
      <div className="card flex items-baseline justify-between px-4 py-3">
        <span className="text-muted-foreground">{pegos.length} {pegos.length === 1 ? 'item' : 'itens'}</span>
        <span className="text-3xl font-bold tabular-nums"><Numero valor={total} formatar={reais} /></span>
      </div>
      <Campo rotulo="Total do comprovante (se for outro)"><Input inputMode="decimal" placeholder="0,00" value={outroTotal} onChange={(e) => setOutroTotal(e.target.value)} /></Campo>
      {d.comprovante && <img src={d.comprovante} alt="Comprovante" className="max-h-48 w-full rounded-md object-contain" />}
      <Button asChild variant="secondary"><label><Camera />{d.comprovante ? 'Trocar comprovante' : 'Foto do comprovante'}<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={fotografar} /></label></Button>
      <Campo rotulo="É tudo de todo mundo?"><Escolha valor={separar} mudar={setSeparar} opcoes={[['nao', 'Sim, tudo'], ['sim', 'Tem coisa de um só']]} /></Campo>
      {separar === 'sim' && (
        <div className="surge flex flex-col gap-2">
          {pegos.map((i) => (
            <div key={i.id} className="card flex flex-col gap-2">
              <div className="flex min-h-11 items-center justify-between gap-2 pl-2">
                <span className="min-w-0 truncate font-medium">{i.nome}</span>
                <Input inputMode="decimal" aria-label={`Valor de ${i.nome}`} placeholder="R$" defaultValue={emTexto(i.preco)} caixa="w-24 shrink-0" className="text-right" onChange={(e) => mudar((x) => { x.lista.find((y) => y.id === i.id)!.preco = centavos(e.target.value) })} />
              </div>
              <Moldura papel="botao" opcoes={opcoesDono} marcado={(v) => (dono[i.id] ?? '') === v} tocar={(v) => setDono({ ...dono, [i.id]: v as Pessoa })} />
            </div>
          ))}
          {fora.map((f) => (
            <div key={f.id} className="card surge flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Input aria-label="Nome do item" placeholder="Ex.: cerveja" value={f.nome} onChange={(e) => noFora(f.id, { nome: e.target.value })} />
                <Input inputMode="decimal" aria-label="Valor do item" placeholder="R$" caixa="w-24 shrink-0" className="text-right" value={f.valor} onChange={(e) => noFora(f.id, { valor: e.target.value })} />
                <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label="Tirar item" onClick={() => setFora(fora.filter((y) => y.id !== f.id))}><X /></Button>
              </div>
              <Moldura papel="botao" opcoes={opcoesDono.slice(1)} marcado={(v) => f.dono === v} tocar={(v) => noFora(f.id, { dono: v as Pessoa })} />
            </div>
          ))}
          <Button type="button" variant="ghost" onClick={() => setFora([...fora, { id: uid(), nome: '', valor: '', dono: d.eu! }])}><Plus />Item fora da lista</Button>
          {proprios.length > 0 && <p className="px-1 text-muted-foreground tabular-nums">Para dividir: {reais(Math.max(0, comum))}</p>}
        </div>
      )}
      <Campo rotulo="Quem pagou"><Pessoas valor={pagou} mudar={setPagou} /></Campo>
      <Divisao valor={divide} mudar={setDivide} />
      <Button disabled={!total || comum < 0 || faltaPreco || !pagou.length || !divide.length} onClick={finalizar}>Lançar nas contas</Button>
    </>
  )
}
