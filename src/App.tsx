import { useEffect, useState } from 'react'
import { Bell, ChevronLeft, Dices, Flame, House, UtensilsCrossed, Wallet } from 'lucide-react'
import { Toaster } from 'sonner'
import { Avatar } from '@/components/comum'
import { Logo } from '@/components/Logo'
import { Confirmacao } from '@/components/sobreposto'
import { warmSweep } from '@/lib/sweep/glass-sweep'
import { useDados, acabando } from '@/lib/store'
import { cn } from '@/lib/utils'
import Avisos from '@/screens/Avisos'
import Comida from '@/screens/Comida'
import Contas from '@/screens/Contas'
import Inicio from '@/screens/Inicio'
import Jogos from '@/screens/Jogos'
import Lista from '@/screens/Lista'
import Login from '@/screens/Login'
import Perfil from '@/screens/Perfil'
import Roch from '@/screens/Roch'
import Jogo from '@/screens/Jogo'
import { JOGOS } from '@/lib/jogos'

const ABAS = [
  ['inicio', 'Início', House], ['contas', 'Contas', Wallet], ['roch', 'Roch', Flame],
  ['comida', 'Comida', UtensilsCrossed], ['jogos', 'Jogos', Dices],
] as const
export type Tela = (typeof ABAS)[number][0] | 'jogo' | 'lista' | 'avisos' | 'perfil'
// a ordem decide de que lado a tela entra
const ORDEM: Tela[] = ['inicio', 'contas', 'roch', 'comida', 'jogos', 'jogo', 'lista', 'avisos', 'perfil']
const TELAS = { inicio: Inicio, contas: Contas, roch: Roch, comida: Comida, jogos: Jogos, jogo: Jogo, lista: Lista, avisos: Avisos, perfil: Perfil }
const telaDoEndereco = (): Tela => ORDEM.find((t) => t === location.hash.slice(1).split('/')[0]) ?? 'inicio'
const secaoDoEndereco = () => location.hash.split('/')[1] ?? ''
const SECOES: Record<string, string> = { dados: 'Meus dados', aparencia: 'Aparência', notificacoes: 'Notificações', conta: 'Conta' }

