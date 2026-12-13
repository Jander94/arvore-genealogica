# Atual Specification

**Approved**: 2026-12-13 - user: "Aprovo"

## Problem Statement

Com a árvore grande, fica difícil achar as pessoas que fazem parte da família hoje. O proprietário quer marcar essas pessoas como "atual" e vê-las destacadas na árvore, na lista de pessoas e na ficha.

## Goals

- [ ] Achar de longe, na árvore com zoom afastado, quem está marcado como atual.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Marcar "atual" automaticamente pela data de falecimento | Q1: a caixa é manual e independe do falecimento |
| Botão que apaga os cards dos outros na árvore | Q2: só o card destacado |
| Filtro "só atuais" na lista de Pessoas | Q3: não escolhido |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | Perder pessoas já cadastradas ao adicionar a coluna | ATU-02 |
| N2 | Salvar o formulário apagar a marcação sem o usuário desmarcar a caixa | ATU-04 |
| N3 | Visitante marcar ou desmarcar alguém | ATU-09 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| `alter table ... add column ... boolean not null default false` preenche as linhas existentes com `false` e não apaga nenhuma | doc | https://www.postgresql.org/docs/current/sql-altertable.html (ADD COLUMN com DEFAULT) |
| As permissões e policies de `pessoas` valem por tabela, então cobrem a coluna nova; `anon` só tem `select` | doc | `supabase/schema.sql` (grant/policy por tabela) e https://www.postgresql.org/docs/current/sql-grant.html |
| `listarPessoas` usa `select('*')`, então a coluna nova chega ao app sem mudar o serviço | test | `src/services/pessoasService.js` |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Pessoa não atual na ficha | Sem linha "Atual" (a ficha já esconde campos vazios) | Segue o padrão de `PessoaFicha.jsx` | y - Q3 (ficha mostra "Atual: Sim") |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 marcação: "Caixa 'Atual' no formulário (Recomendado)" - criteria ATU-01, ATU-03, ATU-04, ATU-05, Out of Scope
- Q2 estilo na árvore: "Card destacado (Recomendado)" - criteria ATU-06, Out of Scope
- Q3 onde mais: "Na ficha (Recomendado), Na lista de Pessoas (Recomendado)" - criteria ATU-07, ATU-08, Out of Scope
- Q4 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria ATU-02, ATU-04, ATU-09

## User Stories

### P1: Marcar quem é atual ⭐ MVP

**User Story**: Como proprietário, quero marcar uma pessoa como atual no cadastro.

**Acceptance Criteria**:

1. **ATU-01** The system SHALL guardar em `pessoas` a coluna `atual` (booleana, não nula, padrão `false`), criada em `supabase/schema.sql`.
2. **ATU-02** WHEN o proprietário roda o comando de migração do README num banco que já tem pessoas THEN the system SHALL manter todas as pessoas e seus parentescos, com `atual = false`.
3. **ATU-03** WHEN o proprietário abre "Nova pessoa" THEN the system SHALL mostrar a caixa "Atual" desmarcada.
4. **ATU-04** WHEN o proprietário abre "Editar pessoa" THEN the system SHALL mostrar a caixa "Atual" no estado gravado, e salvar sem tocar na caixa SHALL manter esse estado.
5. **ATU-05** WHEN o proprietário marca ou desmarca a caixa "Atual" e salva THEN the system SHALL gravar `atual` igual ao estado da caixa.

**Independent Test**: logado, editar uma pessoa, marcar "Atual", salvar, reabrir "Editar" e ver a caixa marcada; mudar só a biografia, salvar e ver a caixa ainda marcada.

---

### P1: Ver quem é atual ⭐ MVP

**User Story**: Como proprietário ou visitante, quero achar os atuais rapidamente.

**Acceptance Criteria**:

1. **ATU-06** WHILE uma pessoa tem `atual = true` the system SHALL desenhar o card dela na árvore com fundo na cor de destaque clara (`--accent-bg`) e borda de 2px na cor de destaque (`--accent`); os demais cards ficam como hoje.
2. **ATU-07** WHILE uma pessoa tem `atual = true` the system SHALL mostrar na ficha a linha "Atual" com o valor "Sim"; para quem não é atual, a ficha não mostra a linha.
3. **ATU-08** WHILE uma pessoa tem `atual = true` the system SHALL desenhar o card dela na lista de Pessoas com o mesmo fundo e borda do ATU-06.
4. **ATU-09** IF um visitante (sem login) tenta gravar `atual` THEN the system SHALL recusar a gravação (permissão do banco) e não mostrar a caixa, porque o formulário não abre para visitante.

**Independent Test**: com duas pessoas marcadas como atuais, abrir `/arvore`, afastar o zoom e achar os dois cards destacados; abrir a ficha de um e ver "Atual: Sim"; em `/pessoas`, ver os mesmos dois cards destacados; sair e conferir que não há como editar.

---

## Sources

- `supabase/schema.sql` - tabela `pessoas` e permissões.
- `src/components/pessoa/PessoaForm.jsx`, `PessoaFicha.jsx`, `src/components/arvore/PessoaNode.jsx`, `src/pages/Pessoas.jsx`, `src/App.css`.

## Plano de execução

1. **Banco e formulário** (ATU-01 a ATU-05, ATU-09): coluna em `schema.sql`, comando de migração no README, caixa "Atual" no `PessoaForm`.
2. **Destaque** (ATU-06 a ATU-08): classe no card da árvore e da lista, linha na ficha, estilo em `App.css`.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
