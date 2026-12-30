import { useState, type FormEvent } from 'react'
import { Bike, ChefHat, Dices, ExternalLink, Pencil, Plus, ShoppingCart, Star } from 'lucide-react'
import type { Tela } from '@/App'
import { Estrelas } from '@/components/vivo'
import { Atalho, Campo, Escolha, Flutuante, Folha, Item, Linha, Marcar, Quadro, Secao, Vazio } from '@/components/comum'
import { NovoItem } from '@/components/NovoItem'
import { confirmar, Modal } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useDados, fazer, mudar, type Favorito, type Ingrediente } from '@/lib/store'
import { cn, uid } from '@/lib/utils'

type Tipo = Favorito['tipo']
const apagar = (f: Favorito, depois?: () => void) =>
  confirmar('Apagar?', `Tem certeza que quer apagar ${f.nome}?`, 'Apagar', () => { depois?.(); fazer('Favorito apagado', (x) => { x.favoritos = x.favoritos.filter((y) => y.id !== f.id) }) })

export default function Comida({ ir }: { ir: (t: Tela) => void }) {
  const d = useDados()
  const [tipo, setTipo] = useState<Tipo>('pedir')
  const [editando, setEditando] = useState<Favorito | 'novo' | null>(null)
  const [vendo, setVendo] = useState<string | null>(null)
  const lista = d.favoritos.filter((f) => f.tipo === tipo).sort((a, b) => b.nota - a.nota)
  const [sorteado, setSorteado] = useState<{ nome: string; pronto: boolean } | null>(null)
  // os nomes passam depressa e param em um
  const sortear = () => {
    const escolhido = lista[Math.floor(Math.random() * lista.length)].nome
    let n = 0
    const passo = () => {
      const fim = ++n > 14
      setSorteado({ nome: fim ? escolhido : lista[n % lista.length].nome, pronto: fim })
      if (!fim) setTimeout(passo, 40 + n * 12)
    }
    passo()
  }
  const receita = d.favoritos.find((f) => f.id === vendo)
  const Icone = tipo === 'pedir' ? Bike : ChefHat

  const detalhe = (f: Favorito) => {
    if (f.tipo === 'pedir') return [f.campos.pedido, f.campos.preco].filter(Boolean).join(' · ')
    const faltam = (f.itens ?? []).filter((i) => !i.tenho).length
    return [f.campos.tempo, faltam ? `${faltam} para comprar` : 'Temos tudo'].filter(Boolean).join(' · ')
  }

  return (
    <>
      <Escolha valor={tipo} mudar={setTipo} opcoes={[['pedir', <><Bike />Pedir</>], ['fazer', <><ChefHat />Fazer em casa</>]]} />
      <Secao key={tipo} titulo={tipo === 'pedir' ? 'Lugares' : 'Receitas'} acao={tipo === 'pedir' && lista.length > 1 && <Button variant="ghost" size="sm" onClick={sortear}><Dices />Sortear</Button>}>
        {lista.length === 0 && <Vazio>Nada salvo ainda.</Vazio>}
        {lista.map((f) => (
          <Linha key={f.id} oQue={f.nome} apagar={() => fazer('Favorito apagado', (x) => { x.favoritos = x.favoritos.filter((y) => y.id !== f.id) })}>
            <Item abrir={() => (f.tipo === 'fazer' ? setVendo(f.id) : setEditando(f))} quadro={<Quadro className="text-primary"><Icone /></Quadro>} titulo={f.nome} detalhe={detalhe(f)}
              fim={<><Star className="size-4 fill-muted-foreground text-muted-foreground" />{f.nota}</>} />
          </Linha>
        ))}
      </Secao>

      {tipo === 'fazer' && <Atalho icone={<ShoppingCart className="size-5" />} titulo="Lista de compras" detalhe={`${d.lista.length} ${d.lista.length === 1 ? 'item' : 'itens'}`} abrir={() => ir('lista')} />}
      <Flutuante onClick={() => setEditando('novo')}><Plus className="size-5" />{tipo === 'pedir' ? 'Novo lugar' : 'Nova receita'}</Flutuante>
      <Modal aberto={!!sorteado} fechar={() => setSorteado(null)} titulo={sorteado?.pronto ? 'Hoje é' : 'Sorteando…'}>
        <p key={sorteado?.nome} className={cn('py-6 text-center text-2xl font-bold', sorteado?.pronto ? 'estoura text-primary' : 'surge')}>{sorteado?.nome}</p>
        <Button disabled={!sorteado?.pronto} onClick={() => setSorteado(null)}>Fechou</Button>
      </Modal>
      <Folha aberta={!!receita} fechar={() => setVendo(null)} titulo={receita?.nome ?? ''}>
        {receita && <Receita key={receita.id} r={receita} abrirLista={() => { setVendo(null); ir('lista') }} editar={() => { setVendo(null); setEditando(receita) }} />}
      </Folha>
      <Folha aberta={editando !== null} fechar={() => setEditando(null)} titulo={editando === 'novo' ? (tipo === 'pedir' ? 'Novo lugar' : 'Nova receita') : 'Editar'}>
        <Form tipo={tipo} item={editando === 'novo' || !editando ? undefined : editando} fechar={() => setEditando(null)} />
      </Folha>
    </>
  )
}

