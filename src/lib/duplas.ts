import { CASAIS, type Pessoa } from '@/lib/store'

export const DUPLAS = {
  casais: { nome: 'Casais', times: CASAIS as Pessoa[][] },
  generos: { nome: 'M × F', times: [['hugo', 'alan'], ['cecilia', 'bruna']] as Pessoa[][] },
  trocado: { nome: 'Trocado', times: [['hugo', 'bruna'], ['alan', 'cecilia']] as Pessoa[][] },
}
export type Dupla = keyof typeof DUPLAS
