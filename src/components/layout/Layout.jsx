import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <>
      <nav className="nav">
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/arvore">Árvore</NavLink>
        <NavLink to="/pessoas">Pessoas</NavLink>
      </nav>
      <main className="conteudo">
        <Outlet />
      </main>
    </>
  )
}
