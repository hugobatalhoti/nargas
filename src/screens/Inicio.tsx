import { useState, type FormEvent } from 'react'
import { Bell, CalendarCheck, CalendarPlus, Flame, House, Pencil, ShoppingCart, Wallet } from 'lucide-react'
import type { Tela } from '@/App'
import { Atalho, Avatar, Campo, Escolha, Flutuante, Folha, Item, Linha, Numero, Quadro, Secao, Vazio } from '@/components/comum'
import { Escolhedor } from '@/components/Escolhedor'
import { CampoData, nomeDoDia } from '@/components/CampoData'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ATIVIDADES, CASAS, iconeDe } from '@/lib/atividades'
import { festejar } from '@/lib/festa'
import { ativarPush, estadoPush } from '@/lib/push'
import { useDados, fazer, saldo, nomeCasal, acabando, GRUPOS, type Dados, type Grupo, type Role } from '@/lib/store'
import { cn, hoje, reais, uid } from '@/lib/utils'

export default function Inicio({ ir }: { ir: (t: Tela) => void }) {
  const d = useDados()
  const [marcando, setMarcando] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [vendo, setVendo] = useState<string | null>(null)
  const s = saldo(d), falta = acabando(d)
  const emOrdem = [...d.roles].sort((a, b) => a.data.localeCompare(b.data))
  const proximos = emOrdem.filter((r) => r.data >= hoje())
  const passados = emOrdem.filter((r) => r.data < hoje()).reverse()
  const aberto = d.roles.find((r) => r.id === vendo)
  // quem já respondeu não precisa ver o cartão de novo
  const pendente = (r: Role) => GRUPOS[r.grupo].quem.includes(d.eu!) && r.respostas[d.eu!] === undefined
  const pendentes = proximos.filter(pendente), marcados = proximos.filter((r) => !pendente(r))
  const [agenda, setAgenda] = useState(false)
  const [push, setPush] = useState(estadoPush)

  return (
    <>
      {/* as notificações vêm ligadas; o aparelho só precisa de um toque para liberar */}
      {push === 'pedir' && <Atalho icone={<Bell />} titulo="Ativar notificações" detalhe="Um toque e pronto" alerta abrir={() => void ativarPush(d.eu!).then(setPush)} />}
      {(pendentes.length > 0 || proximos.length === 0) && (
        <Secao titulo="Próximos rolês">
          {proximos.length === 0 && <Vazio>Nenhum rolê marcado.</Vazio>}
          {pendentes.map((r) => <CartaoRole key={r.id} r={r} abrir={() => setVendo(r.id)} />)}
        </Secao>
      )}

      <Secao titulo="De olho">
        {marcados.length > 0 && <Atalho icone={<CalendarCheck />} titulo={marcados.length === 1 ? marcados[0].titulo : `${marcados.length} rolês marcados`} detalhe={[nomeDoDia(marcados[0].data), marcados[0].hora, marcados[0].local].filter(Boolean).join(' · ')} abrir={() => (marcados.length === 1 ? setVendo(marcados[0].id) : setAgenda(true))} />}
        <Atalho alerta={s !== 0} icone={<Wallet />} titulo={s === 0 ? 'Contas em dia' : `${nomeCasal(d, s > 0 ? 1 : 0)} devem`} detalhe={s === 0 ? 'Ninguém deve nada' : <><Numero valor={Math.abs(s)} formatar={reais} />{d.abate !== undefined && ' · pagam no próximo rolê'}</>} abrir={() => ir('contas')} />
        <Atalho alerta={falta.length > 0} icone={<Flame className="size-5" />} titulo={falta.length ? 'Narga acabando' : 'Roch em dia'} detalhe={falta.length ? falta.map((i) => i.nome).join(', ') : 'Nada acabando'} abrir={() => ir('roch')} />
        <Atalho icone={<ShoppingCart className="size-5" />} titulo="Lista de compras" detalhe={d.lista.length ? `${d.lista.length} ${d.lista.length === 1 ? 'item' : 'itens'}` : 'Vazia'} abrir={() => ir('lista')} />
      </Secao>

      {passados.length > 0 && (
        <Secao titulo="Já rolaram">
          {passados.map((r) => {
            const Icone = iconeDe(r.titulo)
            return <Atalho key={r.id} icone={<Icone className="size-5" />} titulo={r.titulo} detalhe={[nomeDoDia(r.data), r.local].filter(Boolean).join(' · ')} abrir={() => setVendo(r.id)} />
          })}
        </Secao>
      )}

      <Flutuante onClick={() => setMarcando(true)}><CalendarPlus className="size-5" />Marcar rolê</Flutuante>
      <Folha aberta={marcando || !!editando} fechar={() => { setMarcando(false); setEditando(null) }} titulo={editando ? 'Editar rolê' : 'Marcar rolê'}>
        <FormRole key={editando ?? 'novo'} role={d.roles.find((r) => r.id === editando)} fechar={() => { setMarcando(false); setEditando(null) }} />
      </Folha>
      <Folha aberta={agenda} fechar={() => setAgenda(false)} titulo="Rolês marcados">
        {marcados.map((r) => {
          const Icone = iconeDe(r.titulo)
          return <Atalho key={r.id} icone={<Icone />} titulo={r.titulo} detalhe={[nomeDoDia(r.data), r.hora, r.local].filter(Boolean).join(' · ')} abrir={() => { setAgenda(false); setVendo(r.id) }} />
        })}
      </Folha>
      <Folha aberta={!!aberto} fechar={() => setVendo(null)} titulo={aberto?.titulo ?? ''}>
        {aberto && <Noite r={aberto} fechar={() => setVendo(null)} editar={() => { setVendo(null); setEditando(aberto.id) }} />}
      </Folha>
    </>
  )
}

