import { useEffect, useState } from 'react'
import ExcluirPessoa from '../components/pessoa/ExcluirPessoa'
import PessoaFicha from '../components/pessoa/PessoaFicha'
import PessoaForm from '../components/pessoa/PessoaForm'
import { listarPessoas } from '../services/pessoasService'
import { filtrarPessoas, nomeCompleto } from '../utils/pessoas'

export default function Pessoas() {
  const [pessoas, setPessoas] = useState(null)
  const [erro, setErro] = useState('')
  const [busca, setBusca] = useState('')
  // null = fechado; {} = nova pessoa; pessoa = edição
  const [formulario, setFormulario] = useState(null)
  const [excluindo, setExcluindo] = useState(null)
  // guarda o id: a ficha mostra a versão atual da lista e some se a pessoa for excluída
  const [fichaId, setFichaId] = useState(null)

  function carregar() {
    return listarPessoas()
      .then((lista) => {
        setPessoas(lista)
        setErro('')
      })
      .catch(() => setErro('Não foi possível carregar as pessoas.'))
  }

  useEffect(() => {
    carregar()
  }, [])

  const visiveis = pessoas && filtrarPessoas(pessoas, busca)
  const ficha = pessoas?.find((p) => p.id === fichaId)

  return (
    <>
      <h1>Pessoas</h1>
      <div className="barra">
        <input
          type="search"
          placeholder="Pesquisar"
          aria-label="Pesquisar"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button className="primario" onClick={() => setFormulario({})}>Nova pessoa</button>
      </div>
      {erro ? (
        <p role="alert">{erro}</p>
      ) : !pessoas ? (
        <p>Carregando...</p>
      ) : pessoas.length === 0 ? (
        <p>Nenhuma pessoa cadastrada.</p>
      ) : visiveis.length === 0 ? (
        <p>Nenhuma pessoa encontrada.</p>
      ) : (
        <ul className="lista">
          {visiveis.map((p) => (
            <li
              key={p.id}
              className={p.atual ? 'card atual' : 'card'}
              tabIndex={0}
              aria-label={`Abrir ficha de ${nomeCompleto(p)}`}
              onClick={() => setFichaId(p.id)}
              onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && setFichaId(p.id)}
            >
              <span>{nomeCompleto(p)}</span>
              <button onClick={(e) => (e.stopPropagation(), setFormulario(p))}>Editar</button>
              <button onClick={(e) => (e.stopPropagation(), setExcluindo(p))}>Excluir</button>
            </li>
          ))}
        </ul>
      )}
      {ficha && (
        <PessoaFicha
          pessoa={ficha}
          pessoas={pessoas}
          comParentes
          onEditar={() => setFormulario(ficha)}
          onExcluir={() => setExcluindo(ficha)}
          onPessoasMudaram={carregar}
          onClose={() => setFichaId(null)}
        />
      )}
      {formulario && (
        <PessoaForm
          pessoa={formulario.id ? formulario : null}
          onCancelar={() => setFormulario(null)}
          onSalvo={() => carregar().then(() => setFormulario(null))}
        />
      )}
      {excluindo && (
        <ExcluirPessoa
          pessoa={excluindo}
          onCancelar={() => setExcluindo(null)}
          onExcluida={() => carregar().then(() => setExcluindo(null))}
        />
      )}
    </>
  )
}
