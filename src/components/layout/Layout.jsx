import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { sair } from '../../services/authService'
import { useSessao } from '../../sessao'

export default function Layout() {
  const { sessao, carregando } = useSessao()
  const navigate = useNavigate()

  async function encerrar() {
    try {
      await sair()
    } finally {
      // o supabase-js apaga a sessão local mesmo se a chamada ao servidor falhar
      navigate('/')
    }
  }

  return (
    <>
      <nav className="nav">
        <NavLink to="/" end>Início</NavLink>
        <NavLink to="/arvore">Árvore</NavLink>
        {sessao && <NavLink to="/pessoas">Pessoas</NavLink>}
        {!carregando &&
          (sessao ? (
            <button type="button" className="nav-sessao" onClick={encerrar}>Sair</button>
          ) : (
            <NavLink to="/entrar" className="nav-sessao">Entrar</NavLink>
          ))}
      </nav>
      <main className="conteudo">
        <Outlet />
      </main>
    </>
  )
}
