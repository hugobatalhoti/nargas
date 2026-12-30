// Chamada a cada aviso novo: manda a notificação para os aparelhos de quem vai receber,
// respeitando o que a pessoa ligou ou desligou no perfil (por padrão, tudo ligado).
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (req) => {
  // só o gatilho do banco conhece este segredo: ninguém de fora dispara notificação
  if (req.headers.get('x-segredo') !== Deno.env.get('HOOK_SECRET')) return new Response('não autorizado', { status: 401 })
  const { record: a } = await req.json().catch(() => ({ record: null }))
  if (!a?.para) return new Response('sem destinatário')
  const banco = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  if (a.tipo !== 'teste') {
    const { data } = await banco.from('estado').select('valor').eq('colecao', 'preferencias').eq('id', a.para).maybeSingle()
    if (data?.valor?.[a.tipo] === false) return new Response('desligado no perfil')
  }
  const { data: aparelhos } = await banco.from('push_inscricoes').select('endpoint, p256dh, auth').eq('pessoa', a.para)
  webpush.setVapidDetails('https://hugobatalhoti.com.br/nargas/', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!)
  const carga = JSON.stringify({ title: a.titulo, body: a.texto, tela: a.tela, tag: a.id })
  const r = await Promise.all((aparelhos ?? []).map(async (x) => {
    try {
      await webpush.sendNotification({ endpoint: x.endpoint, keys: { p256dh: x.p256dh, auth: x.auth } }, carga, { TTL: 86400, urgency: 'high' })
      return 'ok'
    } catch (e) {
      // app removido ou permissão retirada
      if (e?.statusCode === 404 || e?.statusCode === 410) await banco.from('push_inscricoes').delete().eq('endpoint', x.endpoint)
      return `erro ${e?.statusCode ?? ''}`
    }
  }))
  return Response.json(r)
})
