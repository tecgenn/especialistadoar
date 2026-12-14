# 126 — Pesquisa avançada: seis capacidades exatas e o botão alinhado

**What to build:** o painel de pesquisa avançada deixa de partir o mercado em faixas. Os chips viram as seis capacidades curadas de `filtros.json` — 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h — e gravam a capacidade exata. O `<select>` de capacidade continua com todas as capacidades da base e "Todas as capacidades" como opção vazia, para quem tem um valor fora das seis. O botão "Pesquisa avançada" passa a alinhar com o campo "Marca, modelo ou tipo": mesma altura de controle, mesma linha de base, e o painel abre abaixo sem deslocar a grade.

**Blocked by:** None — can start immediately.

**Skills:** `design-taste-frontend` — `references/forms.md` (alinhamento de controles). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "filter chips toolbar alignment" --domain ux`.

**Status:** ready-for-agent

- [ ] Seis chips de capacidade exata; escolher um grava `btu` e limpa faixa.
- [ ] Select com todas as capacidades e "Todas as capacidades"; escolher limpa o chip.
- [ ] Links antigos com `btuMin`/`btuMax` continuam filtrando igual.
- [ ] O resumo de filtros mostra a capacidade exata, não um intervalo.
- [ ] Faixas e o módulo que as calculava saem, junto com o teste delas, se nada mais as consumir.
- [ ] Botão e campo na mesma linha, com a mesma altura em 320/390/768/1024/1440 px; nenhum salto de layout ao abrir o painel.
- [ ] `consulta.test.tsx` cobre chips, select, URL antiga e a ausência de faixas.
- [ ] `DESIGN.md`: "Painel de filtros" e "Barra de ferramentas do catálogo" com as seis capacidades e o alinhamento.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [ ] `Ticket: 126` na última linha do commit.
