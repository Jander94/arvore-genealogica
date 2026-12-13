import { useState } from 'react'
import Modal from '../Modal'
import { removerParentesco } from '../../services/parentescosService'
import { nomeCompleto } from '../../utils/pessoas'

// `parente` é um item de parentesDe(): { id do vínculo, rotulo, pessoa }
export default function RemoverParentesco({ parente, onRemovido, onCancelar }) {
  const [erro, setErro] = useState('')
  const [removendo, setRemovendo] = useState(false)

  async function confirmar() {
    setRemovendo(true)
    try {
      await removerParentesco(parente.id)
      onRemovido()
    } catch {
      setErro('Não foi possível remover o parentesco.')
      setRemovendo(false)
    }
  }

  return (
    <Modal titulo="Remover parentesco" onClose={onCancelar}>
      <p>Remover o vínculo {parente.rotulo} com {nomeCompleto(parente.pessoa)}?</p>
      {erro && <p role="alert">{erro}</p>}
      <div className="acoes">
        <button type="button" onClick={onCancelar}>Cancelar</button>
        <button type="button" className="perigo" onClick={confirmar} disabled={removendo}>Remover</button>
      </div>
    </Modal>
  )
}
