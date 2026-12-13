import { nomeCompleto } from './pessoas'

const GRUPO = { Pai: 0, Mãe: 1, Cônjuge: 2 } // filhos ficam por último

function rotulo(vinculo, souPessoa, outro) {
  if (vinculo.tipo === 'CONJUGE') return 'Cônjuge'
  if (souPessoa) return vinculo.tipo === 'PAI' ? 'Pai' : 'Mãe'
  return { M: 'Filho', F: 'Filha' }[outro.sexo] ?? 'Filho(a)'
}

// Converte os registros de parentescos no ponto de vista da pessoa `id`.
export function parentesDe(id, vinculos, pessoas) {
  const porId = new Map(pessoas.map((p) => [p.id, p]))
  return vinculos
    .filter((v) => v.pessoa_id === id || v.parente_id === id)
    .map((v) => {
      const souPessoa = v.pessoa_id === id
      const pessoa = porId.get(souPessoa ? v.parente_id : v.pessoa_id)
      return pessoa && { id: v.id, tipo: v.tipo, pessoa, rotulo: rotulo(v, souPessoa, pessoa) }
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        (GRUPO[a.rotulo] ?? 3) - (GRUPO[b.rotulo] ?? 3) ||
        nomeCompleto(a.pessoa).localeCompare(nomeCompleto(b.pessoa), 'pt-BR'),
    )
}
