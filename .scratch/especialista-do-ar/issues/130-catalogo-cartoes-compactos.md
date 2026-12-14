# 130 — Catálogo: cartões compactos, sem foto, quatro por linha

**What to build:** a vitrine de `/aparelhos/` passa a mostrar **quatro cartões por linha** a partir de 1024 px — dois entre 640 e 1023 px, um abaixo disso — no formato compacto **sem foto**: cabeçalho com marca e modelo, faixa de três dados com capacidade, IDRS e Classe separada por hairline, e o tipo no pé. A seleção do catálogo usa o limite de 4 já entregue no ticket 129.

**Blocked by:** 128, 129.

**Skills:** `impeccable` — `reference/layout.md` (grade densa) e `reference/polish.md`. `design-taste-frontend` — `references/cards.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "compact list card spec row" --domain ux`.

**Status:** ready-for-agent

- [ ] Cartão sem foto e sem quadro reservado; nenhuma requisição de imagem na vitrine.
- [ ] Cabeçalho com marca e modelo; faixa de três dados com rótulo em mono; tipo no pé.
- [ ] Grade 4/2/1 colunas em ≥1024, 640–1023 e <640 px, com teto de 20 rem e cartão centralizado.
- [ ] O limite do catálogo continua 4 e o quinto id é barrado.
- [ ] A vitrine não entra na contagem, na ordenação nem no "Mostrar mais"; a legenda de altura reservada continua funcionando.
- [ ] Altura igual entre os cartões da mesma linha.
- [ ] Teste de build confere a grade, a ausência de `<img>`, a faixa de três dados e o tipo.
- [ ] Navegador real em 320/390/768/1024/1440 px: 1/1/2/4/4 colunas, sem overflow e sem CLS ao filtrar.
- [ ] `DESIGN.md`: "Vitrine de Aparelhos em destaque (catálogo)" com o formato compacto e os breakpoints.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm build:site` verdes.
- [ ] `Ticket: 130` na última linha do commit.
