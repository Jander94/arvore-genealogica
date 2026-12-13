import { supabase } from './supabase'

function db() {
  if (!supabase) throw new Error('Supabase não configurado (.env.local)')
  return supabase.from('pessoas')
}

export async function listarPessoas() {
  const { data, error } = await db().select('*').order('nome').order('sobrenome')
  if (error) throw error
  return data
}

// parentescos saem junto via ON DELETE CASCADE (supabase/schema.sql)
export async function excluirPessoa(id) {
  const { error } = await db().delete().eq('id', id)
  if (error) throw error
}

// devolve a pessoa gravada, com o id gerado no cadastro
export async function salvarPessoa(registro, id) {
  const consulta = id ? db().update(registro).eq('id', id) : db().insert(registro)
  const { data, error } = await consulta.select().single()
  if (error) throw error
  return data
}
