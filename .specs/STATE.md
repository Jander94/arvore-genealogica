# STATE

## Decisions

- **AD-001** (2026-12-10) Sem git e sem testes automatizados. Pergunta: "Posso rodar git init e adicionar Vitest...?" Opção escolhida pelo usuário: "Sem git e sem testes". Consequência: sem commit por fatia, sem `check_commit.py`/`check_proofs.py`; a verificação é `bun run build` + `bun run lint` e roteiro manual.
- **AD-002** (2026-12-10) MVP dividido em 3 features: `pessoas` (Etapas 1–3), `parentescos` (Etapa 4), `arvore` (Etapas 5–6). Publicação no Netlify (Etapa 7) é passo manual com autorização explícita. Usuário: "3 features, Pessoas primeiro (Recomendado)".
- **AD-003** (2026-12-10) Gerenciador de pacotes: bun (o repositório tem `bun.lock`); o plano cita yarn, mas o lockfile manda.

## Testing

Sem executor de testes, por decisão do usuário (AD-001). Portão: `bun run build && bun run lint`.

## Handoff

- Features `pessoas` e `parentescos`: validadas pelo usuário no Supabase real em 2026-12-13.
- Feature `arvore`: spec aprovada em 2026-12-13 (com ARV-15, botão Horizontal/Vertical); S1 (Dashboard), S2 (árvore React Flow + Dagre) e S3 (ficha pela árvore + redesenho) implementadas; `bun run build && bun run lint` verde. Instalados `@xyflow/react@13.1.0` e `@dagrejs/dagre@3.1.5`. Sem git (AD-001). Verifier não rodado (mesmo caminho das features anteriores).
- 2026-12-13: linhas trocadas por ponto de união (Q6 na spec, ARV-04/05/16/17). Cada casal vira um bloco único no Dagre (`src/utils/arvore.js`) para ninguém cair entre os cônjuges; peso de aresta não resolvia o empate na ordenação.
- Falta: usuário percorrer os Independent Tests da spec de `arvore` no navegador.
- Avisos do build: bundle JS de ~790 kB (>500 kB); dá para carregar `/arvore` sob demanda com `React.lazy` se incomodar.
- Feature `login`: spec aprovada em 2026-12-13. S1 (banco: permissões em `schema.sql`, README; `login.sql` removido, usuário recriou o banco) e S2 (entrar/sair: `SessaoProvider`, `src/sessao.js`, `pages/Entrar.jsx`, menu) implementadas; build e lint verdes. S3 (visitante só lê: `RequerLogin` em `/pessoas`, Início e ficha sem edição) implementada. Falta o usuário percorrer os Independent Tests da spec de `login`. Usuário recriou o banco com `schema.sql`.
- Próximo: Etapa 7 (publicação no Netlify), só com autorização explícita (AD-002).
