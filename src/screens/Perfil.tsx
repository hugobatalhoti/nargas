import { useState, type ChangeEvent, useEffect, useRef } from 'react'
import { Bell, Check, LogOut, Monitor, Moon, Palette, ShieldCheck, Sun, UserRound, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { Tela } from '@/App'
import { Atalho, Avatar, Campo, Escolha } from '@/components/comum'
import { Padrao, TEXTURAS, type Textura } from '@/components/Textura'
import { confirmar } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { CAPAS, type Capa } from '@/lib/cores'
import { nuvem, sair, testarAviso, trocarSenha } from '@/lib/nuvem'
import { ativarPush, estadoPush } from '@/lib/push'
import { useDados, fazer, mudar, zerar, type Dados } from '@/lib/store'
import { cn } from '@/lib/utils'

const SECOES: [string, string, LucideIcon][] = [['dados', 'Meus dados', UserRound], ['aparencia', 'Aparência', Palette], ['notificacoes', 'Notificações', Bell], ['conta', 'Conta', ShieldCheck]]
const AVISOS: [keyof Dados['avisos'], string][] = [['roles', 'Rolê proposto'], ['contas', 'Gastos e acertos'], ['estoque', 'Estoque acabando'], ['jogos', 'Resultado dos jogos']]

/** Reduz a foto para 256 px antes de guardar. */
async function reduzir(arquivo: File) {
  const img = await createImageBitmap(arquivo)
  const lado = Math.min(img.width, img.height)
  const c = document.createElement('canvas')
  c.width = c.height = 256
  c.getContext('2d')!.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256)
  return c.toDataURL('image/jpeg', 0.85)
}

/** Capa colorida com a foto metade dentro, metade fora. */
function Capa() {
  const d = useDados()
  const eu = d.eu!
  const cor = CAPAS[d.perfis[eu].capa ?? 'azul'][1]
  return (
    <div className="flex shrink-0 flex-col items-center">
      <div className="relative h-32 w-full overflow-hidden rounded-xl transition-colors duration-500" style={{ background: cor }}><Padrao tipo={d.perfis[eu].textura ?? 'narga'} /></div>
      <Avatar p={eu} className="estoura relative -mt-18 size-24 rounded-xl text-3xl ring-4 ring-background" />
      <p className="mt-2 text-xl font-semibold">{d.perfis[eu].nome}</p>
    </div>
  )
}

/** A escolhida ganha um selo no meio; nada de contorno. */
const Marcada = () => <span className="estoura absolute top-1/2 left-1/2 -mt-3 -ml-3 grid size-6 place-items-center rounded-sm bg-white text-[#141414]"><Check className="size-4" strokeWidth={3} /></span>

