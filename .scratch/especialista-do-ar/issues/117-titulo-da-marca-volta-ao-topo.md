# 117 — Título da marca volta ao topo na home

**What to build:** na home, clicar em "Especialista do Ar" no cabeçalho deixa de navegar para `/` e passa a rolar a página ao topo, devolvendo o foco ao H1. O link continua sendo `/` e nas demais rotas nada muda; sem JavaScript, o clique navega para a home como hoje, sem `#` na URL.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/harden.md` (progressão e fallback sem JS) e `reference/adapt.md` (comportamento por rota).

**Status:** ready-for-agent

- [ ] O link da marca mantém `href="/"` e o nome acessível "Especialista do Ar".
- [ ] Só na home, um script inline intercepta o clique, chama `preventDefault` e rola ao topo com `behavior: "smooth"`; em `prefers-reduced-motion: reduce`, a rolagem é instantânea.
- [ ] O H1 da home recebe `tabindex="-1"` e o foco programático, sem anel de foco em clique de ponteiro e com foco visível em teclado.
- [ ] Em qualquer outra rota, o link navega para `/` como antes; nenhum script é ligado.
- [ ] Sem JavaScript, o link navega para `/` e a URL não ganha `#`.
- [ ] O teste de build afirma o gancho/script na home e a ausência do gancho nas outras rotas; verificado no navegador em 1440 e 390 px.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` (foco no build) e `pnpm build:site` verdes.
- [ ] `DESIGN.md` (Cabeçalho) e `docs/agents/project-state.md` atualizados no mesmo commit; `Ticket: 117` na última linha.

## Notas

- A marca não vira âncora `#topo`: o destino continua sendo a home, e o comportamento é uma melhoria progressiva.
- O foco no H1 não deve deslocar a rolagem de volta para o meio da página; o `scrollTo` acontece antes do foco e o H1 fica no topo do documento.
- Se o navegador não suportar `behavior: "smooth"`, a chamada cai no comportamento padrão sem quebrar.