/** Tudo o que aconteceu naquele rolê, juntado pela data. */
function Noite({ r, fechar, editar }: { r: Role; fechar: () => void; editar: () => void }) {
  const d = useDados()
  const gastos = d.gastos.filter((g) => g.data === r.data)
  const partidas = d.partidas.filter((p) => p.data === r.data)
  const usos = d.usos.filter((u) => u.data === r.data)
  const nomes = (ps: string[]) => ps.map((p) => d.perfis[p as keyof typeof d.perfis].nome).join(' e ')
  const usado = d.estoque.map((i) => [i.nome, usos.reduce((s, u) => s + (u.itens[i.id] ?? 0), 0)] as const).filter((x) => x[1] > 0)
  const bloco = (titulo: string, linhas: [string, string][], vazio: string) => (
    <Campo rotulo={titulo}>
      <div className="card flex flex-col gap-2">
        {linhas.length === 0 && <p className="px-2 text-muted-foreground">{vazio}</p>}
        {linhas.map(([a, b], i) => <div key={i} className="flex justify-between gap-3 px-2"><span className="truncate">{a}</span><span className="shrink-0 tabular-nums text-muted-foreground">{b}</span></div>)}
      </div>
    </Campo>
  )
  return (
    <>
      <div className="flex min-h-11 items-center justify-between gap-2">
        <p className="min-w-0 text-muted-foreground">{[nomeDoDia(r.data), r.hora, r.local].filter(Boolean).join(' · ')}</p>
        {r.por === d.eu && r.data >= hoje() && <Button variant="secondary" size="icon" className="shrink-0" aria-label="Editar rolê" onClick={editar}><Pencil /></Button>}
      </div>
      {r.data >= hoje() && GRUPOS[r.grupo].quem.includes(d.eu!) && (
        <Escolha valor={r.respostas[d.eu!] === undefined ? '' : r.respostas[d.eu!] ? 'sim' : 'nao'} opcoes={[['sim', 'Vou'], ['nao', 'Não vou']]}
          mudar={(v) => fazer(v === 'sim' ? 'Presença confirmada' : 'Você não vai', (x) => { x.roles.find((y) => y.id === r.id)!.respostas[d.eu!] = v === 'sim' })} />
      )}
      {bloco('Quem vai', GRUPOS[r.grupo].quem.map((p) => [d.perfis[p].nome, r.respostas[p] === undefined ? 'Sem resposta' : r.respostas[p] ? 'Vai' : 'Não vai']), '')}
      {bloco(`Gastos · ${reais(gastos.reduce((s, g) => s + g.valor, 0))}`, gastos.map((g) => [g.descricao, reais(g.valor)]), 'Nenhum gasto neste dia.')}
      {bloco('Placar', partidas.map((p) => [`${p.jogo}: ${nomes(p.times[p.vencedor])}`, p.placar ? `${p.placar[p.vencedor]} a ${p.placar[p.vencedor ? 0 : 1]}` : 'venceu']), 'Nenhuma partida neste dia.')}
      {bloco('Narga', usado.map(([n, q]) => [n, q === 1 ? '1 usado' : `${q} usados`]), 'Nada registrado neste dia.')}
      {r.por === d.eu && r.data >= hoje() && (
        <Button variant="ghost" className="text-destructive" onClick={() => confirmar('Cancelar rolê?', 'Ele some para todo mundo.', 'Cancelar rolê', () => { fechar(); fazer('Rolê cancelado', (x) => { x.roles = x.roles.filter((y) => y.id !== r.id) }) })}>Cancelar rolê</Button>
      )}
    </>
  )
}

