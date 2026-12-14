# Responsivo Specification

**Approved**: 2026-12-13 - user: "Aprovo"

## Problem Statement

O app foi feito e testado só no desktop. No celular, o menu, a lista de pessoas, os modais (ficha, formulário, adicionar parente, confirmações) e a árvore não têm regras para telas estreitas nem para toque. Esta feature adapta o layout para celular e tablet sem mudar o comportamento nem piorar o desktop.

## Goals

- [ ] Usar todas as telas a partir de 360px de largura sem rolagem horizontal da página e sem nada cortado ou inalcançável.
- [ ] Navegar e editar a árvore pelo toque no celular.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Menu com botão (☰) ou barra fixa no rodapé | Q2: links numa linha, compactos |
| Cards da árvore menores no celular | Q4: cards mantêm o tamanho |
| App instalável (PWA), modo offline | Não pedido |
| Mudança de comportamento, textos ou rotas | Só layout; os critérios das features `pessoas`, `parentescos`, `arvore` e `login` continuam valendo |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | Algum botão ou campo ficar inacessível ou cortado no celular, sem como rolar até ele | RES-06 |
| N2 | Rolagem horizontal da página | RES-01 |
| N3 | O layout de desktop piorar com a mudança | RES-12 |
| N4 | Tocar em Editar ou Excluir no card da lista abrir a ficha por engano | RES-05 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| No `@xyflow/react@13.1.0`, `panOnDrag` e `zoomOnPinch` vêm ligados por padrão; arrastar com um dedo move e a pinça dá zoom no toque | doc | `node_modules/@xyflow/react/src/types/component-props.ts` (comentários `@default true` de `panOnDrag` e `zoomOnPinch`), lido em 2026-12-13 |
| O CSS do React Flow fica em `@layer xyflow`; a base do app está em `@layer base` (declarada antes) e o CSS de componentes (`src/App.css`) fica fora de camada, então vence os dois | doc | `node_modules/@xyflow/react/dist/style.css` e `src/index.css`; ordem conferida no CSS gerado em 2026-12-13 (feature `arvore`) |
| `index.html` já tem `<meta name="viewport" content="width=device-width, initial-scale=1.0">` | test | arquivo do repositório |
| `<dialog>` aberto com `showModal()` fica na camada superior; o tamanho dele vem do CSS do próprio elemento | doc | https://developer.mozilla.org/docs/Web/HTML/Element/dialog |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Ponto de quebra do celular | 600px (abaixo disso vale o layout de celular) | Q3 e Q5 foram respondidas com "abaixo de 600px" nas opções apresentadas | y - Q3/Q5 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 larguras: "Celular, tablet e desktop (Recomendado)" - criteria RES-01, RES-12, RES-13
- Q2 menu no celular: "Links em uma linha, compactos (Recomendado)" - criteria RES-02, Out of Scope
- Q3 modais no celular: "Tela cheia no celular (Recomendado)" - criteria RES-06, RES-07
- Q4 árvore no celular: "Gestos de toque e altura da tela (Recomendado)" - criteria RES-08, RES-09, RES-10, Out of Scope
- Q5 lista de pessoas no celular: "Botões abaixo do nome (Recomendado)" - criteria RES-04, RES-05
- Q6 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria RES-01, RES-05, RES-06, RES-12

## User Stories

### P1: Páginas e menu no celular ⭐ MVP

**User Story**: Como proprietário, quero usar o app no celular tão bem quanto no computador.

**Acceptance Criteria**:

1. **RES-01** The system SHALL exibir todas as páginas (`/`, `/arvore`, `/pessoas`, `/entrar`) sem rolagem horizontal da página em larguras de 360px para cima; só o canvas da árvore rola ou move por dentro.
2. **RES-02** WHILE a largura é menor que 600px the system SHALL mostrar todos os itens do menu (até 4: "Início", "Árvore", "Pessoas", "Entrar"/"Sair") numa única linha, com fonte e espaçamento reduzidos e sem quebrar nenhum rótulo.
3. **RES-03** WHILE a largura é menor que 600px the system SHALL empilhar os cards do Início em uma coluna e reduzir as margens laterais do conteúdo para no máximo 1rem.
4. **RES-04** WHILE a largura é menor que 600px the system SHALL mostrar em cada card da lista de pessoas o nome na linha inteira e os botões "Editar" e "Excluir" na linha de baixo, alinhados à direita.
5. **RES-05** WHEN o usuário toca em "Editar" ou "Excluir" num card da lista THEN the system SHALL abrir só o formulário ou a confirmação, sem abrir a ficha (mantém PAR-01).
6. **RES-11** The system SHALL dar a todo botão, link do menu e campo de formulário uma área de toque de pelo menos 44px de altura quando a largura é menor que 600px.

