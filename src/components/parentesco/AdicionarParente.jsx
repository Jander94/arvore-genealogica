import { useState } from 'react'
import Modal from '../Modal'
import PessoaForm from '../pessoa/PessoaForm'
import { adicionarParentesco } from '../../services/parentescosService'
import { filtrarPessoas, nomeCompleto } from '../../utils/pessoas'

const ROTULO = { PAI: 'Pai', MAE: 'Mãe', CONJUGE: 'Cônjuge' }
const BLOQUEIO = {
  PAI: 'Esta pessoa já tem pai cadastrado.',
  MAE: 'Esta pessoa já tem mãe cadastrada.',
}

// `parentes` vem de parentesDe(): o que a ficha já mostra
export default function AdicionarParente({ pessoa, pessoas, parentes, onAdicionado, onPessoaCriada, onClose }) {
  const [tipo, setTipo] = useState('PAI')
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [cadastrando, setCadastrando] = useState(false)

  const jaTem = (p) => parentes.some((x) => x.pessoa.id === p.id && x.rotulo === ROTULO[tipo])
  const bloqueio = tipo !== 'CONJUGE' && parentes.some((x) => x.rotulo === ROTULO[tipo]) && BLOQUEIO[tipo]
  const candidatas = filtrarPessoas(
    pessoas.filter((p) => p.id !== pessoa.id && !jaTem(p)),
    busca,
  )

  async function vincular(parenteId) {
    setSalvando(true)
    try {
      await adicionarParentesco(pessoa.id, parenteId, tipo)
      onAdicionado()
    } catch {
      setErro('Não foi possível adicionar o parentesco.')
      setSalvando(false)
    }
  }

  async function novaPessoaSalva(nova) {
    setCadastrando(false)
    onPessoaCriada()
    try {
      await adicionarParentesco(pessoa.id, nova.id, tipo)
      onAdicionado()
    } catch {
      setErro('Pessoa cadastrada, mas não foi possível registrar o parentesco.')
    }
  }

  return (
    <Modal titulo={`Adicionar parente de ${nomeCompleto(pessoa)}`} onClose={onClose}>
      <div className="form">
        <label>
          Tipo
          <select value={tipo} onChange={(e) => (setTipo(e.target.value), setErro(''))}>
            {Object.entries(ROTULO).map(([valor, rotulo]) => (
              <option key={valor} value={valor}>{rotulo}</option>
            ))}
          </select>
        </label>
        {erro && <p role="alert">{erro}</p>}
        {bloqueio ? (
          <p role="alert">{bloqueio}</p>
        ) : (
          <>
            <input
              type="search"
              placeholder="Pesquisar"
              aria-label="Pesquisar"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <ul className="lista escolha">
              {candidatas.map((p) => (
                <li key={p.id}>
                  <button type="button" disabled={salvando} onClick={() => vincular(p.id)}>
                    {nomeCompleto(p)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="acoes">
          <button type="button" onClick={onClose}>Fechar</button>
          <button type="button" disabled={!!bloqueio} onClick={() => setCadastrando(true)}>
            Cadastrar nova pessoa
          </button>
        </div>
      </div>
      {cadastrando && (
        <PessoaForm
          inicial={{ sexo: { PAI: 'M', MAE: 'F' }[tipo] }}
          onSalvo={novaPessoaSalva}
          onCancelar={() => setCadastrando(false)}
        />
      )}
    </Modal>
  )
}
