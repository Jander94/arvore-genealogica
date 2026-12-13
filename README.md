# Árvore Genealógica

Aplicação pessoal para cadastrar a família e ver a árvore genealógica. React + Vite + Supabase. Escopo e decisões em [docs/plano_implementacao.md](docs/plano_implementacao.md).

## Rodar localmente

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor** do projeto, cole e rode [supabase/schema.sql](supabase/schema.sql).
3. Copie `.env.example` para `.env.local` e preencha com a **Project URL** e a chave **anon/public** (Project Settings → API). Nunca use a chave `service_role` aqui.
4. `bun install` e `bun run dev`.

## Segurança

Esta versão não tem login. O schema cria políticas RLS que liberam leitura e escrita para o role `anon` em `pessoas` e `parentescos`. A chave anon vai no JavaScript do site, então qualquer pessoa que encontre o endereço pode consultar e alterar os dados. Não cadastre informações privadas ou sensíveis até existir autenticação.
