# STATE

## Decisions

- **AD-001** (2026-12-10) [parte de git substituída por AD-004] Sem git e sem testes automatizados. Pergunta: "Posso rodar git init e adicionar Vitest...?" Opção escolhida pelo usuário: "Sem git e sem testes". Consequência: sem commit por fatia, sem `check_commit.py`/`check_proofs.py`; a verificação é `bun run build` + `bun run lint` e roteiro manual.
- **AD-002** (2026-12-10) MVP dividido em 3 features: `pessoas` (Etapas 1–3), `parentescos` (Etapa 4), `arvore` (Etapas 5–6). Publicação no Netlify (Etapa 7) é passo manual com autorização explícita. Usuário: "3 features, Pessoas primeiro (Recomendado)".
- **AD-003** (2026-12-10) Gerenciador de pacotes: bun (o repositório tem `bun.lock`); o plano cita yarn, mas o lockfile manda.
- **AD-004** (2026-12-13) O projeto passou a ter git (commit inicial `7295ec8`, feito pelo usuário). Pergunta: "Quer que eu atualize essa decisão no `.specs/STATE.md`, para os próximos trabalhos passarem a fazer um commit por fatia?" Usuário: "sim, atualiza a decisão no STATE". Consequência: daqui em diante, um commit por fatia, com `check_commit.py` antes de cada um; testes automatizados continuam fora (AD-001), então `check_proofs.py` segue sem uso. Push e qualquer operação remota só com autorização explícita.

## Testing

Sem executor de testes, por decisão do usuário (AD-001). Portão: `bun run build && bun run lint`. Commit por fatia desde AD-004.

## Handoff

- Features `pessoas` e `parentescos`: validadas pelo usuário no Supabase real em 2026-12-13.
- Feature `arvore`: spec aprovada em 2026-12-13 (com ARV-15, botão Horizontal/Vertical); S1 (Dashboard), S2 (árvore React Flow + Dagre) e S3 (ficha pela árvore + redesenho) implementadas; `bun run build && bun run lint` verde. Instalados `@xyflow/react@13.1.0` e `@dagrejs/dagre@3.1.5`. Sem git na época (AD-001; git a partir de AD-004). Verifier não rodado (mesmo caminho das features anteriores).
- 2026-12-13: linhas trocadas por ponto de união (Q6 na spec, ARV-04/05/16/17). Cada casal vira um bloco único no Dagre (`src/utils/arvore.js`) para ninguém cair entre os cônjuges; peso de aresta não resolvia o empate na ordenação.
- Falta: usuário percorrer os Independent Tests da spec de `arvore` no navegador.
- Avisos do build: bundle JS de ~790 kB (>500 kB); dá para carregar `/arvore` sob demanda com `React.lazy` se incomodar.
- Feature `login`: spec aprovada em 2026-12-13. S1 (banco: permissões em `schema.sql`, README; `login.sql` removido, usuário recriou o banco) e S2 (entrar/sair: `SessaoProvider`, `src/sessao.js`, `pages/Entrar.jsx`, menu) implementadas; build e lint verdes. S3 (visitante só lê: `RequerLogin` em `/pessoas`, Início e ficha sem edição) implementada. Falta o usuário percorrer os Independent Tests da spec de `login`. Usuário recriou o banco com `schema.sql`.
- Feature `login`: commitada em `2c00d85`.
- Feature `responsivo`: spec aprovada em 2026-12-13; as 3 fatias foram commitadas (páginas/menu, modais, árvore), todas em `src/App.css`, com build e lint verdes. Conferido no Chrome headless: Início e árvore reais em 360, 768 e 1280px; card da lista e ficha (rodapé fixo) num HTML estático com o CSS do build. Falta o usuário percorrer os Independent Tests logado num celular de verdade (lista, formulário, toque e pinça na árvore).
- Feature `atual`: spec aprovada em 2026-12-13; 2 fatias commitadas (banco+formulário, destaque), build e lint verdes. **O banco existente precisa do `alter table` do README** (o usuário roda no SQL Editor) antes de salvar qualquer pessoa, senão o salvar falha. Destaque conferido num HTML estático com o CSS do build; falta o usuário percorrer os Independent Tests da spec.
- Etapa 7: publicado pelo usuário em https://arvore-jti.netlify.app/ (2026-12-13).
- Feature `tema`: spec aprovada em 2026-12-13; 1 fatia (botão ◐/☀/☾ no menu, `data-theme` resolvido no `<html>`, script anti-piscar no `index.html`), build e lint verdes. Conferido no Chrome via CDP: ciclo Sistema→Claro→Escuro, escolha guardada e reaplicada na recarga, Sistema acompanhando o aparelho, tema forçado contra o do aparelho (campo de data e árvore incluídos), menu logado numa linha em 360px. Falta publicar (push) e o usuário conferir no celular.
