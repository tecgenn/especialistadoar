# 127 — Tabela: sem a coluna Análise e com cabeçalho cinza

**What to build:** a tabela de Aparelhos perde a coluna "Análise" e o selo que morava nela. O Aparelho analisado continua marcado só pela linha — fundo `--foco` a 7% e barra interna de 3 px à esquerda — e o "Ver análise" da ficha não muda. O cabeçalho ganha fundo cinza (`--mineral` a 60% sobre `--giz`) para separar título de linha.

**Blocked by:** 125.

**Skills:** `impeccable` — `reference/layout.md` (tabela densa) e `reference/polish.md`. `design-taste-frontend` — `references/tables.md`.

**Status:** ready-for-agent

- [ ] Sem `<col>`, sem `<th>`, sem célula e sem componente de selo de Análise; a condição que ligava a coluna saiu.
- [ ] Linha analisada com fundo e barra; nenhuma outra marca visual.
- [ ] Cabeçalho cinza, sticky, com a hairline inferior mantida.
- [ ] Largura das colunas de dados não muda ao filtrar por marca ou capacidade.
- [ ] `consulta.test.tsx` afirma a ausência da coluna e a presença do destaque na linha.
- [ ] Navegador real em 320/390/768/1024/1440 px: nenhuma coluna órfã e nenhum overflow horizontal novo.
- [ ] `DESIGN.md`: "Tabela", "Tabela de Aparelhos" e a nota do marcador da linha revisadas.
- [ ] `architecture.md`: a saída da coluna e o que ficou no lugar.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [ ] `Ticket: 127` na última linha do commit.
