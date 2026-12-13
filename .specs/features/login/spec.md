# Login Specification

**Approved**: 2026-12-13 - user: "Aprovado, pode começar pelo banco"

## Problem Statement

Hoje qualquer pessoa com o endereço do app e a chave anon (que vai junto no frontend) pode ler, alterar e apagar a família inteira (plano, seção 5.5). Esta feature põe login por e-mail e senha só para o proprietário e restringe a escrita no banco a quem está logado. A árvore e as fichas continuam públicas, só para leitura (item 10.1 do plano, ajustado pela Q3).

## Goals

- [ ] Só o proprietário, logado, consegue criar, alterar ou excluir pessoas e parentescos, tanto pelo app quanto chamando a API direto.
- [ ] Um visitante sem login vê a árvore e as fichas, sem nenhuma ação de edição.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Tela de cadastro de usuário | Q2: cadastro público desligado; usuário criado no painel do Supabase |
| "Esqueci minha senha" | Q4: redefinição pelo painel do Supabase |
| Link mágico, login com Google | Q1: e-mail e senha |
| Papéis (editor x leitor), vários usuários com permissões diferentes | Q2: só o proprietário escreve |
| Coluna `user_id` / dados separados por usuário | Um único proprietário; nenhuma tabela muda de forma |
| Lista `/pessoas` para visitante | Q5: exige login |
| Publicação no Netlify | Passo manual com autorização explícita (AD-002) |
| Testes automatizados | AD-001 |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | Um visitante sem login criar, alterar ou excluir dados, mesmo chamando a API direto com a chave anon | AUT-02 |
| N2 | Alguém criar conta sozinho | AUT-03 |
| N3 | A chave `service_role` ir para o frontend | AUT-16 |
| N4 | Depois de "Sair", continuar aparecendo ações de edição | AUT-10 |

## External behavior

| Behavior relied on | Verified by | Evidence |
| --- | --- | --- |
| Requisição com sessão do Supabase Auth roda no Postgres com o role `authenticated`; sem sessão, com o role `anon` | doc | https://supabase.com/docs/guides/database/postgres/row-level-security (seção "authenticated and unauthenticated roles") |
| `supabase.auth.signInWithPassword({ email, password })` devolve `{ data, error }`; credencial errada vem como `error` com `code: 'invalid_credentials'` | doc | https://supabase.com/docs/reference/javascript/auth-signinwithpassword e https://supabase.com/docs/guides/auth/debugging/error-codes |
| Por padrão o cliente guarda a sessão no `localStorage` e renova o token sozinho (`persistSession` e `autoRefreshToken` ligados) | doc | https://supabase.com/docs/reference/javascript/initializing |
| `supabase.auth.onAuthStateChange` avisa login, logout e renovação; `getSession` lê a sessão salva no carregamento | doc | https://supabase.com/docs/reference/javascript/auth-onauthstatechange |
| O painel do Supabase tem a opção de desligar o cadastro de novos usuários ("Allow new users to sign up") e de criar usuário à mão (Authentication → Users → Add user) | doc | https://supabase.com/docs/guides/auth/general-configuration e https://supabase.com/docs/guides/auth/managing-user-data; o nome exato do menu pode variar com a versão do painel e é conferido no passo manual do README |
| Em projeto Supabase novo, a tabela só fica acessível a um role com `GRANT` além da policy | production | 2026-12-13: `42501 permission denied for table pessoas` até rodar o `grant` (feature `parentescos`) |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Restringir a escrita a um `user_id` fixo além do role `authenticated` | Não: a policy libera o role `authenticated` | Com o cadastro desligado (AUT-03), só existe o usuário que o proprietário criar; um id fixo no SQL obrigaria editar a policy a cada usuário novo | y - Q2 "Só você, sem cadastro" |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1 método de login: "E-mail e senha (Recomendado)" - criteria AUT-04, AUT-05, AUT-06, Out of Scope
- Q2 quem tem acesso: "Só você, sem cadastro (Recomendado)" - criteria AUT-03, AUT-08, Out of Scope, Assumptions
- Q3 o que o visitante vê: "Árvore pública só leitura" - criteria AUT-01, AUT-02, AUT-11, AUT-12
- Q4 recuperar senha: "Não, redefino pelo painel (Recomendado)" - Out of Scope
- Q5 o que mais o visitante vê: "Árvore e fichas (Recomendado)" - criteria AUT-11, AUT-12, AUT-13, Out of Scope
- Q6 duração da sessão: "Até clicar em 'Sair' (Recomendado)" - criteria AUT-09, AUT-10
- Q7 o que nunca pode acontecer: "A lista está completa (Recomendado)" - criteria AUT-01, AUT-02, AUT-03, AUT-10, AUT-16
- Q8 script de migração (o usuário apagou as tabelas e recriou o banco): "então pode adicionar tudo na schema.sql né? não precisa do login.sql certo?" - criteria AUT-01; o item 5 de Q7 (perder dados na migração) deixou de existir

