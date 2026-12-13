export const nomeCompleto = (p) => [p.nome, p.sobrenome].filter(Boolean).join(' ')

const normalizar = (texto) =>
  (texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function filtrarPessoas(pessoas, busca) {
  const termo = normalizar(busca.trim())
  return pessoas.filter((p) =>
    [p.nome, p.sobrenome].some((campo) => normalizar(campo).includes(termo)),
  )
}
