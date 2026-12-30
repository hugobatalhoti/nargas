import type { Tela } from '@/App'
import { CheckCheck, Flame, House, ShoppingCart, Spade, Wallet } from 'lucide-react'
import { Item, Quadro, Secao, Vazio } from '@/components/comum'
import { Button } from '@/components/ui/button'
import { useDados, fazer, mudar, type Recebido } from '@/lib/store'
import { cn } from '@/lib/utils'

const ICONES = { inicio: House, contas: Wallet, roch: Flame, jogos: Spade, lista: ShoppingCart }

export default function Avisos({ ir }: { ir: (t: Tela) => void }) {
  const d = useDados()
  // o que eu mesmo fiz não vira aviso para mim
  const recebidos = d.recebidos.filter((r) => r.de !== d.eu)
  if (!recebidos.length) return <Vazio>Nenhuma notificação.</Vazio>
  const novas = recebidos.filter((r) => !r.lida), lidas = recebidos.filter((r) => r.lida)
  const cartao = (r: Recebido) => {
    const Icone = ICONES[r.tela]
    return (
      <div key={r.id} className="card shrink-0">
        <Item quadro={<Quadro className={r.lida ? 'text-muted-foreground' : 'text-primary'}><Icone /></Quadro>} titulo={r.titulo} detalhe={`${r.texto} · ${r.quando}`}
          fim={<span className={cn('size-2 rounded-full bg-primary', r.lida && 'opacity-0')} />}
          abrir={() => { mudar((x) => { x.recebidos.find((y) => y.id === r.id)!.lida = true }); ir(r.tela) }} />
      </div>
    )
  }
  return (
    <>
      <Secao titulo="Não lidas" acao={novas.length > 0 && <Button variant="ghost" size="sm" onClick={() => fazer('Tudo marcado como lido', (x) => x.recebidos.forEach((r) => { r.lida = true }))}><CheckCheck />Ler todas</Button>}>
        {novas.length ? novas.map(cartao) : <Vazio>Tudo lido.</Vazio>}
      </Secao>
      {lidas.length > 0 && <Secao titulo="Lidas">{lidas.map(cartao)}</Secao>}
    </>
  )
}