**Independent Test**: no DevTools, em 360×640, abrir cada página, conferir que não há barra de rolagem horizontal, que o menu cabe numa linha e que tocar em "Editar" no card abre só o formulário.

---

### P1: Modais no celular ⭐ MVP

**User Story**: Como proprietário, quero preencher e ler fichas no celular sem perder botões fora da tela.

**Acceptance Criteria**:

1. **RES-06** WHILE a largura é menor que 600px the system SHALL abrir todo modal (ficha, formulário de pessoa, adicionar parente, excluir pessoa, remover parentesco) ocupando a tela inteira, com o conteúdo rolando por dentro e a linha de botões de ação sempre visível no rodapé do modal.
2. **RES-07** WHILE a largura é menor que 600px the system SHALL mostrar os dados da ficha (rótulo e valor) um abaixo do outro, em vez de duas colunas.

**Independent Test**: em 360×640, abrir a ficha de uma pessoa com biografia longa, rolar até o fim e ver os botões do rodapé sempre visíveis; abrir "Nova pessoa" e alcançar "Salvar" sem sair do modal.

---

### P1: Árvore no celular ⭐ MVP

**User Story**: Como proprietário, quero navegar pela árvore com os dedos.

**Acceptance Criteria**:

1. **RES-08** WHEN o usuário arrasta um dedo no fundo da árvore THEN the system SHALL mover a árvore, e WHEN faz o gesto de pinça THEN the system SHALL aproximar ou afastar.
2. **RES-09** WHILE a largura é menor que 600px the system SHALL fazer a área da árvore ocupar a altura visível abaixo do menu e do título, sem a página rolar verticalmente.
3. **RES-10** The system SHALL dar aos botões de zoom e ao botão "Horizontal"/"Vertical" uma área de toque de pelo menos 44px quando a largura é menor que 600px.

**Independent Test**: num celular (ou DevTools com toque), abrir `/arvore`, mover com um dedo, aproximar com pinça e tocar num card para abrir a ficha.

---

### P1: Desktop e tablet preservados ⭐ MVP

**User Story**: Como proprietário, quero que o desktop continue como está.

**Acceptance Criteria**:

1. **RES-12** WHILE a largura é de 600px ou mais the system SHALL manter o layout atual (menu, lista, modais centralizados de até 34rem, e a ficha de até 48rem desde 2026-12-13, árvore), sem mudança visível em 1280px.
2. **RES-13** WHILE a largura está entre 600px e 1024px the system SHALL exibir todas as páginas sem rolagem horizontal e com os modais centralizados.

**Independent Test**: comparar `/`, `/pessoas`, `/arvore` e uma ficha em 1280px antes e depois da mudança; abrir as mesmas telas em 768px.

---

## Sources

- `src/index.css` - base em `@layer base` (cores, tipografia, botões, campos).
- `src/App.css` - componentes: `.nav`, `.conteudo`, `.atalhos`, `.lista`/`.card`, `.modal`, `.ficha`, `.acoes`, `.arvore`, `.no-pessoa`, `.entrar`.
- `src/components/Modal.jsx` - todos os modais usam este `<dialog>`; a linha de botões é `.acoes`.
- `.specs/features/pessoas`, `parentescos`, `arvore`, `login` - comportamento que não muda.

## Plano de execução

1. **Páginas e menu** (RES-01 a RES-05, RES-11): media query `max-width: 599px` em `src/App.css` para `.nav`, `.conteudo`, `.atalhos`, `.lista li.card`; área de toque nos controles.
2. **Modais** (RES-06, RES-07): `.modal` em tela cheia com corpo rolável e `.acoes` fixa no rodapé (provável `position: sticky; bottom: 0` dentro do `<dialog>`); `.ficha` em uma coluna.
3. **Árvore e verificação** (RES-08 a RES-10, RES-12, RES-13): altura da `.arvore` com `svh`, controles com 44px, conferência em 360, 768 e 1280px.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
