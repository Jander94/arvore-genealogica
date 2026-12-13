import { useState } from 'react'
import Modal from '../Modal'
import { salvarPessoa } from '../../services/pessoasService'

const CAMPOS = ['nome', 'sobrenome', 'sexo', 'data_nascimento', 'data_falecimento', 'local_nascimento', 'biografia']

// `inicial` preenche um cadastro novo (ex.: sexo sugerido ao cadastrar um pai)
export default function PessoaForm({ pessoa, inicial, onSalvo, onCancelar }) {
  const [dados, setDados] = useState(() =>
    Object.fromEntries(CAMPOS.map((c) => [c, (pessoa ?? inicial)?.[c] ?? ''])),
  )
  const [atual, setAtual] = useState(pessoa?.atual ?? false)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const campo = (nome) => ({
    name: nome,
    value: dados[nome],
    onChange: (e) => setDados({ ...dados, [nome]: e.target.value }),
  })

  async function enviar(e) {
    e.preventDefault()
    if (!dados.nome.trim()) return setErro('Informe o nome.')
    const registro = { ...Object.fromEntries(CAMPOS.map((c) => [c, dados[c].trim() || null])), atual }
    setSalvando(true)
    try {
      onSalvo(await salvarPessoa(registro, pessoa?.id))
    } catch {
      setErro('Não foi possível salvar.')
      setSalvando(false)
    }
  }

  return (
    <Modal titulo={pessoa ? 'Editar pessoa' : 'Nova pessoa'} onClose={onCancelar}>
      <form className="form" onSubmit={enviar} noValidate>
        <label>Nome<input {...campo('nome')} required /></label>
        <label>Sobrenome<input {...campo('sobrenome')} /></label>
        <label>
          Sexo
          <select {...campo('sexo')}>
            <option value="" />
            <option value="M">Masculino</option>
            <option value="F">Feminino</option>
          </select>
        </label>
        <label>Data de nascimento<input type="date" {...campo('data_nascimento')} /></label>
        <label>Data de falecimento<input type="date" {...campo('data_falecimento')} /></label>
        <label>Local de nascimento<input {...campo('local_nascimento')} /></label>
        <label>Biografia<textarea rows={4} {...campo('biografia')} /></label>
        <label className="caixa">
          <input type="checkbox" checked={atual} onChange={(e) => setAtual(e.target.checked)} />
          Atual
        </label>
        {erro && <p role="alert">{erro}</p>}
        <div className="acoes">
          <button type="button" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="primario" disabled={salvando}>Salvar</button>
        </div>
      </form>
    </Modal>
  )
}
