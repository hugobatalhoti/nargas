import { Beef, Clapperboard, Flame, Mountain, PartyPopper, Plane, UtensilsCrossed, Waves } from 'lucide-react'

// onde: o que perguntar sobre o lugar. "casas" abre as duas casas; o resto é texto.
export const ATIVIDADES = [
  { nome: 'Narga', icone: Flame, onde: 'casas', rotulo: 'Casa de quem', dica: '' },
  { nome: 'Jantar fora', icone: UtensilsCrossed, onde: 'texto', rotulo: 'Local', dica: 'Qual restaurante?' },
  { nome: 'Churrasco', icone: Beef, onde: 'texto', rotulo: 'Local', dica: 'Onde vai ser?' },
  { nome: 'Filme', icone: Clapperboard, onde: 'texto', rotulo: 'Casa de quem', dica: 'Onde vamos assistir?' },
  { nome: 'Piscina', icone: Waves, onde: 'fixo', rotulo: 'Casa de quem', dica: 'Casa da Bruna' }, // só lá tem piscina
  { nome: 'Cachoeira', icone: Mountain, onde: 'texto', rotulo: 'Local', dica: 'Qual cachoeira?' },
  { nome: 'Viagem', icone: Plane, onde: 'texto', rotulo: 'Destino', dica: 'Para onde?' },
  { nome: 'Outro', icone: PartyPopper, onde: 'texto', rotulo: 'Local', dica: 'Onde vai ser?' },
] as const
export const CASAS = ['Casa do Hugo', 'Casa da Bruna']
export const iconeDe = (titulo: string) => ATIVIDADES.find((a) => a.nome === titulo)?.icone ?? PartyPopper
