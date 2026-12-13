# Árvore Genealógica

Aplicação pessoal para cadastrar a família e ver a árvore genealógica. React + Vite + Supabase. Escopo e decisões em [docs/plano_implementacao.md](docs/plano_implementacao.md).

## Rodar localmente

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor** do projeto, cole e rode [supabase/schema.sql](supabase/schema.sql).
3. Copie `.env.example` para `.env.local` e preencha com a **Project URL** e a chave **anon/public** (Project Settings → API). Nunca use a chave `service_role` aqui.
4. Faça a configuração de login abaixo.
5. `bun install` e `bun run dev`.

### Banco criado antes da coluna "atual"

Se o seu banco foi criado antes da opção "Atual", rode uma vez no **SQL Editor** (mantém todas as pessoas, marcadas como não atuais):

```sql
alter table pessoas add column if not exists atual boolean not null default false;
```

## Login (passo manual no painel do Supabase)

Só o proprietário entra; não existe tela de cadastro no app.

1. **Desligue o cadastro público**: Authentication → Sign In / Providers (em versões antigas, Authentication → Settings) → desmarque **Allow new users to sign up** e salve.
2. **Crie o seu usuário**: Authentication → Users → **Add user** → **Create new user**, com e-mail e senha, marcando **Auto Confirm User**.

Os nomes dos menus mudam entre versões do painel; se algum não bater, procure pela opção equivalente.

Esqueceu a senha? Abra o seu usuário em Authentication → Users e use a opção de redefinir a senha ou de enviar o e-mail de recuperação.

## Publicar no Netlify

O [netlify.toml](netlify.toml) já define o build (`npm run build`, pasta `dist`), a versão do Node e o redirecionamento das rotas.

1. Envie o repositório para o GitHub (`git push`).
2. No Netlify: **Add new project → Import an existing project → GitHub**, escolha o repositório e confirme. Os campos de build vêm do `netlify.toml`; não precisa preencher.
3. Antes do primeiro deploy (ou depois, seguido de **Deploys → Trigger deploy**), em **Project configuration → Environment variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os mesmos valores do `.env.local`. Nunca a `service_role`.
4. No Supabase, em **Authentication → URL Configuration**, troque o **Site URL** pelo endereço do Netlify (ex.: `https://seu-site.netlify.app`), para os e-mails de recuperação de senha apontarem para o site.
5. Abra o site, entre direto em `/arvore` e dê F5 (não pode dar 404), e faça login.

Daí em diante, cada `git push` na `main` publica de novo sozinho. As variáveis `VITE_*` entram no build: se mudar alguma, dispare um novo deploy.

O plano gratuito do Supabase pausa o projeto após cerca de uma semana sem acesso; o site fica no ar, mas os dados só voltam depois de reativar o projeto no painel do Supabase.

## Segurança

- Visitante sem login (role `anon`): **só lê** `pessoas` e `parentescos`. O banco recusa qualquer inserção, alteração ou exclusão, mesmo chamando a API direto com a chave anon.
- Proprietário logado (role `authenticated`): lê e grava. Como o cadastro público está desligado, o único usuário é o que você criar no painel. Se o cadastro for religado, qualquer pessoa que criar conta poderá gravar.
- A árvore é **pública para leitura**: quem tiver o endereço vê nomes, datas, locais e biografias. Não cadastre informações que não podem ser públicas.
- Nunca coloque a chave `service_role` no frontend: ela ignora o RLS.
