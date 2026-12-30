// Truco paulista, do mais fraco para o mais forte.
export const CARTAS = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3']
export const NAIPES = [
  { simbolo: '♣', nome: 'Zap', vermelho: false },
  { simbolo: '♥', nome: 'Copas', vermelho: true },
  { simbolo: '♠', nome: 'Espadilha', vermelho: false },
  { simbolo: '♦', nome: 'Pica-fumo', vermelho: true },
]
export const manilha = (vira: string) => CARTAS[(CARTAS.indexOf(vira) + 1) % CARTAS.length]
/** As outras cartas, da maior para a menor. */
export const comuns = (vira: string) => [...CARTAS].reverse().filter((c) => c !== manilha(vira))

/** Os sinais mais usados. */
export const SINAIS = { Zap: 'Piscar um olho', Copas: 'Levantar as sobrancelhas', Espadilha: 'Mostrar a ponta da língua', 'Pica-fumo': 'Encher a bochecha', 'Três': 'Entortar a boca' }
