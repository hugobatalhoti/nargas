// Dois celulares contra um servidor de mentira: o que um faz tem de chegar no outro.
// Rodar com: VITE_SUPABASE_URL=http://falso.local VITE_SUPABASE_ANON_KEY=x npx vite --port 5399
import { chromium } from 'playwright-core'
const estado = new Map(), avisos = [], erros = []
let relogio = 0
for (const [id, nome, qtd, avisa] of [['carvao', 'Carvão', 8, 4], ['essencia', 'Essência', 5, 1], ['papel', 'Papel alumínio', 6, 2]]) estado.set(`estoque/${id}`, { colecao: 'estoque', id, valor: { id, nome, qtd, avisa }, criado: relogio++ })
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const n = await chromium.launch({ channel: 'msedge' })
async function celular(pessoa) {
  const c = await n.newContext({ viewport: { width: 390, height: 796 } }), p = await c.newPage()
  p.on('pageerror', (e) => erros.push(`${pessoa}: ${e.message}`))
  await c.route('http://falso.local/**', async (r) => {
    const q = r.request(), u = new URL(q.url()), m = q.method(), corpo = q.postData() ? q.postDataJSON() : null
    const dar = (body, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, body: JSON.stringify(body) })
    if (m === 'OPTIONS') return dar({})
    if (u.pathname.endsWith('/token')) return dar({ access_token: `${b64({ alg: 'HS256' })}.${b64({ sub: pessoa, email: `${pessoa}@x.com`, exp: 4e9 })}.a`, refresh_token: 'r', expires_in: 3600, expires_at: 4e9, token_type: 'bearer', user: { id: pessoa, email: `${pessoa}@x.com` } })
    if (u.pathname.endsWith('/minha_pessoa')) return dar(pessoa)
    if (u.pathname.endsWith('/estado')) {
      if (m === 'GET') return dar([...estado.values()].sort((a, b) => a.criado - b.criado))
      for (const l of [].concat(corpo)) { const k = `${l.colecao}/${l.id}`; estado.set(k, { criado: relogio++, ...estado.get(k), ...l }) }
      return dar([], 201)
    }
    if (u.pathname.endsWith('/avisos')) {
      if (m === 'GET') return dar(avisos.filter((a) => a.para === pessoa).reverse())
      if (m === 'POST') for (const a of [].concat(corpo)) avisos.push({ id: `a${relogio++}`, lida: false, criado: new Date().toISOString(), ...a })
      if (m === 'PATCH') Object.assign(avisos.find((a) => a.id === u.searchParams.get('id').slice(3)), corpo)
      return dar([], 201)
    }
    return dar([])
  })
  await p.goto('http://localhost:5399/')
  await p.getByPlaceholder('Seu e-mail').fill(`${pessoa}@x.com`); await p.getByPlaceholder('Senha').fill('segredo123'); await p.getByRole('button', { name: 'Entrar' }).click()
  await p.waitForTimeout(1200)
  return p
}
const abrir = async (p, h) => { await p.goto('http://localhost:5399/#' + h); await p.reload(); await p.waitForTimeout(1500) }
const ver = (o, v) => console.log(o + ':', v)
const hugo = await celular('hugo'), allan = await celular('alan')

await hugo.getByRole('button', { name: 'Marcar rolê' }).click(); await hugo.waitForTimeout(700)
await hugo.getByRole('dialog').locator('button').filter({ hasText: /Escolher|Selecion|Toque/ }).first().click({ timeout: 3000 }).catch(async () => { const d = hugo.getByRole('dialog'); console.log('botões do formulário:', await d.locator('button').allInnerTexts()) }); await hugo.waitForTimeout(700); await hugo.getByRole('button', { name: 'Narga', exact: true }).last().click(); await hugo.waitForTimeout(900); await hugo.getByRole('button', { name: 'Propor' }).click(); await hugo.waitForTimeout(8000)
ver('rolê no servidor', [...estado.keys()].filter((k) => k.startsWith('roles/') || k.startsWith('respostas/')).length)
ver('avisos criados', avisos.map((a) => `${a.para}:${a.titulo}`).join(' | '))
ver('título/descrição', avisos[0] && `${avisos[0].titulo} / ${avisos[0].texto}`)
await abrir(allan, 'inicio'); ver('Allan vê o rolê', await allan.getByRole('tab', { name: 'Vou', exact: true }).count())
await allan.getByRole('tab', { name: 'Vou', exact: true }).click(); await allan.waitForTimeout(2500)
await abrir(hugo, 'inicio'); ver('Hugo vê a presença do Allan', await hugo.evaluate(() => JSON.parse(localStorage.getItem('nargas-nuvem')).roles[0].respostas))

await abrir(allan, 'perfil/dados'); await allan.getByRole('textbox').first().fill('Allan Teste'); await allan.waitForTimeout(1500)
await abrir(hugo, 'jogos'); await hugo.getByRole('tab', { name: 'Ranking' }).click(); await hugo.waitForTimeout(600); ver('Hugo vê o nome novo', await hugo.getByText('Allan Teste').count() > 0)

// desfazer não passa por cima do que o outro fez
await abrir(hugo, 'roch'); await hugo.getByRole('button', { name: 'Passar a vez' }).click(); await hugo.waitForTimeout(500)
await hugo.getByRole('button', { name: 'Desfazer' }).click(); await hugo.waitForTimeout(1000); ver('vez depois do desfazer', estado.get('geral/vez')?.valor)
ver('rolê continua', [...estado.values()].some((l) => l.colecao === 'roles' && l.valor))

await abrir(allan, 'avisos'); ver('Allan tem avisos', await allan.locator('.card').count())
ver('erros', erros.join(' | ') || 'nenhum'); await n.close()
