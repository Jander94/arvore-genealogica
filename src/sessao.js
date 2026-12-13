import { createContext, useContext } from 'react'

// carregando: a sessão salva ainda não foi lida; não mostrar edição nem redirecionar (AUT-14)
export const SessaoContext = createContext({ sessao: null, carregando: true })
export const useSessao = () => useContext(SessaoContext)
