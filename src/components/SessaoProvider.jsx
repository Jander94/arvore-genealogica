import { useEffect, useState } from 'react'
import { observarSessao } from '../services/authService'
import { supabase } from '../services/supabase'
import { SessaoContext } from '../sessao'

export default function SessaoProvider({ children }) {
  // sem .env.local não há como logar: termina de carregar já sem sessão
  const [estado, setEstado] = useState({ sessao: null, carregando: !!supabase })

  useEffect(() => {
    if (!supabase) return
    return observarSessao((sessao) => setEstado({ sessao, carregando: false }))
  }, [])

  return <SessaoContext value={estado}>{children}</SessaoContext>
}
