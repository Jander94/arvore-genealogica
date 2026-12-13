import { supabase } from './supabase'

function auth() {
  if (!supabase) throw new Error('Supabase não configurado (.env.local)')
  return supabase.auth
}

export async function entrar(email, senha) {
  const { error } = await auth().signInWithPassword({ email, password: senha })
  if (error) throw error
}

export async function sair() {
  const { error } = await auth().signOut()
  if (error) throw error
}

// avisa a sessão salva logo ao assinar (INITIAL_SESSION) e depois a cada login, logout e renovação
export function observarSessao(aoMudar) {
  const { data } = auth().onAuthStateChange((_evento, sessao) => aoMudar(sessao))
  return () => data.subscription.unsubscribe()
}
