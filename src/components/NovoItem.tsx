import { useRef, useState } from 'react'
import { CornerDownLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/** Digita, toca em "próximo" no teclado e já cai no item seguinte. */
export function NovoItem({ adicionar }: { adicionar: (nome: string) => void }) {
  const [nome, setNome] = useState('')
  const campo = useRef<HTMLInputElement>(null)
  const incluir = () => {
    if (nome.trim()) adicionar(nome.trim())
    setNome(''); campo.current?.focus()
  }
  return (
    <div className="flex shrink-0 gap-2">
      <Input ref={campo} value={nome} onChange={(e) => setNome(e.target.value)} enterKeyHint="next" placeholder="Adicionar item"
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); incluir() } }} />
      <Button type="button" variant="secondary" size="icon" aria-label="Próximo item" onPointerDown={(e) => e.preventDefault()} onClick={incluir}><CornerDownLeft /></Button>
    </div>
  )
}
