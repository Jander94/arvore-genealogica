# Pessoas Specification

**Approved**: 2026-12-10 - user: "aprovado, pode começar"

## Problem Statement

O proprietário precisa cadastrar as pessoas da família antes de registrar parentescos e ver a árvore. Hoje o projeto é o template do Vite: sem rotas, sem banco, sem telas. Esta feature entrega a base (rotas, layout, Supabase) e o gerenciamento de pessoas (Etapas 1–3 do plano).

## Goals

- [ ] Navegar entre `/`, `/arvore` e `/pessoas` num layout comum.
- [ ] Cadastrar, listar, pesquisar, editar e excluir pessoas persistidas no Supabase.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Ficha (modal de visualização) da pessoa | Etapa 4 - feature `parentescos` (AD-002) |
| Adicionar/remover parentesco | Feature `parentescos` (AD-002); só o schema da tabela entra aqui |
| Árvore (React Flow + Dagre) e cards do Dashboard | Feature `arvore` (AD-002); `/` e `/arvore` ficam como páginas com título |
| Publicação no Netlify | Passo manual com autorização explícita (AD-002) |
| Login, RLS restritivo, imagens, GEDCOM | Melhorias futuras do plano (seção 10) |
| git e testes automatizados | Decisão do usuário (AD-001) |
| Criação do projeto Supabase e execução do SQL | Feita pelo usuário; projeto ainda não existe (Q4) |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | A chave `service_role` aparecer no frontend | PES-04 |
| N2 | Excluir uma pessoa sem confirmação | PES-17 |
| N3 | Perder os dados digitados quando o salvamento falha | PES-14 |
| N4 | Sobrar parentesco apontando para pessoa excluída | PES-03 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| `ON DELETE CASCADE` numa FK apaga as linhas de `parentescos` quando a pessoa é excluída | doc | https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK |
| Com RLS habilitado, uma policy `using (true)` / `with check (true)` para o role `anon` libera select/insert/update/delete pela chave anon | doc | https://supabase.com/docs/guides/database/postgres/row-level-security |
| `supabase-js` não lança exceção em erro de consulta: devolve `{ data, error }` | doc | https://supabase.com/docs/reference/javascript/select |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Onde roda a pesquisa | No navegador, sobre a lista já carregada, normalizando acentos com `String.prototype.normalize('NFD')` | Uma família cabe na memória; evita extensão `unaccent` no banco | y - Q5 (técnico, decorre da resposta) |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 divisão do MVP: "3 features, Pessoas primeiro (Recomendado)" - AD-002, Out of Scope
- Q2 git e testes: "Sem git e sem testes" - AD-001, Out of Scope
- Q3 valores de sexo: "M / F / vazio (Recomendado)" - PES-05
- Q4 projeto Supabase: "Ainda não criei" - PES-06, Out of Scope
- Q5 pesquisa e ordem (opção acrescenta à recomendada "Nome ou sobrenome, A–Z"): "Ignorar acentos também" - PES-07, PES-08
- Q6 falecimento antes do nascimento: "Aceita sem validar (Recomendado)" - PES-20
- Q7 confirmação de exclusão: "Modal próprio" - PES-17
- Q8 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria PES-03, PES-04, PES-14, PES-17

## User Stories

### P1: Base navegável conectada ao Supabase ⭐ MVP

**User Story**: Como proprietário, quero navegar entre as telas e ter o banco pronto, para começar a cadastrar a família.

**Acceptance Criteria**:

