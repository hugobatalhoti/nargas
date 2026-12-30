import { supabase } from './supabase'
import type { Pessoa } from './store'

const CHAVE_PUBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined
/** instalar = iPhone fora do app da tela de início, onde o push não existe (iOS 16.4+). */
export type EstadoPush = 'indisponivel' | 'instalar' | 'pedir' | 'ativo' | 'negado'

const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent)
const instalado = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

export function estadoPush(): EstadoPush {
  if (!supabase || !CHAVE_PUBLICA) return 'indisponivel'
  if (ehIos() && !instalado()) return 'instalar'
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return 'indisponivel'
  return Notification.permission === 'denied' ? 'negado' : Notification.permission === 'granted' ? 'ativo' : 'pedir'
}
const paraBytes = (b64: string) => Uint8Array.from(atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export async function inscreverPush(eu: Pessoa) {
  if (!supabase || estadoPush() !== 'ativo') return
  const reg = await navigator.serviceWorker.ready
  const s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: paraBytes(CHAVE_PUBLICA!) }))
  const { endpoint, keys } = s.toJSON()
  await supabase.from('push_inscricoes').upsert({ endpoint, pessoa: eu, p256dh: keys!.p256dh, auth: keys!.auth })
}
/** Chamado por um toque: o iPhone só pergunta assim. */
export async function ativarPush(eu: Pessoa): Promise<EstadoPush> {
  if (estadoPush() === 'pedir') await Notification.requestPermission()
  await inscreverPush(eu).catch(() => {})
  return estadoPush()
}
