import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
export const uid = () => Math.random().toString(36).slice(2, 10)
export const reais = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
// aceita "12,50", "1.250,00" e "12.50"
export const centavos = (texto: string) => {
  const t = texto.replace(/[^\d.,]/g, '')
  const n = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /\.\d{1,2}$/.test(t) ? t : t.replace(/\./g, '')
  return Math.round(Number(n) * 100) || 0
}
export const hoje = () => new Date().toLocaleDateString('en-CA')
export const dia = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')
