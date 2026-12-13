import { Navigate, useLocation } from 'react-router-dom'
import { useSessao } from '../sessao'

// rota só para quem está logado; o visitante vai a /entrar e volta para cá depois do login
export default function RequerLogin({ children }) {
  const { sessao, carregando } = useSessao()
  const { pathname } = useLocation()
  if (carregando) return null
  if (!sessao) return <Navigate to="/entrar" state={{ de: pathname }} replace />
  return children
}
