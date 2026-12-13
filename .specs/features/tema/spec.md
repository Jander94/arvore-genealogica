# Tema Specification

**Approved**: 2026-12-13 - user: "aprovo, pode implementar"

## Problem Statement

Hoje o app segue só o tema do aparelho (`prefers-color-scheme` em `src/index.css`). Quem quer o app escuro com o celular claro, ou o contrário, não tem como escolher. Esta feature põe no menu um botão que alterna entre Sistema, Claro e Escuro e guarda a escolha no navegador.

## Goals

- [ ] Escolher o tema do app pelo menu, sem mudar o tema do aparelho, e encontrá-lo igual ao voltar.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Guardar o tema na conta do proprietário (Supabase) | Q3: a escolha vale por aparelho/navegador |
| Seletor em lista | Q2: botão de ícone que alterna |
| Novas cores ou paleta diferente | As paletas clara e escura atuais continuam as mesmas |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A página aparecer por um instante no tema errado ao abrir ou recarregar | TEM-06 |
| N2 | Texto, campo nativo (data, seletor, barra de rolagem) ou parte da árvore ficar no tema oposto ao escolhido | TEM-07 |
| N3 | O menu deixar de caber numa linha em 360px | TEM-08 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| O React Flow 13 segue o `data-theme` do `<html>` (`[data-theme='dark'] .react-flow { color-scheme: dark }`) e pinta seus controles com `light-dark()`, que obedece ao `color-scheme` | doc | `node_modules/@xyflow/react/dist/style.css` e comentário de `forceColorMode` em `node_modules/@xyflow/react/src/types/component-props.ts`, lidos em 2026-12-13 |
| Sem `colorMode` explícito, a árvore já fica escura no sistema escuro | production | captura de https://arvore-jti.netlify.app/arvore com o Chrome em modo escuro, 2026-12-13 |
| `color-scheme` no `<html>` decide o tema dos controles nativos e o valor de `light-dark()` | doc | https://developer.mozilla.org/docs/Web/CSS/color-scheme e https://developer.mozilla.org/docs/Web/CSS/color_value/light-dark |
| `localStorage` pode falhar (navegação privada, armazenamento bloqueado) lançando exceção | doc | https://developer.mozilla.org/docs/Web/API/Window/localStorage#exceptions |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Ícones do botão | ◐ Sistema, ☀ Claro, ☾ Escuro, na ordem Sistema → Claro → Escuro → Sistema | Recomendação apresentada na Q2 com esses ícones e essa ordem | y - Q2 |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 opções: "Sistema, Claro e Escuro (Recomendado)" - criteria TEM-01, TEM-02, TEM-03
- Q2 controle: "Botão de ícone que alterna (Recomendado)" - criteria TEM-01, TEM-04, TEM-08, Out of Scope
- Q3 escopo: "Por aparelho/navegador (Recomendado)" - criteria TEM-05, TEM-09, Out of Scope
- Q4 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria TEM-06, TEM-07, TEM-08

## User Stories

### P1: Escolher o tema ⭐ MVP

**User Story**: Como visitante ou proprietário, quero escolher o tema do app independente do tema do aparelho.

**Acceptance Criteria**:

1. **TEM-01** The system SHALL mostrar no menu, em todas as páginas e com ou sem login, um botão de tema com o ícone do tema em uso: ◐ (Sistema), ☀ (Claro) ou ☾ (Escuro).
2. **TEM-02** WHEN o usuário toca no botão de tema THEN the system SHALL passar para o próximo tema na ordem Sistema → Claro → Escuro → Sistema e aplicá-lo na hora, sem recarregar a página.
3. **TEM-03** WHILE o tema é "Sistema" the system SHALL seguir o tema do aparelho e acompanhar a mudança dele com o app aberto, como hoje.
4. **TEM-04** The system SHALL dar ao botão de tema o nome acessível "Tema: Sistema", "Tema: Claro" ou "Tema: Escuro", conforme o tema em uso.
5. **TEM-05** WHEN o usuário escolhe um tema THEN the system SHALL guardá-lo no navegador e reabrir o app nesse tema nas visitas seguintes; sem escolha guardada, o tema é "Sistema".
6. **TEM-06** WHEN o app abre ou recarrega com "Claro" ou "Escuro" guardado THEN the system SHALL pintar a primeira tela já no tema guardado, sem passar pelo outro.
7. **TEM-07** WHILE um tema está em uso the system SHALL aplicar as cores desse tema às páginas, aos modais, aos campos nativos (data, seletor, caixa, barra de rolagem) e à árvore (fundo, cards, linhas, botões de zoom).
8. **TEM-08** WHILE a largura é menor que 600px the system SHALL manter o menu, com o botão de tema, numa única linha em 360px e dar ao botão a área de toque de 44px (RES-02, RES-11).
9. **TEM-09** IF o navegador não deixa guardar a escolha THEN the system SHALL aplicar o tema escolhido mesmo assim, até a página ser fechada, sem mostrar erro.

**Independent Test**: com o aparelho no tema claro, tocar no botão até "☾", navegar pelas páginas, abrir uma ficha e o formulário (campo de data escuro) e a árvore; recarregar e ver a página abrir já escura, sem piscar; tocar até "◐" e ver o app voltar a seguir o aparelho. Repetir em 360px e conferir o menu numa linha.

---

## Sources

- `src/index.css` - paletas clara e escura e `color-scheme`.
- `src/components/layout/Layout.jsx` - menu.
- `index.html` - ponto onde o tema guardado é aplicado antes do primeiro desenho.
- `.specs/features/responsivo/spec.md` - RES-02 e RES-11 (menu e área de toque no celular).

## Plano de execução

1. **Tema escolhido** (TEM-01 a TEM-09): o `<html>` recebe sempre `data-theme="light"` ou `"dark"` já resolvido (em "Sistema", pelo `matchMedia`, ouvindo a mudança); a paleta escura passa de `@media (prefers-color-scheme)` para `:root[data-theme='dark']`, sem duplicar nem usar `light-dark()` (Safari antes do 17.5 não tem); script curto no `index.html` aplica o tema antes do primeiro desenho; botão no `Layout` que alterna, guarda em `localStorage` (com `try/catch`) e atualiza o `data-theme`; conferência no Chrome headless em claro/escuro forçados, 360px e 1280px.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
