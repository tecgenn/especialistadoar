# 160 — Aparelhos: corpo da página na largura do shell

**What to build:** a página `/aparelhos/` deixa de usar a variante `ampla` do
shell (o `main` sem teto, mais largo que o cabeçalho e o rodapé) e passa à
largura padrão (`shell`, `--largura-shell` 90 rem), alinhada com as demais
rotas. A variante `ampla`, que só o catálogo usava, sai do código: a prop
`largura` do `Base.astro`, as regras `body[data-largura="ampla"]` do
`global.css`, os testes e a documentação (`DESIGN.md`, `architecture.md`).

Origem: correção pós-Fase 17 — o cabeçalho e os menus já foram alinhados ao
teto do shell na Fase 16 (ticket 145), mas o `main` do catálogo continuou
full-bleed, deixando o corpo da página mais largo que o cabeçalho e o rodapé.

**Blocked by:** None — can start immediately.

**Skills:** impeccable

**Status:** done

- [x] `/aparelhos/` usa a largura `shell` (prop removida, default do `Base`); a variante `ampla` não existe mais em `Base.astro`, `global.css` nem nos testes.
- [x] Comentários de `global.css`, `Base.astro` e `consulta.test.tsx` atualizados; `DESIGN.md` e `docs/agents/architecture.md` sincronizados.
- [x] QA em navegador real (agent-browser) em 1440/1920/320/390/768/1024 px: `scrollWidth === innerWidth` em todas; `main`, `.site-header-inner` e o `footer` alinhados 240–1680 px em 1920 px (shell 90 rem).
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes.
- [x] `Ticket: 160` na última linha do commit.
