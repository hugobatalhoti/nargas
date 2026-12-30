import { Drama, Hand, Layers, Spade, Timer, VenetianMask, type LucideIcon } from 'lucide-react'

/** Cada jogo tem a sua mesa e a sua colinha. Regras do jeito mais comum. */
export const JOGOS: Record<string, { nome: string; icone: LucideIcon; resumo: string; regras: string[] }> = {
  truco: { nome: 'Truco', icone: Spade, resumo: 'Placar, vira e sinais', regras: [] },
  impostor: { nome: 'Impostor', icone: VenetianMask, resumo: 'Passe o celular e descubra quem mente', regras: ['Todos veem o tema. Três veem a palavra, um é o impostor.', 'Cada um dá uma dica curta.', 'Votem em quem é o impostor.', 'Se escapar, o ponto é dele. Se for pego, é dos outros três.'] },
  mimica: { nome: 'Mímica', icone: Drama, resumo: 'Palavra sorteada e 1 minuto', regras: ['Uma dupla por vez, sem falar.', 'O parceiro tem 1 minuto para acertar.', 'Acertou, ponto da dupla. Errou, ponto da outra.'] },
  stop: { nome: 'Stop', icone: Timer, resumo: 'Sorteia a letra e marca o tempo', regras: ['Cada um anota no papel.', 'Quem terminar grita "Stop".', 'Resposta única vale 10, repetida vale 5.'] },
  eununca: { nome: 'Eu nunca', icone: Hand, resumo: 'Frases e quem mais bebeu', regras: ['Leiam a frase em voz alta.', 'Quem já fez, bebe.', 'Toquem em quem bebeu para contar.'] },
  uno: { nome: 'Uno', icone: Layers, resumo: 'Baralho de vocês, placar aqui', regras: ['Cada um começa com 7 cartas.', 'Jogue a mesma cor, número ou símbolo.', 'Faltando uma carta, grite "Uno". Esqueceu, compra 2.', 'O +4 só vale se você não tiver a cor da vez.', 'Vence quem ficar sem cartas.'] },
}
