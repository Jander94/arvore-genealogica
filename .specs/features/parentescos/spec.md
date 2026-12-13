# Parentescos Specification

**Approved**: 2026-12-13 - user: "Aprovado"

## Problem Statement

As pessoas já são cadastradas, mas não existe ligação entre elas e não há tela para ver os dados de uma pessoa. Esta feature entrega a ficha da pessoa e o cadastro e a remoção de pai, mãe e cônjuge (Etapa 4 do plano), base para a árvore da próxima feature.

## Goals

- [ ] Abrir a ficha de qualquer pessoa em `/pessoas` e ver seus dados e parentes (pai, mãe, cônjuges, filhos).
- [ ] Adicionar pai, mãe ou cônjuge escolhendo uma pessoa já cadastrada ou cadastrando uma nova, e remover um vínculo.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Irmãos e outros vínculos deduzidos (avós, tios) | Q3: a ficha mostra pai, mãe, cônjuges e filhos |
| "Adicionar filho" a partir da ficha do pai ou da mãe | O plano (4.8) só prevê Pai, Mãe e Cônjuge; o filho é ligado pela ficha dele |
| Trocar o tipo de um vínculo já gravado | Remove e adiciona de novo |
| Abrir a ficha pelo card da árvore | Feature `arvore` (AD-002) |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | O mesmo casal gravado duas vezes, em qualquer direção | PAR-17 |
| N2 | Uma pessoa ligada a si mesma | PAR-13 |
| N3 | Remover um vínculo sem confirmação | PAR-24 |
| N4 | Um segundo pai ou uma segunda mãe na mesma pessoa | PAR-15 |
| N5 | Perder os dados digitados de uma pessoa nova quando o salvamento falha | PAR-22 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| Um índice único parcial (`CREATE UNIQUE INDEX ... WHERE`) e um índice único sobre expressões (`least(a,b)`, `greatest(a,b)`) recusam a linha duplicada | doc | https://www.postgresql.org/docs/current/indexes-partial.html e https://www.postgresql.org/docs/current/indexes-expressional.html |
| `insert(...).select().single()` no supabase-js devolve a linha gravada, com o `id` gerado | doc | https://supabase.com/docs/reference/javascript/insert |
| O filtro `.or('pessoa_id.eq.X,parente_id.eq.X')` do supabase-js devolve as linhas que batem em qualquer uma das colunas | doc | https://supabase.com/docs/reference/javascript/or |
| Num projeto Supabase novo, a tabela só é acessível ao `anon` com `GRANT` além da policy | production | 2026-12-13: o usuário recebeu `42501 permission denied for table pessoas` até rodar o `grant` |

## Assumptions & Open Questions

None - every question was answered (see Answers).

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 mais de um pai ou mãe: "Um de cada (Recomendado)" - criteria PAR-15, PAR-16, PAR-17
- Q2 sexo x tipo: "Não validar, só sugerir (Recomendado)" - criteria PAR-19, PAR-20
- Q3 vínculos na ficha: "Pai, mãe, cônjuges, filhos (Recomendado)" - criteria PAR-04, PAR-05, PAR-06, Out of Scope
- Q4 remover parentesco: "Confirmar no modal (Recomendado)" - criteria PAR-24, PAR-25
- Q5 abrir a ficha: "Clicar no card. O card inteiro funciona como um "botão"" - criteria PAR-01, PAR-02
- Q6 pessoa gravada e vínculo não: "Mantém a pessoa e avisa (Recomendado)" - criteria PAR-23
- Q8 campos vazios omitidos e datas dd/mm/aaaa (recomendação apresentada com a spec): "Aprovado" - criteria PAR-03
- Q9 ciclos aceitos sem validar (recomendação apresentada com a spec): "Aprovado" - criteria PAR-27
- Q7 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria PAR-13, PAR-15, PAR-17, PAR-22, PAR-24

## User Stories

### P1: Ver a ficha da pessoa ⭐ MVP

**User Story**: Como proprietário, quero abrir a ficha de uma pessoa para ver seus dados e com quem ela está ligada.

**Acceptance Criteria**:

1. **PAR-01** WHEN o usuário clica em qualquer ponto do card de uma pessoa na lista de `/pessoas`, fora dos botões "Editar" e "Excluir", THEN the system SHALL abrir o modal da ficha dessa pessoa.
2. **PAR-02** WHEN o card tem o foco do teclado e o usuário tecla Enter THEN the system SHALL abrir a ficha dessa pessoa.
3. **PAR-03** The system SHALL mostrar na ficha o nome completo como título e Sexo, Data de nascimento, Data de falecimento, Local de nascimento e Biografia só quando preenchidos, com datas em dd/mm/aaaa.
4. **PAR-04** The system SHALL listar na ficha cada parente com o rótulo do vínculo e o nome completo, na ordem Pai, Mãe, Cônjuge, filhos, e em ordem alfabética dentro de cada grupo.
5. **PAR-05** The system SHALL mostrar um registro `CONJUGE` como "Cônjuge" nas fichas das duas pessoas.
6. **PAR-06** WHEN um registro `PAI` ou `MAE` tem a pessoa da ficha como `parente_id` THEN the system SHALL listar a pessoa de `pessoa_id` com o rótulo "Filho" (sexo M), "Filha" (sexo F) ou "Filho(a)" (sexo vazio).
7. **PAR-07** WHILE os parentes carregam the system SHALL mostrar "Carregando parentes...".
8. **PAR-08** IF a pessoa não tem parente THEN the system SHALL mostrar "Nenhum parente cadastrado.".
9. **PAR-09** IF o carregamento dos parentes falha THEN the system SHALL mostrar "Não foi possível carregar os parentes.".
10. **PAR-10** WHEN o usuário usa "Editar" na ficha THEN the system SHALL abrir o formulário de PES-16 preenchido e, ao salvar, mostrar os dados novos na ficha e na lista.
11. **PAR-11** WHEN o usuário usa "Excluir" na ficha e confirma no modal de PES-17 THEN the system SHALL fechar a ficha e tirar a pessoa da lista.

