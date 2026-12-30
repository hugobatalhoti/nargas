import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Logo } from '@/components/Logo'
import { entrar as entrarNaNuvem, nuvem } from '@/lib/nuvem'
import { mudar, PESSOAS } from '@/lib/store'

/** Com o servidor: e-mail e senha. */
function ComSenha() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setIndo(true); setErro('')
    setErro((await entrarNaNuvem(email, senha).catch(() => 'Sem internet. Tente de novo.')) ?? '')
    setIndo(false)
  }
  return (
    <form onSubmit={enviar} className="cascata flex h-full flex-col justify-center gap-3 px-6">
      <Logo className="estoura size-16" />
      <div><h1 className="text-3xl font-bold tracking-tight">Nargas</h1><p className="text-muted-foreground">O rolê dos quatro, num lugar só.</p></div>
      <Input required type="email" autoComplete="username" placeholder="Seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
      <Input required type="password" autoComplete="current-password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} className="h-11" />
      <Button disabled={indo}>{indo ? 'Entrando…' : 'Entrar'}</Button>
      {erro && <p role="alert" className="surge text-center text-destructive">{erro}</p>}
    </form>
  )
}

export default function Login() { return nuvem ? <ComSenha /> : <Prototipo /> }

function Prototipo() {
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [enviado, setEnviado] = useState(false)
  const entrar = (e: FormEvent) => {
    e.preventDefault()
    if (!enviado) return setEnviado(true)
    // protótipo: quem entra é reconhecido pelo começo do e-mail
    const eu = PESSOAS.find((p) => email.toLowerCase().startsWith(p)) ?? 'hugo'
    mudar((d) => { d.eu = eu })
  }
  return (
    <form onSubmit={entrar} className="cascata flex h-full flex-col justify-center gap-3 px-6">
      <Logo className="estoura size-16" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nargas</h1>
        <p className="text-muted-foreground">{enviado ? `Código enviado para ${email}` : 'O rolê dos quatro, num lugar só.'}</p>
      </div>
      {enviado
        ? <Input key="c" autoFocus required inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} placeholder="Código de 6 números" value={codigo} onChange={(e) => setCodigo(e.target.value)} className="surge h-11" />
        : <Input key="e" required type="email" autoComplete="email" placeholder="Seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />}
      <Button>{enviado ? 'Entrar' : 'Receber código'}</Button>
      {enviado && <Button type="button" variant="ghost" onClick={() => setEnviado(false)}>Trocar e-mail</Button>}
      <p className="text-center text-xs text-muted-foreground">Protótipo: qualquer código de 6 números entra.</p>
    </form>
  )
}
