// Sincroniza os quatro celulares. A tela muda na hora; o envio vai atrás e espera a internet, se precisar.
import { supabase } from './supabase'
import { diferenca, emOrdem } from './linhas'
import { novidades, outros, type Novo } from './avisos'
import { aoGravar, atual, mudar, receber, substituir, type Dados, type Pessoa, type Recebido } from './store'
import { inscreverPush } from './push'

export const nuvem = !!supabase
const FILA = 'nargas-fila'
type Fila = Record<string, string | null>
const fila = (): Fila => JSON.parse(localStorage.getItem(FILA) ?? '{}')
const guardar = (f: Fila) => localStorage.setItem(FILA, JSON.stringify(f))
const partes = (chave: string) => { const i = chave.indexOf('/'); return { colecao: chave.slice(0, i), id: chave.slice(i + 1) } }

let enviando: Promise<void> | null = null
async function enviar() {
  if (!supabase || enviando) return enviando
  enviando = (async () => {
    const f = fila(), chaves = Object.keys(f)
    if (!chaves.length) return
    const { error } = await supabase.from('estado').upsert(chaves.map((k) => ({ ...partes(k), valor: f[k] === null ? null : JSON.parse(f[k]!) })))
    if (error) return
    const agora = fila()
    for (const k of chaves) if (agora[k] === f[k]) delete agora[k]
    guardar(agora)
  })().finally(() => { enviando = null })
  await enviando
  if (Object.keys(fila()).length && navigator.onLine) setTimeout(enviar, 2000)
}

// o aviso espera o tempo do "Desfazer": se desfizer, ninguém é incomodado
const esperando = new Map<string, { n: Novo; de: Pessoa; relogio: number }>()
async function soltar(chave: string) {
  const x = esperando.get(chave)
  if (!x || !supabase) return
  esperando.delete(chave); clearTimeout(x.relogio)
  if (!x.n.vale(atual())) return
  const { tipo, titulo, texto, tela } = x.n
  await supabase.from('avisos').insert(outros(x.de).map((para) => ({ de: x.de, para, tipo, titulo, texto, tela })))
}

function minhaMudanca(antes: Dados, depois: Dados) {
  if (!supabase || !depois.eu || antes.eu !== depois.eu) return
  const f = fila()
  for (const m of diferenca(antes, depois)) f[m.chave] = m.depois ?? null
  guardar(f)
  void enviar()
  for (const n of novidades(antes, depois, depois.eu)) {
    clearTimeout(esperando.get(n.chave)?.relogio)
    esperando.set(n.chave, { n, de: depois.eu, relogio: window.setTimeout(() => soltar(n.chave), 6000) })
  }
  // lido / não lido
  for (const r of depois.recebidos) if (antes.recebidos.find((x) => x.id === r.id)?.lida !== r.lida) void supabase.from('avisos').update({ lida: r.lida }).eq('id', r.id).then()
}

const haQuanto = (iso: string) => {
  const min = Math.floor((Date.now() - +new Date(iso)) / 60000)
  return min < 1 ? 'agora' : min < 60 ? `há ${min} min` : min < 1440 ? `há ${Math.floor(min / 60)} h` : min < 2880 ? 'ontem' : `há ${Math.floor(min / 1440)} dias`
}
type Aviso = { id: string; de: Pessoa; titulo: string; texto: string; tela: Recebido['tela']; lida: boolean; criado: string }
const recebido = (a: Aviso): Recebido => ({ id: a.id, titulo: a.titulo, texto: a.texto, tela: a.tela, lida: a.lida, de: a.de, quando: haQuanto(a.criado) })

/** Traz tudo do servidor; o que ainda está na fila vence. */
async function puxar() {
  const eu = atual().eu
  if (!supabase || !eu) return
  await enviar()
  const [e, a] = await Promise.all([
    supabase.from('estado').select('colecao,id,valor').order('criado'),
    supabase.from('avisos').select('*').eq('para', eu).order('criado', { ascending: false }).limit(40),
  ])
  if (e.error || a.error) return
  const mapa = new Map(e.data.map((l) => [`${l.colecao}/${l.id}`, l.valor === null ? undefined : JSON.stringify(l.valor)]))
  for (const [k, v] of Object.entries(fila())) mapa.set(k, v ?? undefined)
  substituir(emOrdem([...mapa].map(([chave, json]) => ({ chave, json }))), a.data.map(recebido))
}

let canal: ReturnType<NonNullable<typeof supabase>['channel']> | null = null
async function ligar(eu: Pessoa) {
  if (!supabase) return
  if (atual().eu !== eu) mudar((d) => { d.eu = eu })
  await puxar()
  void inscreverPush(eu)
  if (canal) return
  canal = supabase.channel('nargas')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'estado' }, (p) => {
      const l = p.new as { colecao: string; id: string; valor: unknown }
      const chave = `${l.colecao}/${l.id}`
      if (l.colecao && !(chave in fila())) receber(chave, l.valor === null ? undefined : JSON.stringify(l.valor))
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'avisos', filter: `para=eq.${eu}` }, () => void puxar())
    .subscribe()
}

/** A pessoa dona deste e-mail, ou nada se não for do grupo. */
async function quemSou(): Promise<Pessoa | null> {
  const { data } = await supabase!.rpc('minha_pessoa')
  return (data as Pessoa | null) ?? null
}
export async function entrar(email: string, senha: string): Promise<string | null> {
  const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password: senha })
  if (error) return 'E-mail ou senha errados.'
  const eu = await quemSou()
  if (!eu) { await supabase!.auth.signOut(); return 'Este e-mail não é do grupo.' }
  await ligar(eu)
  return null
}
export async function sair() {
  await enviar()
  if (canal) { await supabase?.removeChannel(canal); canal = null }
  const reg = await navigator.serviceWorker?.getRegistration()
  const inscricao = await reg?.pushManager?.getSubscription()
  // este aparelho para de receber os avisos de quem saiu
  if (inscricao) { await supabase?.from('push_inscricoes').delete().eq('endpoint', inscricao.endpoint); await inscricao.unsubscribe() }
  await supabase?.auth.signOut()
  mudar((d) => { d.eu = null })
}
export const trocarSenha = async (senha: string) => !(await supabase!.auth.updateUser({ password: senha })).error
export const testarAviso = async (eu: Pessoa) => !(await supabase!.from('avisos').insert({ de: eu, para: eu, tipo: 'teste', titulo: 'Nargas no seu celular', texto: 'As notificações estão chegando.', tela: 'inicio' })).error

export function iniciarNuvem() {
  if (!supabase) return
  aoGravar(minhaMudanca)
  void supabase.auth.getSession().then(async ({ data }) => {
    const eu = data.session ? await quemSou().catch(() => atual().eu) : null
    if (eu) await ligar(eu)
    else if (!data.session && atual().eu) mudar((d) => { d.eu = null })
  })
  addEventListener('online', () => void puxar())
  document.addEventListener('visibilitychange', () => {
    // o iPhone derruba a conexão com o app em segundo plano
    if (document.visibilityState === 'visible') void puxar()
    else { for (const k of [...esperando.keys()]) void soltar(k); void enviar() }
  })
}