**Independent Test**: com Carlos ligado a João (PAI) no banco, clicar no card de João e ver "Filho Carlos"; clicar no card de Carlos e ver "Pai João".

---

### P1: Adicionar parente já cadastrado ⭐ MVP

**User Story**: Como proprietário, quero ligar a pessoa da ficha a alguém que já cadastrei.

**Acceptance Criteria**:

1. **PAR-12** WHEN o usuário usa "Adicionar parente" na ficha THEN the system SHALL abrir um modal com a escolha do tipo ("Pai", "Mãe", "Cônjuge"), um campo "Pesquisar", a lista de pessoas e o botão "Cadastrar nova pessoa".
2. **PAR-13** The system SHALL deixar fora da lista de escolha a pessoa da ficha e quem já tem com ela um vínculo do tipo escolhido, e filtrar a lista pelo campo "Pesquisar" como em PES-08.
3. **PAR-14** WHEN o usuário escolhe uma pessoa da lista THEN the system SHALL gravar `pessoa_id` = pessoa da ficha, `parente_id` = pessoa escolhida e `tipo` = tipo escolhido, fechar o modal e mostrar o novo parente na ficha.
4. **PAR-15** IF o tipo escolhido é "Pai" e a pessoa da ficha já tem pai THEN the system SHALL mostrar "Esta pessoa já tem pai cadastrado." e não permitir escolher pessoa nem cadastrar nova.
5. **PAR-16** IF o tipo escolhido é "Mãe" e a pessoa da ficha já tem mãe THEN the system SHALL mostrar "Esta pessoa já tem mãe cadastrada." e não permitir escolher pessoa nem cadastrar nova.
6. **PAR-17** The system SHALL ter em `supabase/schema.sql` índices únicos que recusam um segundo `PAI` ou `MAE` para o mesmo `pessoa_id` e o mesmo casal `CONJUGE` em qualquer direção, num bloco que roda também num banco já criado.
7. **PAR-18** IF a gravação do vínculo falha THEN the system SHALL manter o modal aberto e mostrar "Não foi possível adicionar o parentesco.".
8. **PAR-19** The system SHALL gravar o vínculo seja qual for o sexo do parente.
9. **PAR-27** WHEN o usuário escolhe como pai, mãe ou cônjuge alguém que já é descendente da pessoa da ficha THEN the system SHALL gravar o vínculo sem aviso.

**Independent Test**: abrir a ficha de Carlos, adicionar João como Pai e ver "Pai João"; tentar adicionar outro Pai e ver a mensagem de PAR-15.

---

### P1: Cadastrar nova pessoa como parente ⭐ MVP

**User Story**: Como proprietário, quero cadastrar o parente na hora, sem sair da ficha.

**Acceptance Criteria**:

1. **PAR-20** WHEN o usuário usa "Cadastrar nova pessoa" THEN the system SHALL abrir o formulário de PES-12 com Sexo preenchido como Masculino para Pai, Feminino para Mãe e vazio para Cônjuge, editável.
2. **PAR-21** WHEN o usuário salva com Nome preenchido THEN the system SHALL gravar a pessoa, gravar o vínculo do tipo escolhido com ela, fechar os modais de cadastro e mostrar o novo parente na ficha e a nova pessoa na lista.
3. **PAR-22** IF a gravação da pessoa falha THEN the system SHALL manter o formulário aberto com os dados digitados e mostrar "Não foi possível salvar.".
4. **PAR-23** IF a pessoa é gravada e a gravação do vínculo falha THEN the system SHALL manter a pessoa cadastrada, fechar o formulário e mostrar no modal "Adicionar parente" "Pessoa cadastrada, mas não foi possível registrar o parentesco.".

**Independent Test**: na ficha de Carlos, escolher Mãe, cadastrar "Maria" e ver "Mãe Maria" na ficha e Maria na lista.

---

### P1: Remover parentesco ⭐ MVP

**User Story**: Como proprietário, quero desfazer um vínculo cadastrado por engano.

**Acceptance Criteria**:

1. **PAR-24** WHEN o usuário usa "Remover" num parente da ficha THEN the system SHALL abrir um modal com o texto "Remover o vínculo <rótulo> com <nome completo>?" e os botões "Remover" e "Cancelar", antes de qualquer gravação.
2. **PAR-25** WHEN o usuário confirma THEN the system SHALL excluir o registro do vínculo e tirar o parente da ficha; WHEN cancela THEN nada muda.
3. **PAR-26** IF a remoção falha THEN the system SHALL manter o parente na ficha e mostrar "Não foi possível remover o parentesco.".

**Independent Test**: remover "Pai João" da ficha de Carlos, cancelar uma vez (continua), confirmar na segunda (some das fichas de Carlos e de João).

---

## Sources

- `docs/plano_implementacao.md` - seções 4.7, 4.8, 5.3, 6.2 (`parentescosService.js`) e Etapa 4.
- `.specs/features/pessoas/spec.md` - PES-08, PES-12, PES-14, PES-16, PES-17 reutilizados.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
