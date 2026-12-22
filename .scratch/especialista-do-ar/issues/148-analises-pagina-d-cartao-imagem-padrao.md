# 148 — Página `/analises/` na variante D com imagem padrão

**What to build:** a página `/analises/` passa a listar as Análises em grade de **duas colunas** no desktop (uma no celular), com o cartão D aprovado: superfície mineral com hairline de 1 px e raio de 14 px; imagem padrão decorativa em bloco 4:3 de 128 px à esquerda; linha de marca + capacidade em mono, modelo em mono e título ao lado da imagem; resumo na largura toda (até 3 linhas no desktop, sem corte no celular); ações em grade de duas colunas, separadas por hairline, com `Ler análise →` no botão primário e `Ficha técnica` no secundário, ambos com 44 px de altura. A numeração ordinal e a legenda de prancha saem. A página sai da coluna de leitura para a largura de shell, com teto de 74 rem no conteúdo; cabeçalho e rodapé não mudam. A imagem padrão é um `.webp` único (split branco genérico frontal, 1184×880, já gerado no protótipo), decorativa (`alt=""`, `aria-hidden="true"`), e ainda não substitui as imagens dos cartões das outras páginas — isso é o #149. O estado degradado (Aparelho fora da tabela atual) é preservado. `DESIGN.md` e os testes do build são atualizados no mesmo commit.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/layout.md`, `reference/polish.md` e `reference/craft-floor.md`. `ui-ux-pro-max` — `scripts/search.py "editorial product card layout" --domain style` e `scripts/search.py "card grid whitespace density hierarchy" --domain ux`. `prototype` — variante D aprovada em `.scratch/prototipo-fase17/`. `agent-browser` — QA em navegador real nas seis larguras.

**Status:** ready-for-agent

- [ ] Grade de duas colunas no desktop (vão de 16 px) e uma abaixo de 760 px; conteúdo com teto de 74 rem; página na largura de shell; zero overflow horizontal em 320/390/768/1024/1440/1920 px.
- [ ] Cartão D com imagem padrão decorativa em bloco 4:3 de 128 px à esquerda; marca + capacidade em mono `0.6875rem`, modelo em mono `0.76rem` e título `1.3rem` ao lado da imagem; resumo `0.86rem` com até 3 linhas no desktop e sem corte no celular.
- [ ] Ações em grade 1fr 1fr com hairline superior, `Ler análise →` no primário e `Ficha técnica` no secundário, `min-height: 44px`; sem `indice-prancha-legenda` nem ordinal; imagem com `alt=""` e `aria-hidden="true"` e sem foto de abertura da Análise.
- [ ] Hover e foco do cartão (borda `--azul-frio`, foco `--foco`, título sublinhado), foco visível nos botões e links; Aparelho ausente mostra "Fora da tabela atual" e não mostra `Ficha técnica`.
- [ ] Imagem padrão salva nos assets do site a partir de `.scratch/prototipo-fase17/assets/ar-condicionado-padrao.webp` (1184×880, `.webp`) com helper/constante para os cartões; `imagemDaAnalise` continua existindo para a abertura e o `og:image`.
- [ ] `DESIGN.md` atualizado no mesmo commit: grade, cartão D, imagem padrão no índice, remoção de legenda/ordinal e largura da rota; frases antigas sobre pranchas/legenda que ficarem contraditórias saem.
- [ ] Testes de build/Análises cobrindo grade, markup do cartão D, imagem padrão decorativa, ausência de legenda/ordinal e estado degradado; `pnpm build`, `pnpm build:site`, `pnpm lint`, `pnpm typecheck` e a suíte focada verdes; artefatos derivados regenerados se mudarem.
- [ ] `Ticket: 148` na última linha do commit.
