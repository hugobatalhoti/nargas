import { useState } from 'react'
import { CalendarClock, ChevronRight } from 'lucide-react'
import { Moldura } from '@/components/comum'
import { Modal, Roleta } from '@/components/sobreposto'
import { Button } from '@/components/ui/button'
import { cn, dia, hoje } from '@/lib/utils'

const daqui = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA') }
const ate = (semana: number) => daqui((semana - new Date().getDay() + 7) % 7)
export const nomeDoDia = (iso: string) =>
  iso === hoje() ? 'Hoje' : iso === daqui(1) ? 'Amanhã' : iso === daqui(-1) ? 'Ontem'
    : `${new Date(`${iso}T12:00`).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}, ${dia(iso)}`.replace(/^./, (c) => c.toUpperCase())

const HORAS = Array.from({ length: 24 }, (_, i): [string, string] => [String(i).padStart(2, '0'), String(i).padStart(2, '0')])
const MINUTOS: [string, string][] = [['00', '00'], ['30', '30']]

/** O único jeito de escolher data no app. Com hora para o rolê; "passado" para o que já aconteceu. */
export function CampoData({ data, hora, passado, mudar }: { data: string; hora?: string; passado?: boolean; mudar: (data: string, hora: string) => void }) {
  const [aberto, setAberto] = useState(false)
  const [outra, setOutra] = useState(false)
  const [h = '20', m = '00'] = hora?.split(':') ?? []
  const atalhos = passado ? [['Hoje', daqui(0)], ['Ontem', daqui(-1)]] : [['Hoje', daqui(0)], ['Amanhã', daqui(1)], ['Sábado', ate(6)], ['Domingo', ate(0)]]
  const marcado = outra ? 'Outra' : atalhos.find((a) => a[1] === data)?.[0] ?? 'Outra'
  const datas = Array.from({ length: 120 }, (_, i): [string, string] => { const d = daqui(passado ? -i : i); return [d, nomeDoDia(d)] })
  const horaTexto = hora ? `${h}:${m}` : ''

  return (
    <>
      <Button type="button" variant="secondary" className="justify-start gap-3" onClick={() => setAberto(true)}>
        <CalendarClock /><span className="flex-1 text-left">{[nomeDoDia(data), horaTexto].filter(Boolean).join(' · ')}</span><ChevronRight />
      </Button>
      <Modal aberto={aberto} fechar={() => setAberto(false)} titulo="Quando?">
        <Moldura papel="botao" colunas={passado ? 3 : 2} marcado={(n) => n === marcado}
          opcoes={[...atalhos.map((a): [string, string] => [a[0], a[0]]), ['Outra', passado ? 'Outra' : 'Outra data']]}
          className={passado ? '' : '[&>:last-child]:col-span-2'}
          tocar={(n) => { setOutra(n === 'Outra'); const a = atalhos.find((x) => x[0] === n); if (a) mudar(a[1], horaTexto) }} />
        {/* dia, hora e minuto lado a lado: empilhados, o "Pronto" saía da tela */}
        {(hora || outra || marcado === 'Outra') && (
          <div className="flex shrink-0 items-center gap-1">
            {(outra || marcado === 'Outra') && <div className="surge flex min-w-0 flex-1"><Roleta rotulo="Dia" opcoes={datas} valor={data} mudar={(v) => mudar(v, horaTexto)} /></div>}
            {hora && <>
              <div className={cn('flex', outra || marcado === 'Outra' ? 'w-16 shrink-0' : 'flex-1')}><Roleta rotulo="Hora" opcoes={HORAS} valor={h} mudar={(v) => mudar(data, `${v}:${m}`)} /></div>
              <span className="text-xl font-semibold">:</span>
              <div className={cn('flex', outra || marcado === 'Outra' ? 'w-16 shrink-0' : 'flex-1')}><Roleta rotulo="Minutos" opcoes={MINUTOS} valor={m} mudar={(v) => mudar(data, `${h}:${v}`)} /></div>
            </>}
          </div>
        )}
        <Button type="button" onClick={() => setAberto(false)}>Pronto</Button>
      </Modal>
    </>
  )
}