function CoresDaCapa({ valor, mudar: escolher }: { valor: Capa; mudar: (c: Capa) => void }) {
  const faixa = useRef<HTMLDivElement>(null)
  const arrasto = useRef<{ x: number; de: number; andou: boolean } | null>(null)
  useEffect(() => {
    const el = faixa.current!, marcada = el.querySelector<HTMLElement>('[aria-pressed="true"]')!
    // abre já mostrando a cor escolhida
    el.scrollLeft = marcada.offsetLeft - (el.clientWidth - marcada.offsetWidth) / 2
    // no computador, a roda do mouse anda para o lado
    const rodar = (e: WheelEvent) => { if (e.deltaY) { e.preventDefault(); el.scrollLeft += e.deltaY } }
    el.addEventListener('wheel', rodar, { passive: false })
    return () => el.removeEventListener('wheel', rodar)
  }, [])
  return (
    // a faixa vai até a borda do cartão: a cor cortada ali mostra que há mais
    <div className="card shrink-0 overflow-hidden !p-0">
      {/* o dedo arrasta sozinho; o mouse precisa destes eventos */}
      <div ref={faixa} className="relative flex cursor-grab gap-2 overflow-x-auto p-2 [scrollbar-width:none] select-none active:cursor-grabbing"
        onPointerDown={(e) => { if (e.pointerType === 'mouse') arrasto.current = { x: e.clientX, de: e.currentTarget.scrollLeft, andou: false } }}
        onPointerMove={(e) => {
          const a = arrasto.current
          if (!a || !e.buttons) return
          const dx = e.clientX - a.x
          if (!a.andou && Math.abs(dx) < 4) return
          if (!a.andou) { a.andou = true; e.currentTarget.setPointerCapture(e.pointerId) }
          e.currentTarget.scrollLeft = a.de - dx
        }}
        onClickCapture={(e) => { if (arrasto.current?.andou) e.stopPropagation(); arrasto.current = null }}>
        {(Object.keys(CAPAS) as Capa[]).map((id) => (
          // raio concêntrico: cartão 20, margem 8, dentro 12
          <button key={id} type="button" onClick={() => escolher(id)} aria-label={CAPAS[id][0]} aria-pressed={valor === id} className="relative size-14 shrink-0 rounded-md transition-transform active:scale-95" style={{ background: CAPAS[id][1] }}>
            {valor === id && <Marcada />}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Cada textura aparece como é, na cor escolhida: um toque troca. */
function Texturas({ valor, cor, mudar: escolher }: { valor: Textura; cor: string; mudar: (t: Textura) => void }) {
  const marcada = valor in TEXTURAS ? valor : 'narga'
  return (
    <div className="card grid shrink-0 grid-cols-4 gap-2">
      {(Object.keys(TEXTURAS) as Textura[]).map((t) => (
        <button key={t} type="button" onClick={() => escolher(t)} aria-label={TEXTURAS[t].nome} aria-pressed={marcada === t} className="relative block aspect-square w-full overflow-hidden rounded-md transition-transform active:scale-95">
          <span className="absolute inset-0 transition-colors duration-500" style={{ background: cor }}><Padrao tipo={t} mini /></span>
          {marcada === t && <Marcada />}
        </button>
      ))}
    </div>
  )
}

export default function Perfil({ ir, secao }: { ir: (t: Tela) => void; secao: string }) {
  const d = useDados()
  const eu = d.eu!
  const [push, setPush] = useState(estadoPush)
  const [senha, setSenha] = useState('')
  const abrir = (s: string) => ir(`perfil/${s}` as Tela)

  const trocarFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    try { const foto = await reduzir(arquivo); fazer('Foto atualizada', (x) => { x.perfis[eu].foto = foto }) }
    catch { toast.error('Não consegui ler essa imagem', { id: 'acao' }) }
    e.target.value = ''
  }
  const testar = async () => { const ok = await testarAviso(eu); toast[ok ? 'success' : 'error'](ok ? 'Teste enviado' : 'Não consegui enviar', { id: 'acao' }) }

  if (secao === 'dados') return (
    <div className="cascata flex flex-col gap-3">
      <Capa />
      <label className="flex h-11 items-center self-center rounded-md bg-muted px-4 font-medium">Trocar foto<input type="file" accept="image/*" className="sr-only" onChange={trocarFoto} /></label>
      <Campo rotulo="Nome"><Input value={d.perfis[eu].nome} onChange={(e) => mudar((x) => { x.perfis[eu].nome = e.target.value })} className="h-11" /></Campo>
      <Campo rotulo="Chave Pix"><Input value={d.perfis[eu].pix} onChange={(e) => mudar((x) => { x.perfis[eu].pix = e.target.value })} placeholder="Chave aleatória" className="h-11" /></Campo>
    </div>
  )

  if (secao === 'aparencia') return (
    <div className="cascata flex flex-col gap-3">
      <Capa />
      <Campo rotulo="Tema"><Escolha valor={d.tema} mudar={(v) => mudar((x) => { x.tema = v })} opcoes={[['dark', <><Moon />Escuro</>], ['light', <><Sun />Claro</>], ['system', <><Monitor />Sistema</>]]} /></Campo>
      <Campo rotulo="Cor da capa"><CoresDaCapa valor={d.perfis[eu].capa ?? 'azul'} mudar={(c) => mudar((x) => { x.perfis[eu].capa = c })} /></Campo>
      <Campo rotulo="Textura da capa">
        <Texturas valor={d.perfis[eu].textura ?? 'narga'} cor={CAPAS[d.perfis[eu].capa ?? 'azul'][1]} mudar={(t) => mudar((x) => { x.perfis[eu].textura = t })} />
      </Campo>
    </div>
  )

  if (secao === 'notificacoes') return (
    <div className="cascata flex flex-col gap-3">
      <div className="card flex flex-col gap-3">
        {AVISOS.map(([id, nome]) => (
          <label key={id} className="flex min-h-8 items-center justify-between px-2"><span>{nome}</span><Switch checked={d.avisos[id]} onCheckedChange={(v) => mudar((x) => { x.avisos[id] = v })} /></label>
        ))}
      </div>
      {push === 'ativo' ? <Button variant="secondary" onClick={testar}><Bell />Enviar teste</Button>
        : push === 'pedir' ? <Button onClick={async () => setPush(await ativarPush(eu))}><Bell />Ativar neste aparelho</Button>
        : <p className="px-2 text-xs text-muted-foreground">{push === 'negado' ? 'Bloqueadas nos ajustes do aparelho.' : push === 'instalar' ? 'No iPhone, instale o app na tela de início.' : 'Disponíveis no app publicado.'}</p>}
    </div>
  )

  if (secao === 'conta') return (
    <div className="cascata flex flex-col gap-3">
      {nuvem ? (
        <form className="flex flex-col gap-3" onSubmit={async (e) => { e.preventDefault(); const ok = await trocarSenha(senha); if (ok) setSenha(''); toast[ok ? 'success' : 'error'](ok ? 'Senha trocada' : 'Não consegui trocar', { id: 'acao' }) }}>
          <Campo rotulo="Nova senha"><Input type="password" autoComplete="new-password" required minLength={8} placeholder="Pelo menos 8 letras ou números" value={senha} onChange={(e) => setSenha(e.target.value)} className="h-11" /></Campo>
          <Button>Trocar senha</Button>
        </form>
      ) : <Button variant="secondary" onClick={() => confirmar('Apagar exemplos?', 'Some tudo que está no app agora.', 'Apagar', zerar)}>Apagar dados de exemplo</Button>}
    </div>
  )

  return (
    <div className="cascata flex flex-col gap-2">
      <Capa />
      {SECOES.map(([id, nome, Icone]) => <Atalho key={id} icone={<Icone />} titulo={nome} abrir={() => abrir(id)} />)}
      <Button variant="ghost" className="mt-2 text-destructive" onClick={() => confirmar('Sair da conta?', 'Você entra de novo com o seu e-mail.', 'Sair', () => (nuvem ? void sair() : mudar((x) => { x.eu = null })))}><LogOut />Sair da conta</Button>
    </div>
  )
}
