import { Fragment, useCallback, useEffect, useState } from 'react'
import Modal from '../Modal'
import AdicionarParente from '../parentesco/AdicionarParente'
import RemoverParentesco from '../parentesco/RemoverParentesco'
import { listarParentescos } from '../../services/parentescosService'
import { parentesDe } from '../../utils/parentescos'
import { nomeCompleto } from '../../utils/pessoas'
import { useSessao } from '../../sessao'

// 'AAAA-MM-DD' sem passar por Date, que deslocaria o dia pelo fuso
const data = (d) => d && d.split('-').reverse().join('/')

// comParentes: só a listagem de Pessoas mostra e gerencia os parentes; pela árvore a ficha tem só os dados
export default function PessoaFicha({ pessoa, pessoas, comParentes, onEditar, onExcluir, onPessoasMudaram, onClose }) {
  const [vinculos, setVinculos] = useState(null)
  const [erro, setErro] = useState('')
  const [adicionando, setAdicionando] = useState(false)
  const [removendo, setRemovendo] = useState(null)
  // visitante (ou sessão ainda carregando) só lê; o banco também recusa a gravação
  const podeEditar = !!useSessao().sessao

  const carregar = useCallback(
    () =>
      listarParentescos(pessoa.id)
        .then((lista) => {
          setVinculos(lista)
          setErro('')
        })
        .catch(() => setErro('Não foi possível carregar os parentes.')),
    [pessoa.id],
  )

  useEffect(() => {
    if (comParentes) carregar()
  }, [carregar, comParentes])

  const campos = [
    ['Sexo', { M: 'Masculino', F: 'Feminino' }[pessoa.sexo]],
    ['Data de nascimento', data(pessoa.data_nascimento)],
    ['Data de falecimento', data(pessoa.data_falecimento)],
    ['Local de nascimento', pessoa.local_nascimento],
    ['Biografia', pessoa.biografia],
    ['Atual', pessoa.atual && 'Sim'],
  ].filter(([, valor]) => valor)

  const parentes = vinculos && parentesDe(pessoa.id, vinculos, pessoas)

  return (
    <Modal titulo={nomeCompleto(pessoa)} onClose={onClose} className="largo">
      {campos.length > 0 && (
        <dl className="ficha">
          {campos.map(([rotulo, valor]) => (
            <Fragment key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      {comParentes && (
        <>
          <h3>Parentes</h3>
          {erro ? (
            <p role="alert">{erro}</p>
          ) : !parentes ? (
            <p>Carregando parentes...</p>
          ) : parentes.length === 0 ? (
            <p>Nenhum parente cadastrado.</p>
          ) : (
            <ul className="lista">
              {parentes.map((p) => (
                <li key={p.id}>
                  <span>
                    {p.rotulo}: {nomeCompleto(p.pessoa)}
                  </span>
                  {podeEditar && (
                    <button type="button" onClick={() => setRemovendo(p)}>Remover</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <div className="acoes">
        {podeEditar && (
          <>
            {comParentes && (
              <button type="button" className="primario" onClick={() => setAdicionando(true)} disabled={!parentes}>
                Adicionar parente
              </button>
            )}
            <button type="button" onClick={onEditar}>Editar</button>
            <button type="button" onClick={onExcluir}>Excluir</button>
          </>
        )}
        <button type="button" onClick={onClose}>Fechar</button>
      </div>
      {podeEditar && adicionando && (
        <AdicionarParente
          pessoa={pessoa}
          pessoas={pessoas}
          parentes={parentes}
          onPessoaCriada={onPessoasMudaram}
          onAdicionado={() => {
            setAdicionando(false)
            carregar()
          }}
          onClose={() => setAdicionando(false)}
        />
      )}
      {podeEditar && removendo && (
        <RemoverParentesco
          parente={removendo}
          onCancelar={() => setRemovendo(null)}
          onRemovido={() => {
            carregar().then(() => setRemovendo(null))
          }}
        />
      )}
    </Modal>
  )
}
