import dagre from '@dagrejs/dagre'
import { MarkerType, Position } from '@xyflow/react'

// tamanho fixo: o Dagre precisa dele antes de o card existir na tela
export const LARGURA = 200
export const ALTURA = 64

const ano = (data) => data?.slice(0, 4)

export function anos(pessoa) {
  const n = ano(pessoa.data_nascimento)
  const f = ano(pessoa.data_falecimento)
  if (n && f) return `${n} – ${f}`
  if (n) return `n. ${n}`
  if (f) return `f. ${f}`
  return ''
}

const UNIAO = 10 // diâmetro do ponto de união do casal
const VAO = 40 // espaço entre os cards de um casal; o ponto de união fica no meio
const uniaoId = (a, b) => `uniao:${[a, b].sort().join(':')}`

// Casal = cônjuges cadastrados ou pai + mãe do mesmo filho. Quem está ligado por casamento
// forma um bloco, que o Dagre posiciona como um nó só: assim ninguém cai entre o casal.
function blocos(ids, casais) {
  const vizinhos = new Map(ids.map((id) => [id, []]))
  casais.forEach(([a, b]) => {
    vizinhos.get(a).push(b)
    vizinhos.get(b).push(a)
  })
  const blocoDe = new Map()
  const lista = []
  // começa pelas pontas para que uma cadeia (2º casamento) saia em ordem: A, B, C
  const inicio = [...ids].sort((a, b) => vizinhos.get(a).length - vizinhos.get(b).length)
  inicio.forEach((id) => {
    if (blocoDe.has(id)) return
    const membros = []
    const visitar = (atual) => {
      blocoDe.set(atual, lista.length)
      membros.push(atual)
      vizinhos.get(atual).forEach((v) => blocoDe.has(v) || visitar(v))
    }
    visitar(id)
    lista.push(membros)
  })
  return { lista, blocoDe }
}

