# 123 — QA, documentação e fechamento do adendo da Fase 13

**What to build:** fechar o adendo de 2026-12-06 com a mesma régua dos QA da fase: navegador real nas seis larguras, teclado, foco, contraste, `axe`, `impeccable detect`, suíte completa e build que reproduz os artefatos. No mesmo commit, sincronizar a documentação normativa — ADR-0027 novo, notas nos ADR-0026 e ADR-0010, `DESIGN.md`, `CONTEXT.md`, arquitetura, README, spec e estado — e registrar o fechamento. Nenhuma feature nova entra aqui; só correção do que o QA encontrar.

**Blocked by:** 117, 120, 121, 122, 124.

**Skills:** `impeccable` — `reference/audit.md`, `reference/polish.md`, `reference/harden.md` e `reference/document.md`. `design-taste-frontend` — `references/gate.md` e `references/perf.md`. `seo-audit` para conferir H1, título, description, canonical e JSON-LD. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "accessibility focus contrast" --domain ux`; declarar a ausência de verbete para "vitrine curada" e seguir o `DESIGN.md`.

**Status:** done

## Navegador e acessibilidade

- [x] 320, 390, 414, 768, 1024, 1440 e 1920 px sem overflow horizontal (`scrollWidth === innerWidth`) — 0 px na home, no catálogo, na comparação e no Assistente nas sete larguras.
- [x] Hero: card só no desktop; posição sob a frase; crossfade de 180 ms (opacity 0,853 a 72 ms); troca de capacidade; esmaecido fora das 6 capacidades e nas chaves `null` (verificado em 18.000/22.000/24.000); nenhuma imagem do card no mobile; `prefers-reduced-motion` sem fade (~0 s).
- [x] Card do hero: placa completa, "Ver análise", "Ver ficha técnica", Oferta com `rel="sponsored nofollow noopener"`, `target="_blank"` e aviso acessível; foco visível (anel ciano de 2 px); alvos de 44 px (56 px na Oferta); contraste do estado esmaecido com AA no texto (CTA `#0a1f22` sobre `#ececeb`).
- [x] Catálogo: **até 3** cartões fixos no formato retangular — a seleção atual tem 2 —, sem foto, sem título/selo de Análise, sob “Aparelhos em destaque”, com placa/ações/Oferta; legenda nos dois estados, nenhum salto de altura ao filtrar, tabela abaixo sem deslocamento. **Correção do QA:** o `retangular` horizontal a partir de 768 px não cabia nos ~292 px da grade de três colunas; passou a uma coluna em todas as larguras.
- [x] Comparação: slots com placa, custo, "Trocar" e "Remover"; sem imagem; matriz sem CTA.
- [x] Assistente: **até 3** cartões com foto ao final — hoje 1 em 9.000/12.000 —, imagem lazy e `alt`, links corretos; a leitura antecede os cartões.
- [x] Marca: clique na home volta ao topo (`scrollY = 0`) e foca o H1; nas outras rotas navega para `/`; sem JS, navega para `/`.
- [x] `axe` (WCAG2A/WCAG2AA) sem violações a 1440 e 390 px nas quatro rotas; `impeccable detect` sem categoria nova (o `radial-halo` é a atmosfera documentada do #113, mantida como lavagem radial e grão, e o `side-tab` é o marcador de linha analisada, anterior ao adendo).
- [x] Screenshots antes/depois em 1440 e 390 px anexados ao ticket (`screenshots/123/`), mais o catálogo em 390/768/1024/1440.

## Performance

- [x] PSI/Lighthouse mobile antes/depois: PSI fora de cota (**429**); Lighthouse local no mesmo preset contra o commit anterior ao adendo (`66eae0d`): **96/96 no mediano**, LCP 2.510 → 2.636 ms, CLS 0, TBT 0–29,5 ms, bytes 274.382 → 317.965 (+43,6 KB, ~42 KB da imagem do rodapé, `lazy`, pedida pelo produto), 18 → 20 requisições. A URL publicada fica para a verificação humana no merge.
- [x] Lighthouse desktop antes/depois: **100/100**, LCP 619 → 642 ms, CLS 0, TBT 0; bytes 313.413 → 373.272 (+59,9 KB: rodapé, foto do card do hero e logos da loja), 18 → 23 requisições; a imagem do card inicial é a única eager (`fetchpriority="low"`) e as demais são lazy; a altura do quadro é fixa.
- [x] Orçamento de fontes e tokens inalterado; nenhuma biblioteca nova; nenhum JSON novo no cliente; nenhuma ilha nova.
- [x] `pnpm build` reproduz `data/build` e `reports` byte a byte; `pnpm build:site` verde (2.434 páginas).

## Documentação

- [x] `docs/adr/0027-selecao-de-vitrines-e-cartao-do-hero.md` novo, com status aceito, contexto, decisão, alternativas e consequências; invariante **Análise + Oferta criadas juntas** e o catálogo como cartão de Aparelho, não de Análise.
- [x] `docs/adr/0026-home-editorial-com-atmosfera.md`: revisão datada de 2026-12-06 (card do hero desktop-only, vitrine curada, crossfade permitido, carrossel ainda proibido).
- [x] `docs/adr/0010-ofertas-site-only-verificacao-links.md`: nota datada de 2026-12-06 (verificação no script de gerenciamento; Ofertas continuam site-only).
- [x] `DESIGN.md`: Cartão de Aparelho nos formatos `retrato`/`retangular`/`slot`, hero, catálogo “Aparelhos em destaque” e a correção do `retangular` em uma coluna, comparação, Assistente, movimento (crossfade 180 ms), marca → topo, `Don'ts`; `tokens.test.ts` continua verde.
- [x] `CONTEXT.md`: "Vitrine editorial", "Seleção de vitrines", "Cartão de Aparelho" e "Dossiê de Análise"; "Análise" sempre com "Oferta" no fluxo; "Aparelho em destaque" aponta as posições.
- [x] `docs/agents/architecture.md`: insumo, módulo puro, script, módulo de `Nova Análise`, evento do console, cartão Astro/React e a imagem de fundo do rodapé.
- [x] `README.md`: `pnpm selecao`, o formato do dossiê e o fluxo `Nova Análise`, as 6 capacidades iniciais do hero, o formato retangular do catálogo, o fallback e a verificação de links — já sincronizado nos tickets anteriores; sem contradição no `grep` final.
- [x] `.scratch/especialista-do-ar/spec-fase13.md`: nota de fechamento do adendo com o resultado real.
- [x] `docs/agents/project-state.md`: Frontier da Fase 13 reaberta, Completed com o resumo do adendo e tickets `done`.
- [x] `grep` por "carrossel" (aprovação apenas onde é proibição), "Análises em destaque", "Aparelhos com análise", "4 capacidades", "fora do recorte", "sem foto" e "hero" sem sobras contraditórias em código, testes e documentos — a entrada antiga do #119 no `project-state.md` foi corrigida.

## Código e fechamento

- [x] `pnpm test` **931/931 (62 arquivos)**, `pnpm typecheck` OK e `pnpm lint` 0 erros (72 warnings legados) verdes.
- [x] `pnpm build` e `pnpm build:site` verdes; nenhum arquivo novo em `data/build` ou `reports`.
- [x] As Análises fictícias de teste existem só na fixture; nenhuma foi commitada em `src/content/analises/`.
- [x] Tickets 117–124 com `Status: done`; `project-state.md` atualizado no mesmo commit.
- [x] Commit com `Ticket: 123` na última linha.

## Notas

- Se o QA exigir um desenho novo, ele entra num ticket próprio em vez de diluir o fechamento.
- A medição de PageSpeed pode estar bloqueada por cota no ambiente do agente; nesse caso, a linha de base declarada e o Lighthouse local são o registro, e a URL publicada fica para a verificação humana no merge.
- O fechamento não republica as Análises fictícias nem cria Ofertas reais novas.