## User Stories

### P1: Banco protegido ⭐ MVP

**User Story**: Como proprietário, quero que só eu, logado, consiga mudar os dados, mesmo que alguém use a API direto.

**Acceptance Criteria**:

1. **AUT-01** The system SHALL criar em `supabase/schema.sql` as policies e os grants do login: `select` para `anon`; `select`, `insert`, `update` e `delete` para `authenticated`; nenhum outro privilégio para os dois.
2. **AUT-02** IF uma requisição sem login (role `anon`) tenta inserir, alterar ou excluir em `pessoas` ou `parentescos` THEN the system SHALL recusá-la no banco, e WHEN ela só lê THEN the system SHALL devolver os dados.
3. **AUT-03** The system SHALL documentar no README, como passo manual, desligar o cadastro de novos usuários no painel do Supabase e criar o usuário do proprietário.
4. **AUT-16** The system SHALL ler do ambiente só `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, sem nenhuma referência a `service_role` no frontend (mantém PES-04).

**Independent Test**: num banco criado com `supabase/schema.sql`, sem login, um `insert` em `pessoas` com a chave anon (`curl`) é recusado e um `select` devolve as pessoas.

---

### P1: Entrar e sair ⭐ MVP

**User Story**: Como proprietário, quero entrar com e-mail e senha e continuar logado até sair.

**Acceptance Criteria**:

1. **AUT-04** WHEN o visitante usa "Entrar" no menu THEN the system SHALL abrir `/entrar` com os campos "E-mail" e "Senha" e o botão "Entrar".
2. **AUT-05** WHEN o usuário envia e-mail e senha corretos THEN the system SHALL abrir a sessão e levar a `/`, ou à rota protegida de onde veio (AUT-13).
3. **AUT-06** IF o e-mail ou a senha estão errados THEN the system SHALL mostrar "E-mail ou senha inválidos." e manter o e-mail digitado.
4. **AUT-07** IF o login falha por outro motivo THEN the system SHALL mostrar "Não foi possível entrar.".
5. **AUT-08** The system SHALL não oferecer nenhuma tela ou link de cadastro de usuário.
6. **AUT-09** WHILE há sessão the system SHALL mostrar no menu "Pessoas" e "Sair" no lugar de "Entrar" e manter a sessão depois de recarregar a página ou fechar o navegador.
7. **AUT-10** WHEN o usuário usa "Sair" THEN the system SHALL encerrar a sessão, levar a `/` e esconder todas as ações de edição.
8. **AUT-15** IF um usuário logado abre `/entrar` THEN the system SHALL levá-lo a `/`.

**Independent Test**: entrar com senha errada e ver a mensagem; entrar certo, fechar e reabrir o navegador e continuar logado; sair e ver "Entrar" de volta no menu.

---

### P1: Visitante só lê ⭐ MVP

**User Story**: Como visitante, quero ver a árvore da família sem poder mudar nada.

**Acceptance Criteria**:

1. **AUT-11** WHILE não há sessão the system SHALL mostrar no menu "Início", "Árvore" e "Entrar", e no Início só o card "Visualizar árvore genealógica".
2. **AUT-12** WHILE não há sessão the system SHALL abrir a árvore e as fichas sem os botões "Adicionar parente", "Editar", "Excluir" e "Remover".
3. **AUT-13** IF um visitante abre `/pessoas` THEN the system SHALL levá-lo a `/entrar` e, depois do login, de volta a `/pessoas`.
4. **AUT-14** WHILE a sessão salva ainda está sendo lida no carregamento da página the system SHALL não mostrar ações de edição e não redirecionar.

**Independent Test**: numa janela anônima, abrir `/arvore`, clicar num card e ver a ficha sem botões de edição; abrir `/pessoas` e cair em `/entrar`.

---

## Sources

- `docs/plano_implementacao.md` - seções 5.5 e 10.1.
- `.specs/features/pessoas/spec.md` - PES-04 (chave `service_role`).

## Plano de execução

1. **Banco** (AUT-01, AUT-02, AUT-03, AUT-16): policies e grants em `supabase/schema.sql`, seção no README. Depois: o proprietário recria o banco com o schema e faz o passo manual no painel.
2. **Entrar e sair** (AUT-04 a AUT-10, AUT-15): sessão lida uma vez num contexto React (`getSession` + `onAuthStateChange`), página `src/pages/Entrar.jsx`, rota `/entrar`, menu com "Entrar"/"Sair".
3. **Visitante só lê** (AUT-11 a AUT-14): rota `/pessoas` protegida com retorno, Início e ficha escondendo ações sem sessão.

**Slice gate**: `bun run build && bun run lint`
**Build**: `bun run build && bun run lint`
