import { Link } from 'react-router-dom'
import { useSessao } from '../sessao'

export default function Dashboard() {
  const { sessao } = useSessao()
  return (
    <>
      <h1>Árvore Genealógica</h1>
      <div className="atalhos">
        <Link to="/arvore" className="atalho">Visualizar árvore genealógica</Link>
        {sessao && <Link to="/pessoas" className="atalho">Consultar pessoas cadastradas</Link>}
      </div>
    </>
  )
}
