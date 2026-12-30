// Percorre o app no tamanho do iPhone 14, usa os fluxos e mede tudo em múltiplos de 4.
// Uso: node scripts/teste.mjs <pasta-dos-prints>
import { chromium } from 'playwright-core'
const saida = process.argv[2] ?? '.', base = 'http://localhost:5300/'
const nav = await chromium.launch({ channel: 'msedge' })
const erros = [], ruins = new Set()
const ctx = await nav.newContext({ viewport: { width: 390, height: 796 }, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'] })
const p = await ctx.newPage()
p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()))
p.setDefaultTimeout(8000)
const olhar = async (nome) => {
  await p.waitForTimeout(700)
  for (const x of await p.evaluate(() => {
    const r = [], ruim = (v) => /px$/.test(v) && Math.abs(parseFloat(v) / 4 - Math.round(parseFloat(v) / 4)) > 0.02
    for (const e of document.querySelectorAll('body *')) {
      if (!e.getClientRects().length || e.closest('.sr-only, [data-sonner-toaster]') || (e.closest('svg') && e.tagName !== 'svg')) continue
      const c = getComputedStyle(e), cls = String(e.getAttribute('class') ?? ''), nome = `${e.tagName.toLowerCase()} ${cls.slice(0, 80)}`
      if (c.margin === '-1px' || (c.position === 'absolute' && e.offsetWidth <= 1)) continue
      const ver = (k, v = c[k]) => ruim(v) && r.push(`${k} ${v} · ${nome}`)
      if (e.tagName !== 'svg') {
        if ([...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { ver('fontSize'); ver('lineHeight') }
        for (const l of ['Top', 'Right', 'Bottom', 'Left']) { ver(`padding${l}`); if (!/m[xtblry]?-auto/.test(cls)) ver(`margin${l}`) }
        ver('rowGap'); ver('columnGap'); if (parseFloat(c.borderTopLeftRadius) < 100) ver('borderTopLeftRadius')
      }
      if (e.tagName === 'svg' || e.matches('button, input, textarea')) ver('altura', `${e.offsetHeight ?? e.getBoundingClientRect().height}px`)
      if (c.boxShadow !== 'none' && /(\d+px\s+){2}[1-9]/.test(c.boxShadow) && !/ 0px 0px 0px /.test(c.boxShadow)) r.push(`sombra ${c.boxShadow} · ${nome}`)
    }
    if (document.documentElement.scrollWidth > innerWidth) r.push('rolagem lateral')
    return r
  })) ruins.add(`${nome}: ${x}`)
  for (const x of await p.evaluate(() => {
    const r = [], pintado = (c) => c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.boxShadow !== 'none'
    for (const e of document.querySelectorAll('body *')) {
      const c = getComputedStyle(e), ri = parseFloat(c.borderTopLeftRadius)
      if (!e.getClientRects().length || !ri || ri >= 100 || !pintado(c) || e.closest('[data-sonner-toaster]')) continue
      let pai = e.parentElement
      while (pai && !(parseFloat(getComputedStyle(pai).borderTopLeftRadius) && pintado(getComputedStyle(pai)))) pai = pai.parentElement
      if (!pai) continue
      const a = e.getBoundingClientRect(), b = pai.getBoundingClientRect(), ro = parseFloat(getComputedStyle(pai).borderTopLeftRadius)
      const dx = Math.round(a.left - b.left), dy = Math.round(a.top - b.top), m = Math.min(dx, dy)
      if (Math.max(dx, dy) < ro && ri !== Math.max(0, ro - m)) r.push('raio ' + ri + ', esperado ' + (ro - m) + ' (' + ro + ' - ' + m + ') · ' + String(e.className).slice(0, 60))
    }
    return r
  })) ruins.add(nome + ': ' + x)
  for (const h of await p.evaluate(() => [...document.querySelectorAll('[data-slot=button]')].filter((e) => e.offsetParent && !e.className.includes('flex-col') && !e.className.includes('text-xl')).map((e) => `${e.offsetHeight} ${e.textContent.trim().slice(0, 16)}`))) if (!/^(44|32) /.test(h)) ruins.add(`${nome}: botão fora do padrão ${h}`)
  await p.screenshot({ path: `${saida}/${nome}.png` })
}
const bt = (n) => p.getByRole('button', { name: n, exact: true })
const aba = (n) => p.getByRole('tab', { name: n, exact: true })
const fecharFolha = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(700) }

const abrir = async (r) => { await p.goto(base + '#' + r); await p.waitForTimeout(700) }
const ver = (rotulo, valor) => console.log(rotulo + ':', valor)
await p.goto(base); await p.getByPlaceholder('Seu e-mail').fill('hugo@exemplo.com'); await bt('Receber código').click()
await p.getByPlaceholder('Código de 6 números').fill('123456'); await bt('Entrar').click(); await olhar('01-inicio')
await bt('Marcar rolê').click(); await olhar('02-marcar')
ver('local escondido antes de escolher', await p.getByText('Casa de quem', { exact: true }).count() === 0)
await p.getByRole('button', { name: 'Escolher' }).click(); await olhar('03-oque'); await bt('Jantar fora').click(); await olhar('04-jantar')
ver('jantar pede Local', await p.getByPlaceholder('Qual restaurante?').count())
await bt('Jantar fora').click(); await bt('Narga').click(); await p.getByRole('button', { name: 'Escolher' }).click(); await olhar('05-casas')
ver('casas oferecidas', await p.getByRole('dialog').last().getByRole('button').allInnerTexts())
await bt('Casa da Bruna').click(); await p.waitForTimeout(500); await bt('Propor').click(); await p.waitForTimeout(3200); await olhar('06-proposto')
await p.getByRole('button', { name: /rolês marcados|^Narga/ }).first().click(); await p.waitForTimeout(600); await olhar('07-noite'); await p.keyboard.press('Escape'); await p.waitForTimeout(700)
await abrir('contas'); await olhar('08-acerto'); await aba('Extrato').click(); await olhar('09-extrato')
await abrir('roch'); await olhar('10-roch'); await bt('Registrar uso').click(); await olhar('10b-uso'); await bt('Dar baixa').click(); await olhar('11-vez-passou')
ver('vez', await p.getByText('Quem prepara o próximo').locator('..').innerText())
await abrir('comida'); await olhar('12-comida'); await aba('Fazer em casa').click(); await p.getByText('Pizza de frigideira').click(); await olhar('13-receita'); await p.getByRole('button', { name: /Pôr na lista/ }).click(); await olhar('14-lista')
for (const n of ['Carvão', 'Massa', 'Queijo']) await p.getByRole('checkbox', { name: n }).click()
await p.getByLabel('Preço de Carvão').fill('30'); await p.getByLabel('Preço de Massa').fill('12,50'); await p.getByLabel('Preço de Queijo').fill('18.90'); await olhar('15-lista-marcada')
const c = await p.getByRole('checkbox', { name: 'Calabresa' }).boundingBox()
await p.mouse.move(c.x + 200, c.y + 24); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y + 24, { steps: 8 }); await p.mouse.up(); await olhar('15b-arrastado')
ver('arrastar não apaga sozinho', await p.getByRole('checkbox').count() === 4)
await p.getByRole('button', { name: /^Finalizar/ }).click(); await olhar('16-finalizar'); await bt('Lançar nas contas').click(); await p.waitForTimeout(900)
ver('sobrou na lista (só a calabresa)', await p.getByRole('checkbox').count())
await abrir('roch'); ver('carvão no estoque', await p.getByRole('button', { name: /Carvão/ }).first().innerText())
await abrir('contas'); await aba('Extrato').click(); ver('compra de 61,40 no extrato', await p.getByText('R$ 61,40').count())
await abrir('comida'); await aba('Pedir').click(); await p.getByText('Novo lugar').click(); await p.getByPlaceholder('Pizzaria').fill('Sushi'); await bt('Salvar').click(); await p.waitForTimeout(700)
await bt('Sortear').click(); await p.waitForTimeout(3000); await olhar('17-sorteio'); await bt('Fechou').click()
await abrir('jogos'); await olhar('18-jogos'); await bt('Truco Placar, vira e sinais').click(); await p.waitForTimeout(700); await bt('Sortear duplas').click(); await p.waitForTimeout(4500); await olhar('19-duplas')
const comecar = async () => { await bt('Começar partida').click(); await p.waitForTimeout(500) }
for (const [id, passos] of [
  ['uno', async () => { await olhar('59-inicio-uno'); await comecar(); for (let i = 0; i < 5; i++) { await bt(i % 2 ? '+1 Allan' : '+1 Hugo').click(); await p.waitForTimeout(200) } await p.waitForTimeout(2500); ver('uno: partida fechou', await p.getByText('Levou a melhor').count()) }],
  ['stop', async () => { await comecar(); await bt('Sortear letra').click(); await p.waitForTimeout(1200); await bt('Stop!').click(); await olhar('60-stop'); await bt('+1 Bruna').click() }],
  ['impostor', async () => { await comecar(); await bt('Começar rodada').click(); for (let i = 0; i < 4; i++) { await bt('Ver minha carta').click(); if (!i) await olhar('61-carta'); await bt('Esconder e passar').click() } await bt('Revelar o impostor').click(); await olhar('62-revelado'); await bt('Pegamos').click() }],
  ['mimica', async () => { await comecar(); await bt('Ver a palavra').click(); await bt('Começar 1 minuto').click(); await p.waitForTimeout(1500); await olhar('63-mimica'); await bt('Acertou').click() }],
  ['eununca', async () => { await comecar(); await bt('+1 Bruna').click(); await bt('+1 Allan').click(); await bt('Próxima frase').click(); ver('eu nunca: rodada', await p.getByText(/Rodada/).innerText()); await bt('Desfazer').last().click() }],
]) { await abrir('jogo/' + id); await passos(); await p.waitForTimeout(800); await olhar('64-' + id) }
await abrir('jogos'); await aba('Ranking').click(); await olhar('20-ranking')
await abrir('perfil/aparencia'); await olhar('21-aparencia')
await abrir('perfil'); await olhar('22-perfil'); await abrir('avisos'); await olhar('23-avisos')
await abrir('contas'); await bt('Lançar gasto').click(); await olhar('24-gasto'); await p.getByRole('tab', { name: 'Narguilé' }).click(); await p.getByRole('button', { name: 'Escolher' }).click(); await olhar('25-oque-foi')
await bt('Carvão').click(); await bt('Essência').click(); await bt('Pronto').click(); await p.waitForTimeout(600); await p.getByRole('button', { name: 'Hoje' }).click(); await olhar('26-quando-gasto'); await bt('Ontem').click(); await bt('Pronto').click(); await p.waitForTimeout(600)
await p.getByPlaceholder('0,00').fill('40'); await olhar('27-gasto-cheio'); await bt('Salvar gasto').click(); await p.waitForTimeout(700); await aba('Extrato').click()
ver('gasto com título curto e data de ontem', await p.getByText('Narguilé', { exact: true }).count() + ' / ' + await p.getByText(/Ontem · /).count())
await abrir('roch'); await bt('Adicionar').click(); await olhar('28-adicionar'); await p.getByRole('button', { name: 'Escolher' }).click(); await bt('Piteira').click(); await p.waitForTimeout(500); await bt('Salvar').click(); await p.waitForTimeout(700)
ver('piteira no estoque', await p.getByText('Piteira').count())
await abrir('comida'); await aba('Fazer em casa').click(); await p.getByText('Pizza de frigideira').click(); await olhar('29-receita')
await p.keyboard.press('Escape'); await p.waitForTimeout(600)
await abrir('jogo/truco'); await bt('Começar partida').click(); await p.waitForTimeout(900); await olhar('31-truco')
await bt('Escolher o vira').click(); await olhar('32-vira'); await aba('A').click(); await p.waitForTimeout(700); await olhar('33-truco-vira')
await bt('Truco!').click(); await olhar('34a-truco-pedido'); await bt('+3 Hugo e Cecília').click(); await olhar('34-truco-placar')
ver('sinais começam fechados', !(await p.getByText('Piscar um olho').isVisible())); await bt('Sinais').click(); await p.waitForTimeout(700); await olhar('35-truco-sinais'); await p.keyboard.press('Escape'); await p.waitForTimeout(700)
for (let i = 0; i < 3; i++) { await bt('Truco!').click(); await bt('+3 Hugo e Cecília').click(); await p.waitForTimeout(400) }
await p.waitForTimeout(3200); await olhar('36-venceu'); ver('partida vencida', await p.getByText('O amor venceu').count())
await abrir('inicio'); await olhar('37-antes-vou'); await aba('Não vou').first().click(); await p.waitForTimeout(700); await olhar('38-nao-vou')
ver('cartão sumiu depois do Não vou', await aba('Não vou').count())
await bt('Desfazer').click(); await p.waitForTimeout(700); ver('voltou com o Desfazer', await aba('Não vou').count())
await aba('Vou').first().click(); await p.waitForTimeout(3000); ver('cartão sumiu depois do Vou', await aba('Vou').count()); await olhar('39-vou')
await abrir('lista'); await bt('Adicionar item').count(); for (const n of ['Cerveja', 'Desodorante']) { await p.getByPlaceholder('Adicionar item').fill(n); await p.keyboard.press('Enter') }
for (const n of ['Cerveja', 'Desodorante']) await p.getByRole('checkbox', { name: n }).click()
await p.getByLabel('Preço de Cerveja').fill('20'); await p.getByLabel('Preço de Desodorante').fill('15'); await p.getByRole('button', { name: /^Finalizar/ }).click(); await p.waitForTimeout(600)
await aba('Tem coisa de um só').click(); await p.getByRole('group').nth(0).getByRole('button', { name: 'Allan' }).click(); await p.getByRole('group').nth(1).getByRole('button', { name: 'Bruna' }).click(); await olhar('40-separar')
await bt('Item fora da lista').click(); await p.getByLabel('Nome do item').fill('Chocolate'); await p.getByLabel('Valor do item').fill('10'); await olhar('41-fora')
await bt('Lançar nas contas').click(); await p.waitForTimeout(900); await abrir('contas'); await aba('Extrato').click(); await olhar('42-extrato')
ver('itens pessoais separados', await p.getByText(/^Só (Allan|Bruna|Hugo)$/).count())
await p.reload(); await p.waitForTimeout(1500); await abrir('inicio'); ver('F5 reabre o Vou / Não vou', await aba('Não vou').count()); await olhar('43-inicio-alertas')
await abrir('contas'); await aba('Acerto').click(); await bt('Pagar no próximo rolê').click(); await p.waitForTimeout(600); await olhar('44-abater')
await bt('Já pagamos').click(); await p.waitForTimeout(600); await p.getByRole('dialog').locator('input').fill('10'); await olhar('45-parte'); await bt('Registrar').click(); await p.waitForTimeout(700)
ver('aviso da parte', await p.getByText(/^Pago R/).innerText())
const devem = await p.getByText(/zera tudo/).innerText(); ver('antes de abater', devem)
await bt('Lançar gasto').click(); await p.getByPlaceholder('0,00').fill('40'); await p.getByRole('tab', { name: 'Outro' }).click(); await p.getByPlaceholder('Escreva aqui').fill('Lanche do rolê')
const quem = await p.getByText(/^Allan e Bruna devem$/).count(); for (const n of quem ? ['Allan', 'Hugo'] : []) await p.getByRole('dialog').getByRole('button', { name: n, exact: true }).click()
await bt('Salvar gasto').click(); await p.waitForTimeout(700); ver('aviso do abate', await p.getByText(/^Abateu|^Gasto lançado/).innerText()); await olhar('46-abatido')
await aba('Extrato').click(); await p.getByText('Lanche do rolê').click(); await olhar('47-detalhe'); await p.keyboard.press('Escape'); await p.waitForTimeout(600)
await abrir('inicio'); await bt('Marcar rolê').click(); await p.waitForTimeout(600); await p.getByRole('button', { name: 'Escolher' }).click(); await bt('Piscina').click(); await p.waitForTimeout(600); ver('piscina só na Bruna', await p.getByText('só lá tem piscina').count()); await olhar('48-piscina'); await p.keyboard.press('Escape'); await p.waitForTimeout(700)
await abrir('avisos'); await olhar('49-avisos')
await abrir('contas'); await aba('Extrato').click(); await p.getByText('Mercado', { exact: true }).first().click(); await olhar('50-detalhe-mercado'); await p.keyboard.press('Escape'); await p.waitForTimeout(600)
await abrir('inicio'); await bt('Marcar rolê').click(); await p.getByRole('button', { name: 'Escolher' }).click(); await bt('Narga').click(); await p.getByRole('button', { name: 'Escolher' }).click(); await bt('Casa do Hugo').click(); await p.waitForTimeout(500); await bt('Propor').click(); await p.waitForTimeout(3200)
const varios = p.getByRole('button', { name: /rolês marcados/ }); if (await varios.count()) { await varios.click(); await p.waitForTimeout(700); await p.getByRole('dialog').getByRole('button', { name: /Casa do Hugo/ }).last().click() } else await p.getByRole('button', { name: /Casa do Hugo/ }).first().click(); await p.waitForTimeout(900); await olhar('65-noite')
await bt('Editar rolê').click(); await p.waitForTimeout(700); await olhar('66-editar'); await bt('Salvar').click(); await p.waitForTimeout(800); ver('rolê editado', await p.getByText('Rolê atualizado').count())
ver('botão de tema', await (async () => { await abrir('inicio'); return bt('Trocar tema').count() })())
await nav.close()
console.log('erros:', erros.length ? erros : 'nenhum')
console.log(ruins.size ? [...ruins].slice(0, 40).join('\n') : 'tudo em múltiplos de 4, raios concêntricos, botões 44/32, sem sombra')
