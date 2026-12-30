import { useState, type FormEvent } from 'react'
import { Flame, Minus, Pencil, Plus, ShoppingCart, SkipForward } from 'lucide-react'
import type { Tela } from '@/App'
import { Atalho, Avatar, Campo, Contador, Flutuante, Folha, Item, Linha, Numero, Quadro, Secao } from '@/components/comum'
import { Escolhedor } from '@/components/Escolhedor'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDados, fazer, porNaLista, PESSOAS, type Item as ItemEstoque } from '@/lib/store'
import { cn, hoje, uid } from '@/lib/utils'

/** Um rolê costuma ter 2 rosh: 4 carvões e 2 papéis alumínio. */
const POR_ROLE: Record<string, number> = { carvao: 4, papel: 2 }
const daPara = (i: ItemEstoque) => {
  if (!POR_ROLE[i.id]) return i.qtd <= i.avisa ? 'Acabando' : 'Tem de sobra'
  const n = Math.floor(i.qtd / POR_ROLE[i.id])
  return n === 0 ? 'Não dá para um rolê' : n === 1 ? 'Dá para 1 rolê' : `Dá para ${n} rolês`
}
const COSTUMA = ['Carvão', 'Essência', 'Papel alumínio', 'Piteira', 'Mangueira', 'Rosh', 'Pegador']

export default function Roch({ ir }: { ir: (t: Tela) => void }) {
  const d = useDados()
  const [folha, setFolha] = useState<'uso' | 'item' | null>(null)
  const [editando, setEditando] = useState<ItemEstoque>()
  const fechar = () => setFolha(null)
  const daVez = PESSOAS[d.vez % PESSOAS.length]

  return (
    <>
      {/* quem prepara é o destaque da tela */}
      <div className="flex shrink-0 flex-col gap-2 rounded-xl bg-primary p-2 text-white">
        <div key={daVez} className="estoura flex items-center gap-3">
          <Avatar p={daVez} className="size-20 rounded-md bg-white text-3xl text-primary ring-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium">Quem prepara o próximo</p>
            <p className="truncate text-3xl font-bold">{d.perfis[daVez].nome}</p>
          </div>
        </div>
        <Button variant="secondary" className="bg-white/20 text-white hover:bg-white/30" onClick={() => fazer('Passou a vez', (x) => { x.vez = (x.vez + 1) % PESSOAS.length })}><SkipForward />Passar a vez</Button>
      </div>

      <Secao titulo="Estoque" acao={<Button variant="ghost" size="sm" onClick={() => { setEditando(undefined); setFolha('item') }}><Plus />Adicionar</Button>}>
        {d.estoque.map((i) => {
          const baixo = i.qtd <= i.avisa
          return (
            <Linha key={i.id}>
              <Item abrir={() => { setEditando(i); setFolha('item') }}
                quadro={<Quadro className={cn('text-xl font-bold tabular-nums', baixo && 'bg-destructive text-white')}><Numero valor={i.qtd} /></Quadro>}
                titulo={i.nome} detalhe={daPara(i)} />
            </Linha>
          )
        })}
      </Secao>

      <Atalho icone={<ShoppingCart />} titulo="Lista de compras" detalhe={`${d.lista.filter((i) => i.estoqueId).length} do Roch`} abrir={() => ir('lista')} />

      <Flutuante onClick={() => setFolha('uso')}><Minus className="size-5" />Registrar uso</Flutuante>
      <Folha aberta={folha === 'uso'} fechar={fechar} titulo="Uso do rolê"><Usar fechar={fechar} /></Folha>
      <Folha aberta={folha === 'item'} fechar={fechar} titulo={editando ? editando.nome : 'Adicionar ao estoque'}><FormItem item={editando} fechar={fechar} /></Folha>
    </>
  )
}

