# 133 — QA visual, documentação e fechamento da Fase 14

**What to build:** a fase está provada como foi entregue: cartões, tabela, pesquisa avançada e slider conferidos em navegador real nas seis larguras, sem overflow e sem salto de layout; `DESIGN.md` e `architecture.md` descrevem o que ficou; a rota de protótipo não existe em lugar nenhum.

**Blocked by:** 125, 126, 127, 128, 129, 130, 131, 132.

**Skills:** `impeccable` — `reference/craft-floor.md` e `reference/polish.md` (revisão final). `design-taste-frontend` — checker do próprio pacote.

**Status:** ready-for-agent

- [ ] Home, `/aparelhos/` e ficha em 320/390/414/768/1024/1440/1920 px: `scrollWidth === innerWidth` em todas.
- [ ] 4/2/1 colunas nas duas vitrines, conforme a tabela de `DESIGN.md`.
- [ ] Slider operando por mouse, toque, teclado e com movimento reduzido ativo.
- [ ] Dois links de oferta alcançáveis por teclado, com foco visível e nomes acessíveis distintos.
- [ ] Tabela sem a coluna Análise; linha destacada única; cabeçalho cinza.
- [ ] Seis chips de capacidade e select com todas as capacidades.
- [ ] Nenhuma rota de protótipo no build; nenhum texto, figura ou espaçamento novo fora do escopo.
- [ ] `DESIGN.md`, `architecture.md` e `CONTEXT.md` sem afirmação contraditória (grep por "faixa", "coluna Análise", "22px" do logo).
- [ ] `docs/agents/project-state.md` atualizado com a Fase 14 fechada e o registro de #125–#133.
- [ ] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes, com `data/build/` e `reports/` iguais a um build novo.
- [ ] `Ticket: 133` na última linha do commit.
