import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { sair } from '../../services/authService'
import { useSessao } from '../../sessao'
import BotaoTema from './BotaoTema'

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
        <BotaoTema />
        {!carregando &&
          (sessao ? (
            <button type="button" onClick={encerrar}>Sair</button>
          ) : (
            <NavLink to="/entrar">Entrar</NavLink>
          ))}
      </nav>
      <main className="conteudo">
        <Outlet />
      </main>
    </>
  )
}
