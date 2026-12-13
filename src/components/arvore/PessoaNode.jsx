import { anos } from '../../utils/arvore'
import { nomeCompleto } from '../../utils/pessoas'
import { Handles } from './handles'

// botão: dá foco pelo teclado e o Enter vira clique, que o onNodeClick da árvore recebe
export default function PessoaNode({ data }) {
  return (
    <>
      <Handles horizontal={data.horizontal} topo base antes depois />
      <button type="button" className={data.pessoa.atual ? 'no-pessoa atual' : 'no-pessoa'}>
        <strong>{nomeCompleto(data.pessoa)}</strong>
        <small>{anos(data.pessoa)}</small>
      </button>
    </>
  )
}