/** Ingredientes da receita; o que falta vai para a lista de compras. */
function Receita({ r, editar, abrirLista }: { r: Favorito; editar: () => void; abrirLista: () => void }) {
  const itens = r.itens ?? []
  const comprar = itens.filter((i) => !i.tenho)
  const nesta = (fn: (f: Favorito) => void) => mudar((x) => fn(x.favoritos.find((f) => f.id === r.id)!))
  return (
    <>
      <Campo rotulo="Ingredientes (marque o que já temos)">
      <div className="card divide-texto flex flex-col" style={{ '--recuo': '44px' } as React.CSSProperties}>
        {itens.map((i) => (
          <div key={i.id} className="relative">
            <Linha plana className="gap-0 rounded-md" oQue={i.nome} apagar={() => fazer('Item tirado', (x) => { const f = x.favoritos.find((y) => y.id === r.id)!; f.itens = f.itens!.filter((y) => y.id !== i.id) })}>
              <Marcar marcado={i.tenho} nome={i.nome} detalhe={i.tenho ? 'Já temos' : 'Comprar'} tocar={() => nesta((f) => { const y = f.itens!.find((z) => z.id === i.id)!; y.tenho = !y.tenho })} />
            </Linha>
          </div>
        ))}
      </div>
        <NovoItem adicionar={(nome) => nesta((f) => { (f.itens ??= []).push({ id: uid(), nome, tenho: false }) })} />
      </Campo>
      {r.campos.preparo && <Campo rotulo="Como faz"><p className="whitespace-pre-line">{r.campos.preparo}</p></Campo>}
      <Button disabled={!comprar.length} onClick={() => {
        fazer('Foi para a lista de compras', (x) => {
          for (const i of comprar) if (!x.lista.some((l) => l.nome === i.nome)) x.lista.push({ id: uid(), nome: i.nome, qtd: 1, preco: 0, pego: false, de: r.nome })
        })
        abrirLista()
      }}><ShoppingCart />Pôr na lista ({comprar.length})</Button>
      <Button variant="ghost" onClick={editar}><Pencil />Editar receita</Button>
    </>
  )
}

function Form({ tipo, item, fechar }: { tipo: Tipo; item?: Favorito; fechar: () => void }) {
  const [nota, setNota] = useState(item?.nota ?? 5)
  const [itens, setItens] = useState<Ingrediente[]>(item?.itens ?? [])
  const salvar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const { nome, ...campos } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    fazer(item ? 'Favorito atualizado' : 'Favorito salvo', (x) => {
      const novo: Favorito = { ...item, id: item?.id ?? uid(), tipo, nome: nome.trim(), nota, campos, ...(tipo === 'fazer' && { itens }) }
      x.favoritos = item ? x.favoritos.map((f) => (f.id === item.id ? novo : f)) : [...x.favoritos, novo]
    })
    fechar()
  }
  const campo = (id: string, rotulo: string, dica: string, extra?: object) => (
    <Campo rotulo={rotulo}><Input name={id} defaultValue={item?.campos[id]} placeholder={dica} {...extra} /></Campo>
  )
  return (
    <form onSubmit={salvar} className="flex flex-col gap-3">
      <Campo rotulo="Nome"><Input name="nome" required defaultValue={item?.nome} placeholder={tipo === 'pedir' ? 'Pizzaria' : 'Strogonoff'} /></Campo>
      {tipo === 'pedir' ? (
        <>
          {campo('pedido', 'O que pedir', '2 pizzas grandes')}
          {campo('preco', 'Preço médio', 'R$ 100')}
          {campo('link', 'Link do iFood', 'https://…', { type: 'url' })}
          {/^https?:\/\//.test(item?.campos.link ?? '') && <Button asChild variant="secondary"><a href={item!.campos.link} target="_blank" rel="noreferrer"><ExternalLink />Abrir no iFood</a></Button>}
        </>
      ) : (
        <>
          <Campo rotulo="Ingredientes (marque o que já temos)">
      {itens.length > 0 && <div className="card divide-texto flex flex-col" style={{ '--recuo': '44px' } as React.CSSProperties}>
        {itens.map((i) => (
          <div key={i.id} className="relative">
            <Linha plana className="gap-0 rounded-md" oQue={i.nome} apagar={() => setItens(itens.filter((y) => y.id !== i.id))}>
              <Marcar marcado={i.tenho} nome={i.nome} detalhe={i.tenho ? 'Já temos' : 'Comprar'} tocar={() => setItens(itens.map((y) => (y.id === i.id ? { ...y, tenho: !y.tenho } : y)))} />
            </Linha>
          </div>
        ))}
      </div>}
            <NovoItem adicionar={(nome) => setItens((v) => [...v, { id: uid(), nome, tenho: false }])} />
          </Campo>
          <Campo rotulo="Como faz"><Textarea name="preparo" defaultValue={item?.campos.preparo} placeholder="Passo a passo" /></Campo>
          {campo('tempo', 'Tempo', '40 min')}
        </>
      )}
      <Campo rotulo="Nota">
        <Estrelas nota={nota} mudar={setNota} />
      </Campo>
      <Button>Salvar</Button>
      {item && <Button type="button" variant="ghost" className="text-destructive" onClick={() => apagar(item, fechar)}>Apagar</Button>}
    </form>
  )
}
