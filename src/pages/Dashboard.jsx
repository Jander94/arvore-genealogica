import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <>
      <h1>Árvore Genealógica</h1>
      <div className="atalhos">
        <Link to="/arvore" className="atalho">Visualizar árvore genealógica</Link>
        <Link to="/pessoas" className="atalho">Consultar pessoas cadastradas</Link>
      </div>
    </>
  )
}
