import { supabase } from './supabase'

function db() {
  if (!supabase) throw new Error('Supabase não configurado (.env.local)')
  return supabase.from('parentescos')
}

// vínculos em que a pessoa aparece de qualquer lado (filhos e cônjuge inverso inclusos)
export async function listarParentescos(pessoaId) {
  const { data, error } = await db().select('*').or(`pessoa_id.eq.${pessoaId},parente_id.eq.${pessoaId}`)
  if (error) throw error
  return data
}

// as regras de duplicidade (um pai, uma mãe, casal único) estão nos índices de supabase/schema.sql
export async function adicionarParentesco(pessoaId, parenteId, tipo) {
  const { error } = await db().insert({ pessoa_id: pessoaId, parente_id: parenteId, tipo })
  if (error) throw error
}

export async function removerParentesco(id) {
  const { error } = await db().delete().eq('id', id)
  if (error) throw error
}

export async function listarTodosParentescos() {
  const { data, error } = await db().select('*')
  if (error) throw error
  return data
}