function Usar({ fechar }: { fechar: () => void }) {
  const d = useDados()
  // já vem com o gasto de sempre; é só ajustar
  const [itens, setItens] = useState<Record<string, number>>(() => Object.fromEntries(d.estoque.map((i) => [i.id, Math.min(i.qtd, POR_ROLE[i.id] ?? 0)])))
  const salvar = () => {
    fazer('Uso registrado', (x) => {
      for (const i of x.estoque) {
        const antes = i.qtd
        i.qtd = Math.max(0, i.qtd - (itens[i.id] ?? 0))
        // acabando: avisa e já entra na lista de compras
        if (antes > i.avisa && i.qtd <= i.avisa) {
          porNaLista(x, i)
        }
      }
      x.usos.push({ id: uid(), data: hoje(), itens })
      x.vez = (x.vez + 1) % PESSOAS.length
    })
    fechar()
  }
  return (
    <>
      <div className="card flex flex-col gap-2">
        {d.estoque.map((i) => (
          <div key={i.id} className="flex items-center justify-between pl-2">
            <div><p className="font-medium">{i.nome}</p><p className="text-xs text-muted-foreground">Tem {i.qtd}</p></div>
            <Contador valor={itens[i.id] ?? 0} max={i.qtd} mudar={(n) => setItens({ ...itens, [i.id]: n })} />
          </div>
        ))}
      </div>
      <Button disabled={!Object.values(itens).some(Boolean)} onClick={salvar}>Dar baixa</Button>
    </>
  )
}

function FormItem({ item, fechar }: { item?: ItemEstoque; fechar: () => void }) {
  const d = useDados()
  const [escolhido, setEscolhido] = useState('')
  const jaTem = item ?? d.estoque.find((i) => i.nome === escolhido)
  const [qtd, setQtd] = useState(item?.qtd ?? 1)
  const [avisaNovo, setAvisa] = useState<number>()
  const avisa = avisaNovo ?? jaTem?.avisa ?? 1
  const nomes = [...new Set([...d.estoque.map((i) => i.nome), ...COSTUMA])]
  const salvar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const escrito = String(new FormData(e.currentTarget).get('nome') ?? '').trim()
    const nome = item || escolhido === 'Outro' ? escrito : escolhido
    if (!nome) return
    fazer(item ? 'Item atualizado' : 'Estoque atualizado', (x) => {
      const alvo = x.estoque.find((i) => i.id === item?.id || (!item && i.nome.toLowerCase() === nome.toLowerCase()))
      // editar troca a quantidade; adicionar soma ao que já tem
      if (alvo) Object.assign(alvo, { nome, avisa, qtd: item ? qtd : alvo.qtd + qtd })
      else x.estoque.push({ id: uid(), nome, qtd, avisa })
    })
    fechar()
  }
  return (
    <form onSubmit={salvar} className="flex flex-col gap-4">
      {!item && (
        <Campo rotulo="Item">
          <Escolhedor titulo="Qual item?" valor={escolhido ? [escolhido] : []} mudar={(v) => setEscolhido(v[0])} opcoes={[...nomes.map((nome) => ({ nome, icone: Flame })), { nome: 'Outro', icone: Pencil }]} />
        </Campo>
      )}
      {(item || escolhido === 'Outro') && <Campo rotulo="Nome"><Input name="nome" required defaultValue={item?.nome} placeholder="Escreva aqui" /></Campo>}
      <div className="card flex flex-col gap-2">
        <div className="flex items-center justify-between pl-2"><p className="font-medium">{item ? 'Quantos tem' : 'Quantos entraram'}</p><Contador valor={qtd} mudar={setQtd} /></div>
        <div className="flex items-center justify-between pl-2"><p className="font-medium">Avisar com</p><Contador valor={avisa} mudar={setAvisa} /></div>
      </div>
      <Button disabled={!item && !escolhido}>Salvar</Button>
      {item && <Button type="button" variant="secondary" onClick={() => { fazer('Foi para a lista', (x) => porNaLista(x, item)); fechar() }}><ShoppingCart />Pôr na lista de compras</Button>}
      {item && <Button type="button" variant="ghost" className="text-destructive" onClick={() => confirmar('Remover?', `Tem certeza que quer remover ${item.nome}?`, 'Remover', () => { fechar(); fazer('Item removido', (x) => { x.estoque = x.estoque.filter((i) => i.id !== item.id); x.lista = x.lista.filter((l) => l.estoqueId !== item.id) }) })}>Remover item</Button>}
    </form>
  )
}
