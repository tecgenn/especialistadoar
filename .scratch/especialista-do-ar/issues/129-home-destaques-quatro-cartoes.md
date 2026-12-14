# 129 — Home: Aparelhos em destaque com quatro cartões e seleção até quatro

**What to build:** a vitrine "Aparelhos em destaque" da home passa a montar **quatro cartões iguais por linha** a partir de 1024 px, dois entre 640 e 1023 px e um abaixo disso, no formato compacto com o fundo cinza. A seleção aceita **até quatro** ids por capacidade, e o menu do `pnpm selecao` diz "até 4", barrando o quinto com aviso. Cada cartão tem teto de 20 rem e fica centralizado na célula.

**Blocked by:** 128.

**Skills:** `design-taste-frontend` — `references/layout-v4.md` (grade e teto de largura) e `references/cards.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "responsive card grid four columns" --domain ux`.

**Status:** ready-for-agent

- [ ] `LIMITE_DESTAQUES` e `LIMITE_CATALOGO` em 4; o menu do script anuncia "até 4" nos dois lugares.
- [ ] O quinto id é barrado com mensagem que nomeia a posição e o limite.
- [ ] Grade 4/2/1 colunas em ≥1024, 640–1023 e <640 px, com cartão de teto 20 rem centralizado.
- [ ] Cartão compacto: foto quadrada de 84 px, marca e modelo ao lado, placa 2×2, dois botões secundários e a faixa de oferta no pé.
- [ ] Altura igual entre os cartões da mesma linha; nenhum cartão mais alto que a linha.
- [ ] Sem lista curada, a regra automática devolve até 4 e a seção pode ficar com menos.
- [ ] A seção continua fora da contagem, da ordenação e da paginação, e não desloca nada abaixo.
- [ ] `selecao.test.ts` cobre o limite 4 e a mensagem; o build confere a grade com fixture de 4.
- [ ] Navegador real em 320/390/768/1024/1440/1920 px: 1/1/2/4/4/4 colunas, sem overflow.
- [ ] `DESIGN.md`: "Aparelhos em destaque (home)" com o formato C e a tabela de breakpoints.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm build:site` verdes.
- [ ] `Ticket: 129` na última linha do commit.
