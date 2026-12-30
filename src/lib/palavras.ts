export const PALAVRAS: Record<string, string[]> = {
  Comida: ['Pizza', 'Hambúrguer', 'Sushi', 'Brigadeiro', 'Coxinha', 'Açaí', 'Lasanha', 'Churrasco', 'Pastel', 'Sorvete', 'Feijoada', 'Pipoca'],
  Lugar: ['Praia', 'Cinema', 'Hospital', 'Academia', 'Aeroporto', 'Cachoeira', 'Mercado', 'Igreja', 'Escola', 'Posto de gasolina', 'Balada', 'Zoológico'],
  Animal: ['Girafa', 'Capivara', 'Pinguim', 'Tubarão', 'Coruja', 'Macaco', 'Elefante', 'Jacaré', 'Polvo', 'Preguiça', 'Galinha', 'Morcego'],
  Objeto: ['Guarda-chuva', 'Controle remoto', 'Travesseiro', 'Escada', 'Ventilador', 'Chinelo', 'Tesoura', 'Panela', 'Mochila', 'Espelho', 'Liquidificador', 'Vela'],
  'Profissão': ['Bombeiro', 'Dentista', 'Palhaço', 'Professor', 'Cozinheiro', 'Piloto', 'Cabeleireiro', 'Mecânico', 'Veterinário', 'Juiz', 'Fotógrafo', 'Garçom'],
}
export const MIMICAS = ['Escovar os dentes', 'Surfar', 'Fazer pizza', 'Pescar', 'Dirigir um ônibus', 'Homem-Aranha', 'Galinha', 'Tirar uma selfie', 'Trocar fralda', 'Jogar boliche', 'Acender o narguilé', 'Pedir truco', 'Passar roupa', 'Astronauta', 'Sereia', 'Tocar bateria', 'Lavar o cachorro', 'Zumbi', 'Fazer yoga', 'Andar de salto', 'Pintar a parede', 'Robô', 'Pular corda', 'Titanic', 'Matar um pernilongo', 'Ligar o carro', 'Cortar cabelo', 'Montar uma barraca', 'Comer algo muito azedo', 'Estátua da Liberdade']
export const EU_NUNCA = ['fingi que entendi uma regra de jogo', 'dormi no meio de um filme no rolê', 'mandei mensagem para a pessoa errada', 'esqueci o aniversário de alguém próximo', 'menti que já estava chegando', 'roubei no baralho', 'chorei com propaganda', 'comi algo que caiu no chão', 'fingi que não vi alguém na rua', 'cantei uma música inteira com a letra errada', 'deixei o carvão cair', 'saí sem pagar minha parte', 'stalkeei alguém e curti sem querer', 'ri em momento sério', 'dormi sem tomar banho depois do rolê', 'usei a roupa de outra pessoa', 'queimei o arroz', 'perdi a chave de casa', 'falei sozinho no mercado', 'inventei desculpa para não sair', 'pedi comida e fingi que fiz', 'tropecei na frente de todo mundo', 'esqueci onde estacionei', 'fiquei com ciúme de um amigo']

const usadas = new Set<string>()
/** Sorteia sem repetir até a lista acabar. O sorteio usa o gerador seguro do navegador. */
export const aoAcaso = <T>(lista: readonly T[]) => lista[crypto.getRandomValues(new Uint32Array(1))[0] % lista.length]
export function semRepetir(lista: string[]) {
  let livres = lista.filter((x) => !usadas.has(x))
  if (!livres.length) { lista.forEach((x) => usadas.delete(x)); livres = lista }
  const x = aoAcaso(livres); usadas.add(x)
  return x
}
