import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { entrar } from '../services/authService'
import { useSessao } from '../sessao'

export default function Entrar() {
  const { sessao, carregando } = useSessao()
  const { state } = useLocation()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (carregando) return null
  // logado (inclusive logo após entrar): volta para a rota protegida de onde veio, ou para o Início
  if (sessao) return <Navigate to={state?.de ?? '/'} replace />

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      await entrar(email.trim(), senha)
    } catch (falha) {
      setErro(falha.code === 'invalid_credentials' ? 'E-mail ou senha inválidos.' : 'Não foi possível entrar.')
      setEnviando(false)
    }
  }

  return (
    <div className="entrar">
      <h1>Entrar</h1>
      <form className="form" onSubmit={enviar}>
        <label>
          E-mail
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <p role="alert">{erro}</p>}
        <div className="acoes">
          <button type="submit" className="primario" disabled={enviando}>Entrar</button>
        </div>
      </form>
    </div>
  )
}
