/** Cores da capa do perfil. A cor do app é uma só (azul) e mora no index.css. */
export const CAPAS = {
  azul: ['Azul', '#2f7dff'], laranja: ['Laranja', '#ff7a14'], verde: ['Verde', '#12dd77'], rosa: ['Rosa', '#ff2e7e'],
  amarelo: ['Amarelo', '#ffc400'], vermelho: ['Vermelho', '#ff3b30'], ciano: ['Ciano', '#00d5ee'], grafite: ['Grafite', '#44474f'],
} as const
export type Capa = keyof typeof CAPAS