1. **PES-01** The system SHALL exibir as rotas `/` (título "Árvore Genealógica"), `/arvore` (título "Árvore") e `/pessoas` (título "Pessoas") dentro de um layout com links "Início", "Árvore" e "Pessoas".
2. **PES-02** The system SHALL fornecer `supabase/schema.sql` criando a tabela `pessoas` com os campos da seção 5.2 do plano, `id` UUID gerado e só `nome` obrigatório.
3. **PES-03** The system SHALL criar em `supabase/schema.sql` a tabela `parentescos` (seção 5.3) com FKs `ON DELETE CASCADE` para `pessoas.id`, `CHECK (pessoa_id <> parente_id)`, `UNIQUE (pessoa_id, parente_id, tipo)` e `CHECK (tipo IN ('PAI','MAE','CONJUGE'))`.
4. **PES-04** The system SHALL ler a conexão apenas de `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, num único módulo `src/services/supabase.js`, sem nenhuma referência a `service_role` no código do frontend.
5. **PES-05** The system SHALL aceitar em `pessoas.sexo` somente `'M'`, `'F'` ou NULL, exibidos como "Masculino", "Feminino" ou nada.
6. **PES-06** The system SHALL fornecer `.env.example` com as duas variáveis vazias e documentar no README como criar o projeto, rodar o SQL e o aviso de segurança da seção 5.5.

**Independent Test**: `bun run dev`, clicar nos três links e ver cada título; rodar o SQL num projeto Supabase novo sem erro.

---

### P1: Listar e pesquisar pessoas ⭐ MVP

**User Story**: Como proprietário, quero ver e pesquisar as pessoas cadastradas.

**Acceptance Criteria**:

1. **PES-07** WHEN o usuário abre `/pessoas` THEN the system SHALL listar todas as pessoas pelo nome completo (nome + sobrenome), em ordem alfabética de nome e depois sobrenome.
2. **PES-08** WHEN o usuário digita no campo "Pesquisar" THEN the system SHALL mostrar só as pessoas cujo nome ou sobrenome contém o texto, sem diferenciar maiúsculas nem acentos ("joao" acha "João").
3. **PES-09** WHILE a lista carrega the system SHALL mostrar "Carregando...".
4. **PES-10** IF não há pessoa cadastrada THEN the system SHALL mostrar "Nenhuma pessoa cadastrada.", e IF a pesquisa não encontra ninguém THEN "Nenhuma pessoa encontrada.".
5. **PES-11** IF o carregamento falha THEN the system SHALL mostrar "Não foi possível carregar as pessoas.".

**Independent Test**: com pessoas no banco, abrir `/pessoas`, digitar parte de um sobrenome e ver a lista filtrada.

---

### P1: Cadastrar e editar pessoa ⭐ MVP

**User Story**: Como proprietário, quero cadastrar e corrigir os dados de uma pessoa, mesmo incompletos.

**Acceptance Criteria**:

1. **PES-12** WHEN o usuário usa "Nova pessoa" THEN the system SHALL abrir um modal com os campos Nome, Sobrenome, Sexo, Data de nascimento, Data de falecimento, Local de nascimento e Biografia, todos vazios.
2. **PES-13** WHEN o usuário salva com Nome preenchido THEN the system SHALL gravar a pessoa, gravar campos opcionais vazios como NULL, fechar o modal e mostrá-la na lista.
3. **PES-14** IF o salvamento falha THEN the system SHALL manter o modal aberto com os dados digitados e mostrar "Não foi possível salvar.".
4. **PES-15** IF o Nome está vazio ou só com espaços THEN the system SHALL não gravar e mostrar "Informe o nome.".
5. **PES-20** WHEN o usuário salva uma data de falecimento anterior à de nascimento THEN the system SHALL gravar sem aviso.
6. **PES-16** WHEN o usuário usa "Editar" numa pessoa da lista THEN the system SHALL abrir o mesmo modal preenchido e, ao salvar, gravar as alterações e atualizar a lista.

**Independent Test**: cadastrar "Ana" só com nome, editar para incluir sobrenome, ver a lista atualizada.

---

### P1: Excluir pessoa ⭐ MVP

**User Story**: Como proprietário, quero excluir uma pessoa cadastrada por engano.

**Acceptance Criteria**:

1. **PES-17** WHEN o usuário usa "Excluir" numa pessoa THEN the system SHALL abrir um modal do próprio app com o texto "Excluir <nome completo>? Os parentescos dessa pessoa também serão removidos." e os botões "Excluir" e "Cancelar", antes de qualquer gravação.
2. **PES-18** WHEN o usuário confirma THEN the system SHALL excluir a pessoa e removê-la da lista; WHEN cancela THEN nada muda.
3. **PES-19** IF a exclusão falha THEN the system SHALL manter a pessoa na lista e mostrar "Não foi possível excluir.".

**Independent Test**: excluir uma pessoa, cancelar uma vez (continua na lista), confirmar na segunda (some da lista e do banco).

---

## Sources

- `docs/plano_implementacao.md` - seções 4.1, 4.4–4.6, 4.9, 5, 6.1–6.2 e Etapas 1–3.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
