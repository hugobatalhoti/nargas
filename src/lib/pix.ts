// Pix "copia e cola" (padrão BR Code do Banco Central) já com o valor preenchido.
const campo = (id: string, v: string) => id + String(v.length).padStart(2, '0') + v
const limpo = (t: string, max: number) => t.normalize('NFD').replace(/[^\w ]/g, '').slice(0, max).toUpperCase()

export function crc16(texto: string) {
  let crc = 0xffff
  for (const c of texto) {
    crc ^= c.charCodeAt(0) << 8
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export function pixCopiaECola(chave: string, nome: string, valorCentavos: number) {
  const base =
    campo('00', '01') +
    campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', chave.trim())) +
    campo('52', '0000') + campo('53', '986') + campo('54', (valorCentavos / 100).toFixed(2)) +
    campo('58', 'BR') + campo('59', limpo(nome, 25) || 'NARGAS') + campo('60', 'BRASIL') +
    campo('62', campo('05', '***')) + '6304'
  return base + crc16(base)
}
