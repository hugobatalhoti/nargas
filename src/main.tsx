import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { iniciarNuvem } from './lib/nuvem'
import { Teclado } from './components/Teclado'
import './index.css'

const noMockup = window.self !== window.top
// no computador, o app roda num iframe 390×844 dentro de um iPhone 14
const desktop = !noMockup && window.innerWidth >= 600
if (noMockup) {
  // área do indicador de início, dentro do mockup
  document.documentElement.style.setProperty('--safe-bottom', '0px')
  // avisa o mockup para mostrar um teclado quando um campo de texto recebe o foco
  const DIGITA = 'textarea, input:not([type=file]):not([type=checkbox])'
  let espera: number
  const avisar = (teclado: string | null) => { document.documentElement.classList.toggle('teclado', !!teclado); parent.postMessage({ teclado }, location.origin) }
  addEventListener('focusin', (e) => {
    const campo = e.target as HTMLElement
    if (!campo.matches(DIGITA)) return
    clearTimeout(espera)
    avisar(['decimal', 'numeric'].includes(campo.getAttribute('inputmode') ?? '') ? 'numeros' : 'letras')
    setTimeout(() => campo.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320)
  })
  addEventListener('focusout', () => { espera = window.setTimeout(() => avisar(null), 160) })
}

function Mockup() {
  const escala = Math.min(1, (window.innerHeight - 32) / 868)
  const [teclado, setTeclado] = useState<string | null>(null)
  useEffect(() => {
    const ouvir = (e: MessageEvent) => { if (e.origin === location.origin && e.data && 'teclado' in e.data) setTeclado(e.data.teclado) }
    addEventListener('message', ouvir)
    return () => removeEventListener('message', ouvir)
  }, [])
  return (
    <div className="grid h-full place-items-center overflow-hidden bg-[#0a0a0a]">
      <div className="rounded-[56px] bg-black p-3 ring-1 ring-white/20" style={{ scale: String(escala) }}>
        <div className="relative h-[844px] w-[390px] overflow-hidden rounded-[44px] bg-background">
          <div className="flex h-12 items-center justify-between px-8 text-base font-semibold"><span>9:41</span><span>5G ▮</span></div>
          <div className="absolute top-3 left-1/2 h-8 w-28 -translate-x-1/2 rounded-full bg-black" />
          <iframe title="Nargas" src={location.href} className={`block w-full border-0 ${teclado ? 'h-[460px]' : 'h-[796px]'}`} allow="clipboard-write" />
          {teclado && <Teclado numeros={teclado === 'numeros'} />}
          <div className="pointer-events-none absolute bottom-1 left-1/2 h-1 w-32 -translate-x-1/2 rounded-full bg-foreground/60" />
        </div>
      </div>
    </div>
  )
}

if (!desktop) {
  iniciarNuvem()
  if (import.meta.env.PROD) void navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`)
}
createRoot(document.getElementById('root')!).render(<StrictMode>{desktop ? <Mockup /> : <App />}</StrictMode>)
