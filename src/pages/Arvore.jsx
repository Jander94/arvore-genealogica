import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Background, Controls, Panel, ReactFlow } from '@xyflow/react'
import '@xyflow/react/style.css'
import PessoaNode from '../components/arvore/PessoaNode'
import UniaoNode from '../components/arvore/UniaoNode'
import ExcluirPessoa from '../components/pessoa/ExcluirPessoa'
import PessoaFicha from '../components/pessoa/PessoaFicha'
import PessoaForm from '../components/pessoa/PessoaForm'
import { listarTodosParentescos } from '../services/parentescosService'
import { listarPessoas } from '../services/pessoasService'
import { montarArvore } from '../utils/arvore'
import { useSessao } from '../sessao'

const nodeTypes = { pessoa: PessoaNode, uniao: UniaoNode }

export default function Arvore() {
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')
  const [direcao, setDirecao] = useState('TB')
  const logado = !!useSessao().sessao
  // mesmo arranjo de modais de pages/Pessoas.jsx
  const [fichaId, setFichaId] = useState(null)
  const [formulario, setFormulario] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  const carregar = useCallback(
    () =>
      Promise.all([listarPessoas(), listarTodosParentescos()])
        .then(([pessoas, vinculos]) => {
          setDados({ pessoas, vinculos })
          setErro('')
        })
        .catch(() => setErro('Não foi possível carregar a árvore.')),
    [],
  )

  useEffect(() => {
    carregar()
  }, [carregar])

  const arvore = useMemo(
    () => dados && montarArvore(dados.pessoas, dados.vinculos, direcao),
    [dados, direcao],
  )
  const ficha = dados?.pessoas.find((p) => p.id === fichaId)

  return (
    <>
      <h1>Árvore</h1>
      {erro ? (
        <p role="alert">{erro}</p>
      ) : !dados ? (
        <p>Carregando...</p>
      ) : dados.vinculos.length === 0 ? (
        <p>
          Nenhum parentesco cadastrado. <Link to="/pessoas">Cadastrar parentes</Link>
        </p>
      ) : (
        <div className="arvore">
          <ReactFlow
            // remonta ao trocar a orientação para o fitView enquadrar de novo
            key={direcao}
            nodes={arvore.nodes}
            edges={arvore.edges}
            nodeTypes={nodeTypes}
            nodesDraggable={false}
            nodesConnectable={false}
            fitView
            onNodeClick={(_, node) => node.type === 'pessoa' && setFichaId(node.id)}
          >
            <Panel position="top-right">
              <button type="button" onClick={() => setDirecao(direcao === 'TB' ? 'LR' : 'TB')}>
                {direcao === 'TB' ? 'Horizontal' : 'Vertical'}
              </button>
            </Panel>
            <Controls showInteractive={false} />
            <Background />
          </ReactFlow>
        </div>
      )}
      {ficha && (
        <PessoaFicha
          pessoa={ficha}
          pessoas={dados.pessoas}
          onEditar={() => setFormulario(ficha)}
          onExcluir={() => setExcluindo(ficha)}
          onPessoasMudaram={carregar}
          onVinculosMudaram={carregar}
          onClose={() => setFichaId(null)}
        />
      )}
      {logado && formulario && (
        <PessoaForm
          pessoa={formulario}
          onCancelar={() => setFormulario(null)}
          onSalvo={() => carregar().then(() => setFormulario(null))}
        />
      )}
      {logado && excluindo && (
        <ExcluirPessoa
          pessoa={excluindo}
          onCancelar={() => setExcluindo(null)}
          onExcluida={() => carregar().then(() => setExcluindo(null))}
        />
      )}
    </>
  )
}