export default function App() {
  const d = useDados()
  const [nav, setNav] = useState(() => ({ tela: telaDoEndereco(), lado: 'da-direita', aba: 'inicio' as Tela, secao: secaoDoEndereco() }))
  const { tela, secao } = nav
  const ir = (t: Tela) => { location.hash = t }

  useEffect(() => {
    const ouvir = () => setNav((n) => {
      const nova = telaDoEndereco()
      const deAba = ORDEM.indexOf(n.tela) < ABAS.length
      const s = secaoDoEndereco()
      const volta = nova === n.tela ? !s : ORDEM.indexOf(nova) < ORDEM.indexOf(n.tela)
      return { tela: nova, secao: s, lado: volta ? 'da-esquerda' : 'da-direita', aba: deAba ? n.tela : n.aba }
    })
    addEventListener('hashchange', ouvir)
    return () => removeEventListener('hashchange', ouvir)
  }, [])
  useEffect(() => {
    const sistema = matchMedia('(prefers-color-scheme: dark)')
    const aplicar = () => {
      const escuro = d.tema === 'dark' || (d.tema === 'system' && sistema.matches)
      document.documentElement.classList.toggle('dark', escuro)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#08090b' : '#f2f3f5')
    }
    aplicar()
    sistema.addEventListener('change', aplicar)
    return () => sistema.removeEventListener('change', aplicar)
  }, [d.tema])

  // prepara a onda antes, para os ícones não sumirem na primeira vez
  useEffect(() => {
    const alvo = document.querySelector('nav')
    if (alvo) return warmSweep(alvo, 'center')
  }, [d.eu])

  const deDentro = tela === 'jogo' || tela === 'perfil' || tela === 'avisos' || tela === 'lista'
  const comBotao = ['inicio', 'contas', 'roch', 'comida', 'lista'].includes(tela)
  const titulo = tela === 'perfil' ? SECOES[secao] ?? 'Perfil' : tela === 'avisos' ? 'Notificações' : tela === 'lista' ? 'Compras' : tela === 'jogo' ? JOGOS[secao]?.nome ?? 'Jogo' : tela === 'inicio' ? 'Nargas' : ABAS.find((a) => a[0] === tela)?.[1]
  const novas = d.recebidos.filter((r) => !r.lida && r.de !== d.eu).length
  const Atual = TELAS[tela]
  const aba = ABAS.findIndex((a) => a[0] === tela)

  return (
    <>
      {/* embaixo; na mesa de truco, acima dos botões de ponto */}
      <Toaster position="bottom-center" duration={4000} theme={d.tema} offset={12} mobileOffset={{ bottom: tela === 'jogo' ? (secao === 'truco' ? 100 : 128) : 12, left: 12, right: 12 }} />
      <Confirmacao />
      {!d.eu ? <Login /> : (
        <div className="flex h-full flex-col overflow-hidden">
          {/* preso no topo e com fundo sólido: sem isso o iOS 26 borra o alto da tela */}
          <header className="sticky top-0 z-20 box-content flex h-14 shrink-0 items-center justify-between bg-background px-3" style={{ paddingTop: 'var(--safe-top)' }}>
            <div key={tela + secao} className={cn('flex items-center gap-2', nav.lado)}>
              {deDentro && <button aria-label="Voltar" onClick={() => (tela === 'jogo' ? ir('jogos') : secao ? ir('perfil') : ir(nav.aba))} className="grid size-11 place-items-center rounded-full active:scale-95"><ChevronLeft className="size-6" /></button>}
              {tela === 'inicio' && <Logo className="size-8" />}
              <h1 className="text-xl font-bold tracking-tight">{titulo}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button aria-label="Notificações" onClick={() => ir('avisos')} className={cn('relative grid size-11 place-items-center rounded-md bg-card ring-1 ring-border transition-transform active:scale-95', tela === 'avisos' && 'bg-muted')}>
                <Bell className="size-5" />
                {novas > 0 && <span key={novas} className="estoura absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{novas}</span>}
              </button>
              <button aria-label="Perfil" onClick={() => ir('perfil')} className="rounded-md ring-1 ring-border transition-transform active:scale-95">
                <Avatar p={d.eu} className="size-11 text-base ring-0" />
              </button>
            </div>
          </header>
          <main key={tela + secao} className={cn('flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto px-3 pt-1', nav.lado, tela === 'jogo' ? (secao === 'truco' && d.mesa ? 'pb-28' : 'pb-36') : comBotao ? 'pb-36' : 'pb-24')}>
            <Atual ir={ir} secao={secao} />
          </main>
          {/* todas as abas com o nome embaixo do ícone */}
          {/* a mesa de jogo usa a tela toda */}
          {tela !== 'jogo' && <nav className="fixed inset-x-3 z-40 rounded-xl bg-card p-1 ring-1 ring-border" style={{ bottom: 'var(--base)' }}>
            <div className="relative grid grid-cols-5">
              {/* o fundo desliza até a aba atual; raio 20 − margem 4 = 16 */}
              <span aria-hidden className={cn('absolute inset-y-0 left-0 w-1/5 rounded-[16px] bg-muted transition-[translate,opacity] duration-500 ease-[cubic-bezier(.3,1.2,.5,1)]', aba < 0 && 'opacity-0')} style={{ translate: `${Math.max(0, aba) * 100}% 0` }} />
              {ABAS.map(([id, nome, Icone]) => (
                <button key={id} onClick={() => ir(id)} aria-label={nome} aria-current={tela === id}
                  className={cn('relative flex h-14 min-w-0 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-[color,scale] active:scale-95', tela === id && 'text-foreground')}>
                  <Icone className={cn('size-5 shrink-0 transition-colors', tela === id && 'text-primary')} />
                  {nome}
                  {id === 'roch' && acabando(d).length > 0 && <span className="absolute top-2 left-1/2 ml-2 size-2 rounded-full bg-destructive" />}
                </button>
              ))}
            </div>
          </nav>}
        </div>
      )}
    </>
  )
}