function CartaoRole({ r, abrir }: { r: Role; abrir: () => void }) {
  const d = useDados()
  const eu = d.eu!
  const Icone = iconeDe(r.titulo)
  const convidados = GRUPOS[r.grupo].quem
  const [saindo, setSaindo] = useState(false)
  const quemVai = convidados.filter((p) => r.respostas[p])
  const responder = (vou: boolean) => {
    // o último "Vou" fecha o rolê: a onda desce pela tela inteira
    const fechou = vou && convidados.every((p) => p === eu || r.respostas[p])
    const mudanca = () => fazer(!vou ? 'Você não vai' : fechou ? 'Todo mundo confirmou!' : 'Presença confirmada', (x) => {
      x.roles.find((y) => y.id === r.id)!.respostas[eu] = vou
    })
    if (vou) return festejar(mudanca, fechou ? 'top' : 'center')
    setSaindo(true); setTimeout(mudanca, 200)
  }
  return (
    <Linha className={cn('flex-col items-stretch', saindo && 'sai')}>
      <Item abrir={abrir} quadro={<Quadro className="text-primary"><Icone /></Quadro>} titulo={r.titulo} detalhe={[nomeDoDia(r.data), r.hora, r.local].filter(Boolean).join(' · ')} />
      <div className="flex min-h-8 items-center gap-2">
        {quemVai.length > 0 && <span className="flex -space-x-2">{quemVai.map((p) => <Avatar key={p} p={p} />)}</span>}
        <span className="min-w-0 truncate text-xs text-muted-foreground">{quemVai.length ? `${quemVai.map((p) => d.perfis[p].nome).join(', ').replace(/, ([^,]*)$/, ' e $1')} ${quemVai.length > 1 ? 'vão' : 'vai'}` : 'Ninguém confirmou ainda'}</span>
      </div>
      <Escolha valor="" mudar={(v) => responder(v === 'sim')} opcoes={[['sim', 'Vou'], ['nao', 'Não vou']]} />
    </Linha>
  )
}

function FormRole({ role, fechar }: { role?: Role; fechar: () => void }) {
  const d = useDados()
  const [grupo, setGrupo] = useState<Grupo>(role?.grupo ?? 'todos')
  const conhecido = ATIVIDADES.some((a) => a.nome === role?.titulo)
  const [nome, setNome] = useState<string>(role ? (conhecido ? role.titulo : 'Outro') : '')
  const [local, setLocal] = useState(role?.local ?? '')
  const [quando, setQuando] = useState({ data: role?.data ?? hoje(), hora: role?.hora ?? '20:00' })
  const atividade = ATIVIDADES.find((a) => a.nome === nome)
  const trocar = (v: string) => { const a = ATIVIDADES.find((x) => x.nome === v); setNome(v); setLocal(a?.onde === 'fixo' ? a.dica : '') }
  const salvar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const eu = d.eu!
    const titulo = nome === 'Outro' ? f.titulo.trim() || 'Rolê' : nome
    const dados = { titulo, local: local.trim(), ...quando, grupo }
    if (role) {
      fechar()
      return fazer('Rolê atualizado', (x) => { Object.assign(x.roles.find((y) => y.id === role.id)!, dados) })
    }
    festejar(() => {
      fazer('Rolê marcado, todo mundo avisado', (x) => { x.roles.push({ id: uid(), ...dados, por: eu, respostas: GRUPOS[grupo].quem.includes(eu) ? { [eu]: true } : {} }) })
      fechar()
    })
  }
  return (
      <form onSubmit={salvar} className="flex flex-col gap-3">
        <Campo rotulo="Quem vai"><Escolha valor={grupo} mudar={setGrupo} opcoes={Object.entries(GRUPOS).map(([k, g]) => [k as Grupo, g.nome])} /></Campo>
        <Campo rotulo="O que vai ser"><Escolhedor titulo="O que vai ser?" valor={nome ? [nome] : []} opcoes={[...ATIVIDADES]} mudar={(v) => trocar(v[0])} /></Campo>
        {nome === 'Outro' && <Input name="titulo" defaultValue={role?.titulo} placeholder="O que vai ser?" className="surge" />}
        {atividade && (
          <div key={nome} className="surge">
            <Campo rotulo={atividade.rotulo}>
              {atividade.onde === 'fixo'
                ? <div className="flex h-11 items-center gap-3 rounded-md bg-muted px-4 font-medium"><House className="size-4" />{local}<span className="ml-auto text-xs font-normal text-muted-foreground">só lá tem piscina</span></div>
                : atividade.onde === 'casas'
                ? <Escolhedor titulo="Casa de quem?" valor={local ? [local] : []} opcoes={CASAS.map((c) => ({ nome: c, icone: House }))} mudar={(v) => setLocal(v[0])} />
                : <Input value={local} onChange={(e) => setLocal(e.target.value)} placeholder={atividade.dica} />}
            </Campo>
          </div>
        )}
        <Campo rotulo="Quando"><CampoData data={quando.data} hora={quando.hora} mudar={(data, hora) => setQuando({ data, hora })} /></Campo>
        <Button disabled={!nome}>{role ? <><Pencil />Salvar</> : 'Propor'}</Button>
      </form>
  )
}
