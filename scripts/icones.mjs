// gera os ícones da tela de início a partir do logo (fundo até a borda: o aparelho arredonda)
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
const svg = readFileSync('public/logo.svg', 'utf8').replace('rx="12"', 'rx="0"')
const n = await chromium.launch({ channel: 'msedge' }), p = await n.newPage()
for (const [nome, t] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
  await p.setViewportSize({ width: t, height: t })
  await p.setContent(`<body style="margin:0">${svg.replace('<svg', `<svg width="${t}" height="${t}"`)}</body>`)
  writeFileSync(`public/${nome}.png`, await p.screenshot())
}
await n.close()
