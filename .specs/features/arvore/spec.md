# Arvore Specification

**Approved**: 2026-12-13 - user: "Aprovo a spec"

## Problem Statement

Pessoas e parentescos já são cadastrados, mas só se vê a família ficha por ficha. Esta feature desenha a árvore genealógica com React Flow e Dagre a partir dos dados do Supabase e troca a página inicial por atalhos para a árvore e para a lista (Etapas 5 e 6 do plano).

## Goals

- [ ] Ver em `/arvore` todas as pessoas com vínculo, ligadas por pai, mãe e cônjuge, organizadas por geração.
- [ ] Abrir a ficha de qualquer pessoa clicando no card dela na árvore, com a árvore refletindo o que mudar pela ficha.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Arrastar cards e guardar posições | O plano (4.3) manda calcular as coordenadas no frontend e não persisti-las |
| Filtros da árvore, imagem de capa no card | Melhorias futuras do plano (seção 10) |
| Lembrar a orientação escolhida entre visitas | Não pedido em Q5; a árvore abre sempre de cima para baixo (ARV-06) |
| Indicadores e estatísticas no Dashboard | O plano (4.2) dispensa no MVP |
| Publicação no Netlify | Passo manual com autorização explícita (AD-002) |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A árvore mostrar dados desatualizados depois de editar, excluir ou mudar um vínculo pela ficha aberta nela | ARV-11 |
| N2 | Gravar coordenadas dos nós no banco | ARV-07 |
| N3 | Uma pessoa ou um vínculo do banco sumir da árvore sem aviso (exceto pessoas sem vínculo) | ARV-02 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| `dagre.layout` com `rankdir: 'TB'` põe a origem de cada aresta numa linha acima do destino e devolve `x`/`y` do **centro** de cada nó | sandbox | 2026-12-13: `@dagrejs/dagre@3.1.5`, João→Carlos e Maria→Carlos deram João e Maria em y=30 e Carlos em y=140 |
| `@xyflow/react@13.1.0` exporta `ReactFlow`, `Handle`, `Position`, `Controls`, `Background`, `MarkerType`, aceita `nodeTypes` e `fitView`, e posiciona o nó pelo canto superior esquerdo | doc | `node_modules/@xyflow/react/README.md` (Quickstart) e `dist/index.d.ts`, lidos em 2026-12-13; https://reactflow.dev/api-reference/react-flow |
| O CSS do React Flow precisa ser importado (`@xyflow/react/style.css`) e o contêiner precisa de altura definida | doc | README do pacote, Quickstart; https://reactflow.dev/learn |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Pessoas sem nenhum vínculo | Ficam fora da árvore | O plano (4.5): a pessoa aparece na árvore "quando possuir relacionamentos" | y - plano 4.5 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 cônjuges na árvore: "Linha tracejada (Recomendado)" - substituída por Q6
- Q2 conteúdo do card: "Nome e anos (Recomendado)" - criteria ARV-03
- Q3 direção: "De cima para baixo (Recomendado)" - criteria ARV-06
- Q5 alternar orientação: "vi na documentação https://reactflow.dev/examples/layout/dagre que dá pra ter um botão para alternar entre a visualização horizontal e vertical da arvore, quero adicionar isto também." - criteria ARV-15, Out of Scope
- Q6 linhas bagunçadas, trocar o modelo (pergunta feita depois de ver a árvore com cruzamentos): "Ponto de união (Recomendado)" - criteria ARV-04, ARV-05, ARV-16, ARV-17
- Q4 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria ARV-02, ARV-07, ARV-11

## User Stories

### P1: Dashboard ⭐ MVP

**User Story**: Como proprietário, quero entrar no app e ir direto para a árvore ou para a lista.

**Acceptance Criteria**:

1. **ARV-01** WHEN o usuário abre `/` THEN the system SHALL mostrar o título "Árvore Genealógica" e dois cards, "Visualizar árvore genealógica" levando a `/arvore` e "Consultar pessoas cadastradas" levando a `/pessoas`.

**Independent Test**: abrir `/`, clicar em cada card e chegar à tela correspondente.

---

### P1: Ver a árvore ⭐ MVP

**User Story**: Como proprietário, quero ver a família inteira organizada por geração.

**Acceptance Criteria**:

1. **ARV-02** WHEN o usuário abre `/arvore` THEN the system SHALL mostrar um card para cada pessoa que aparece em pelo menos um registro de `parentescos` e nenhum para quem não aparece.
2. **ARV-03** The system SHALL mostrar no card o nome completo e, abaixo, "AAAA – AAAA" com os anos de nascimento e falecimento, "n. AAAA" quando só há nascimento, "f. AAAA" quando só há falecimento, e nada quando não há nenhum.
3. **ARV-04** WHEN uma pessoa tem pai e mãe cadastrados THEN the system SHALL ligar os dois a um ponto de união do casal e desse ponto uma seta até a pessoa, com os filhos do mesmo casal saindo do mesmo ponto.
4. **ARV-05** The system SHALL ligar os dois cônjuges de cada registro `CONJUGE` ao mesmo ponto de união, tenham filhos ou não, deixando o casal na mesma geração.
5. **ARV-16** IF uma pessoa tem só o pai ou só a mãe cadastrado THEN the system SHALL desenhar uma seta desse pai ou mãe direto até ela.
6. **ARV-17** The system SHALL desenhar as linhas em ângulo reto e sem os pontos de conexão visíveis nas bordas dos cards.
7. **ARV-18** WHEN um casal tem pais cadastrados acima THEN the system SHALL colocar cada cônjuge do lado dos próprios pais, sem as setas dos dois casais de cima se cruzarem (correção de 2026-12-13; o Dagre vê o casal como um bloco só).
8. **ARV-19** WHEN o usuário abre a ficha pela árvore THEN the system SHALL mostrar só os dados da pessoa, sem a seção "Parentes" e sem o botão "Adicionar parente" (os parentes se veem e gerenciam pela listagem de Pessoas; pedido de 2026-12-13, "Some também").
5. **ARV-06** The system SHALL posicionar os cards com Dagre de cima para baixo, cada pai ou mãe numa linha acima dos filhos.
6. **ARV-07** The system SHALL calcular as posições no navegador a cada carregamento, sem gravar coordenadas no banco.
7. **ARV-08** WHEN a árvore termina de carregar THEN the system SHALL enquadrar a árvore inteira na área visível.
8. **ARV-09** The system SHALL permitir aproximar e afastar com a roda do mouse e com os botões de zoom, e mover a árvore arrastando o fundo.
9. **ARV-15** WHEN o usuário usa o botão "Horizontal" THEN the system SHALL reposicionar a árvore com Dagre da esquerda para a direita, enquadrá-la de novo e trocar o botão para "Vertical", que volta à orientação de cima para baixo.
10. **ARV-12** WHILE os dados carregam the system SHALL mostrar "Carregando...".
11. **ARV-13** IF o carregamento falha THEN the system SHALL mostrar "Não foi possível carregar a árvore.".
12. **ARV-14** IF não há nenhum registro em `parentescos` THEN the system SHALL mostrar "Nenhum parentesco cadastrado." e um link "Cadastrar parentes" para `/pessoas`.

**Independent Test**: com João e Maria como pai e mãe de Carlos e casados entre si, abrir `/arvore` e ver João e Maria na linha de cima, uma seta de cada um para Carlos e uma linha tracejada entre eles.

---

### P1: Abrir a ficha pela árvore ⭐ MVP

**User Story**: Como proprietário, quero clicar numa pessoa da árvore para ver e mudar seus dados.

**Acceptance Criteria**:

1. **ARV-10** WHEN o usuário clica num card da árvore, ou o foca pelo teclado e tecla Enter, THEN the system SHALL abrir a ficha da feature `parentescos` (PAR-03 a PAR-26) dessa pessoa.
2. **ARV-11** WHEN a pessoa da ficha é editada ou excluída, ou um vínculo é adicionado ou removido pela ficha aberta na árvore, THEN the system SHALL recarregar pessoas e parentescos e redesenhar a árvore com os dados novos.

**Independent Test**: na árvore, abrir a ficha de Carlos, remover "Pai João" e ver a seta de João para Carlos sumir; editar o nome de Carlos e ver o card mudar.

---

## Sources

- `docs/plano_implementacao.md` - seções 4.2, 4.3, 6.3 e Etapas 5–6.
- https://reactflow.dev/examples/layout/dagre - non-binding - user: "vi na documentação https://reactflow.dev/examples/layout/dagre que dá pra ter um botão para alternar" (referência de comportamento, não de visual)
- `.specs/features/parentescos/spec.md` - ficha (PAR-03 a PAR-26) e `parentesDe`.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
