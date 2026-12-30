// Notificações e abertura sem internet.
const CACHE = 'nargas-1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
// sempre a versão mais nova; o guardado só serve quando a internet falha
self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return
  e.respondWith(fetch(r).then((resposta) => {
    if (resposta.ok) { const copia = resposta.clone(); caches.open(CACHE).then((c) => c.put(r, copia)) }
    return resposta
  }).catch(() => caches.match(r, { ignoreSearch: true }).then((x) => x || caches.match(self.registration.scope))))
})
self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : {}
  e.waitUntil(self.registration.showNotification(d.title || 'Nargas', { body: d.body || '', icon: 'icon-192.png', tag: d.tag, data: { tela: d.tela || 'inicio' } }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const alvo = new URL('#' + e.notification.data.tela, self.registration.scope).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
    const j = janelas[0]
    if (!j) return self.clients.openWindow(alvo)
    j.navigate(alvo).catch(() => {})
    return j.focus()
  }))
})
