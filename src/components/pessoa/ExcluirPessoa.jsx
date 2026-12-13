import { useState } from 'react'
import Modal from '../Modal'
import { excluirPessoa } from '../../services/pessoasService'
import { nomeCompleto } from '../../utils/pessoas'

export default function ExcluirPessoa({ pessoa, onExcluida, onCancelar }) {
  const [erro, setErro] = useState('')
  const [excluindo, setExcluindo] = useState(false)

  async function confirmar() {
    setExcluindo(true)
    try {
      await excluirPessoa(pessoa.id)
      onExcluida()
    } catch {
      setErro('Não foi possível excluir.')
      setExcluindo(false)
    }
  }

  return (
    <Modal titulo="Excluir pessoa" onClose={onCancelar}>
      <p>Excluir {nomeCompleto(pessoa)}? Os parentescos dessa pessoa também serão removidos.</p>
      {erro && <p role="alert">{erro}</p>}
      <div className="acoes">
        <button type="button" onClick={onCancelar}>Cancelar</button>
        <button type="button" className="perigo" onClick={confirmar} disabled={excluindo}>Excluir</button>
      </div>
    </Modal>
  )
}
