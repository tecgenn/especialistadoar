# 141 — Assistente: QA visual, documentação e fechamento da página única

**What to build:** a página única do Assistente é fechada com QA em navegador real nas seis larguras, documentação sincronizada e a suíte completa verde. O protótipo descartável sai do build: a rota `/prototipo-fase15` não existe no site e os arquivos ficam em `.scratch/prototipo-fase15/rodada2.astro` e `.scratch/prototipo-fase15/rodada2-PrototipoFase15.tsx`. `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` refletem a página única, os grupos numerados, o painel lateral e a saída do trilho e de `etapaInicial`.

**Blocked by:** 140.

**Skills:** `impeccable` — `reference/polish.md`, `reference/audit.md` e `reference/craft-floor.md`. `agent-browser` (CLI global) — QA em navegador real nas seis larguras.

**Status:** done

- [x] QA em navegador real (`pnpm preview:site`, 1440×900 e 390×844 primeiro): duas colunas iguais e painel sticky em 1440, resultado ao vivo, estado de espera, suposições/orientações lado a lado, aviso em largura total, cartões de Aparelhos inalterados, sem overflow em 320/390/768/1024/1440/1920 px, foco visível e contadores operando.
- [x] `DESIGN.md` (seção Assistente), `CONTEXT.md` (Assistente, Etapa, remoção de Trilho, Segmentado de pessoas), `architecture.md` (bullet do assistente e lista de ilhas) e `project-state.md` (Frontier + Completed) sincronizados.
- [x] Nenhuma rota de protótipo no build; protótipo preservado em `.scratch/prototipo-fase15/` fora do build.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes.
- [x] `Ticket: 141` na última linha do commit.

## Comments

- **2026-12-18** — QA em navegador real (`agent-browser`, dev server local): em 1440 e 1920 o `.assistente-layout` tem duas colunas iguais (656/656 px), painel lateral `sticky`, fator com detalhe de 12 px, extras em duas colunas (656/656 px) e aviso em largura total (1326 px no shell de 1344 px); vitrine 1344 px; sem barra de progresso nem botões de etapa; sem overflow em 320/390/768/1024/1440/1920; estado de espera no carregamento e resultado ao vivo (Sala + Sol à tarde + 24 m² + 1 pessoa → 18.000 BTU/h, extras, vitrine, `Recomeçar`, URL `?ambiente=sala&forma=metros&area=24&sol=tarde&pessoas=1`). Protótipo removido do build e preservado em `.scratch/prototipo-fase15/rodada2.astro` e `rodada2-PrototipoFase15.tsx`. `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados. `pnpm test` (948 testes), `pnpm lint`, `pnpm typecheck` e `pnpm build:site` verdes.