// direcao: 'TB' (de cima para baixo) ou 'LR' (da esquerda para a direita)
export function montarArvore(pessoas, vinculos, direcao) {
  const naArvore = new Set(vinculos.flatMap((v) => [v.pessoa_id, v.parente_id]))
  const visiveis = pessoas.filter((p) => naArvore.has(p.id))
  const ids = visiveis.map((p) => p.id)

  const casais = new Map()
  const casal = (a, b) => casais.set(uniaoId(a, b), [a, b])
  vinculos.filter((v) => v.tipo === 'CONJUGE').forEach((v) => casal(v.pessoa_id, v.parente_id))
  const paisDe = new Map()
  vinculos
    .filter((v) => v.tipo !== 'CONJUGE')
    .forEach((v) => paisDe.set(v.pessoa_id, [...(paisDe.get(v.pessoa_id) ?? []), v.parente_id]))
  // os índices do banco garantem no máximo um pai e uma mãe
  paisDe.forEach((pais) => pais.length === 2 && casal(...pais))

  const { lista, blocoDe } = blocos(ids, casais.values())
  const horizontal = direcao === 'LR'
  // no modo horizontal o casal fica empilhado, um acima do outro
  const passo = horizontal ? ALTURA + VAO : LARGURA + VAO

  const g = new dagre.graphlib.Graph()
  // a linha em degrau dobra no meio entre o ponto de união (centro do card) e o filho:
  // o espaço entre gerações precisa passar de meio card para a dobra cair fora dele
  const metade = (horizontal ? LARGURA : ALTURA) / 2
  g.setGraph({ rankdir: direcao, ranksep: metade + 60, nodesep: 40 })
  g.setDefaultEdgeLabel(() => ({}))
  lista.forEach((membros, i) => {
    const extra = (membros.length - 1) * passo
    g.setNode(String(i), {
      width: LARGURA + (horizontal ? 0 : extra),
      height: ALTURA + (horizontal ? extra : 0),
    })
  })
  paisDe.forEach((pais, filho) => {
    const [de, para] = [blocoDe.get(pais[0]), blocoDe.get(filho)]
    if (de !== para) g.setEdge(String(de), String(para))
  })
  dagre.layout(g)

  // canto superior esquerdo de cada card dentro do seu bloco (o Dagre devolve o centro do bloco)
  const posicao = new Map()
  const colocar = (i) => {
    const { x, y, width, height } = g.node(String(i))
    lista[i].forEach((id, j) =>
      posicao.set(
        id,
        horizontal
          ? { x: x - LARGURA / 2, y: y - height / 2 + j * passo }
          : { x: x - width / 2 + j * passo, y: y - ALTURA / 2 },
      ),
    )
  }
  const centro = (id) => ({ x: posicao.get(id).x + LARGURA / 2, y: posicao.get(id).y + ALTURA / 2 })

  // O Dagre vê o bloco como um nó só e não sabe qual membro desce de qual casal acima: sem isto,
  // o casal pode sair trocado e as setas se cruzam. Das gerações de cima para baixo, cada bloco
  // fica na ordem (normal ou invertida, para não separar uma cadeia de casamentos) que deixa
  // cada membro mais perto dos pais.
  const eixo = horizontal ? 'y' : 'x'
  const geracao = horizontal ? 'x' : 'y'
  const distanciaDosPais = (membros) =>
    membros.reduce((soma, id) => {
      const pais = paisDe.get(id)
      if (!pais) return soma
      const alvo = pais.reduce((s, p) => s + centro(p)[eixo], 0) / pais.length
      return soma + Math.abs(centro(id)[eixo] - alvo)
    }, 0)
  lista
    .map((_, i) => i)
    .sort((a, b) => g.node(String(a))[geracao] - g.node(String(b))[geracao])
    .forEach((i) => {
      colocar(i)
      const antes = distanciaDosPais(lista[i])
      lista[i].reverse()
      colocar(i)
      if (distanciaDosPais(lista[i]) >= antes) {
        lista[i].reverse()
        colocar(i)
      }
    })

  const lados = {
    sourcePosition: horizontal ? Position.Right : Position.Bottom,
    targetPosition: horizontal ? Position.Left : Position.Top,
  }
  const nodes = visiveis.map((p) => ({
    id: p.id,
    type: 'pessoa',
    position: posicao.get(p.id),
    width: LARGURA,
    height: ALTURA,
    data: { pessoa: p, horizontal },
    ...lados,
  }))
  const edges = []
  casais.forEach(([a, b], id) => {
    // `primeiro` é o card mais à esquerda (ou acima, no horizontal)
    const membros = lista[blocoDe.get(a)] // o casal sempre está no mesmo bloco
    const [primeiro, segundo] = membros.indexOf(a) < membros.indexOf(b) ? [a, b] : [b, a]
    const [c1, c2] = [centro(primeiro), centro(segundo)]
    nodes.push({
      id,
      type: 'uniao',
      position: { x: (c1.x + c2.x) / 2 - UNIAO / 2, y: (c1.y + c2.y) / 2 - UNIAO / 2 },
      width: UNIAO,
      height: UNIAO,
      data: { horizontal },
      selectable: false,
      focusable: false,
      ...lados,
    })
    edges.push(
      { id: `${primeiro}->${id}`, source: primeiro, sourceHandle: 'depois', target: id, targetHandle: 'antes', type: 'straight' },
      { id: `${id}->${segundo}`, source: id, sourceHandle: 'depois', target: segundo, targetHandle: 'antes', type: 'straight' },
    )
  })
  paisDe.forEach((pais, filho) => {
    const source = pais.length === 2 ? uniaoId(...pais) : pais[0]
    edges.push({
      id: `${source}->${filho}`,
      source,
      sourceHandle: 'base',
      target: filho,
      targetHandle: 'topo',
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed },
    })
  })

  return { nodes, edges }
}
