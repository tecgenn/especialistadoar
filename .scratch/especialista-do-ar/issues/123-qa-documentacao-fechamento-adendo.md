# 123 — QA, documentação e fechamento do adendo da Fase 13

**What to build:** fechar o adendo de 2026-12-06 com a mesma régua dos QA da fase: navegador real nas seis larguras, teclado, foco, contraste, `axe`, `impeccable detect`, suíte completa e build que reproduz os artefatos. No mesmo commit, sincronizar a documentação normativa — ADR-0027 novo, notas nos ADR-0026 e ADR-0010, `DESIGN.md`, `CONTEXT.md`, arquitetura, README, spec e estado — e registrar o fechamento. Nenhuma feature nova entra aqui; só correção do que o QA encontrar.

**Blocked by:** 117, 120, 121, 122, 124.

**Skills:** `impeccable` — `reference/audit.md`, `reference/polish.md`, `reference/harden.md` e `reference/document.md`. `design-taste-frontend` — `references/gate.md` e `references/perf.md`. `seo-audit` para conferir H1, título, description, canonical e JSON-LD. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "accessibility focus contrast" --domain ux`; declarar a ausência de verbete para "vitrine curada" e seguir o `DESIGN.md`.

**Status:** ready-for-agent

## Navegador e acessibilidade

- [ ] 320, 390, 414, 768, 1024, 1440 e 1920 px sem overflow horizontal (`scrollWidth === innerWidth`).
- [ ] Hero: card só no desktop; posição sob a frase; crossfade de 180 ms; troca de capacidade; esmaecido fora das 6 capacidades e nas chaves `null`; nenhuma imagem do card no mobile; `prefers-reduced-motion` sem fade.
- [ ] Card do hero: placa completa, "Ver análise", "Ver ficha técnica", Oferta com atributos e aviso acessível; foco visível; alvos de 44 px; contraste do estado esmaecido sem perder AA no texto.
- [ ] Catálogo: 3 cartões fixos no formato retangular, sem foto, sem título/selo de Análise, sob “Aparelhos em destaque”, com placa/ações/Oferta; legenda nos dois estados, nenhum salto de altura ao filtrar, tabela abaixo sem deslocamento.
- [ ] Comparação: slots com placa, custo, "Trocar" e "Remover"; sem imagem; matriz sem CTA.
- [ ] Assistente: até 3 cartões com foto ao final, imagem lazy e `alt`, links corretos; a leitura antecede os cartões.
- [ ] Marca: clique na home volta ao topo e foca o H1; nas outras rotas navega para `/`; sem JS, navega para `/`.
- [ ] `axe` (WCAG2A/WCAG2AA) sem violações a 1440 e 390 px; `impeccable detect` sem categoria nova.
- [ ] Screenshots antes/depois em 1440 e 390 px anexados ao ticket.

## Performance

- [ ] PSI/Lighthouse mobile antes/depois: a nota 100/100 é piso; registrar URL, data, score, LCP, CLS, TBT/INP e bytes. Se o PSI estiver fora de cota (429), rodar o mesmo preset local e comparar com o commit de `main` anterior ao adendo; não chamar de "verificado" sem a medição.
- [ ] Lighthouse desktop antes/depois: LCP, CLS e bytes não pioram; a imagem do card inicial é a única eager e as demais são lazy; a altura do quadro é fixa.
- [ ] Orçamento de fontes e tokens inalterado; nenhuma biblioteca nova; nenhum JSON novo no cliente; nenhuma ilha nova.
- [ ] `pnpm build` reproduz `data/build` e `reports` byte a byte; `pnpm build:site` verde.

## Documentação

- [ ] `docs/adr/0027-curadoria-de-vitrines-e-cartao-do-hero.md` novo, com status aceito, contexto, decisão, alternativas e consequências; registrar a invariante **Análise + Oferta criadas juntas** e o catálogo como cartão de Aparelho, não de Análise.
- [ ] `docs/adr/0026-home-editorial-com-atmosfera.md`: revisão datada de 2026-12-06 (card do hero desktop-only, vitrine curada, crossfade permitido, carrossel ainda proibido).
- [ ] `docs/adr/0010-ofertas-site-only-verificacao-links.md`: nota datada de 2026-12-06 (verificação no script de gerenciamento; Ofertas continuam site-only).
- [ ] `DESIGN.md`: Cartão de Aparelho nos formatos `retrato`/`retangular`/`slot`, hero, catálogo “Aparelhos em destaque”, comparação, Assistente, movimento (crossfade 180 ms), marca → topo, `Don'ts`; `tokens.test.ts` confere os tokens e continua verde.
- [ ] `CONTEXT.md`: "Vitrine editorial", "Curadoria de vitrines", "Cartão de Aparelho" e "Dossiê de Análise"; "Análise" sempre com "Oferta" no fluxo; "Aparelho em destaque" aponta as posições.
- [ ] `docs/agents/architecture.md`: insumo, módulo puro, script, módulo de `Nova Análise`, evento do console e cartão Astro/React.
- [ ] `README.md`: `pnpm curadoria`, o formato do dossiê e o fluxo `Nova Análise`, as 6 capacidades iniciais do hero, o formato retangular do catálogo, o fallback e a verificação de links.
- [ ] `.scratch/especialista-do-ar/spec-fase13.md`: nota de fechamento do adendo com o resultado real.
- [ ] `docs/agents/project-state.md`: Frontier da Fase 13 reaberta, Completed com o resumo do adendo e tickets `done`.
- [ ] `grep` por "carrossel" (aprovação apenas onde é proibição), "Análises em destaque", "Aparelhos com análise", "4 capacidades", "fora do recorte" (novo comportamento), "sem foto" e "hero" sem sobras contraditórias em código, testes e documentos.

## Código e fechamento

- [ ] `pnpm test`, `pnpm typecheck` e `pnpm lint` (0 erros) verdes; o número de testes reportado.
- [ ] `pnpm build` e `pnpm build:site` verdes; nenhum arquivo novo em `data/build` ou `reports`.
- [ ] As Análises fictícias de teste existem só na fixture; nenhuma foi commitada em `src/content/analises/`.
- [ ] Tickets 117–124 com `Status: done`; `project-state.md` atualizado no mesmo commit.
- [ ] Commit com `Ticket: 123` na última linha.

## Notas

- Se o QA exigir um desenho novo, ele entra num ticket próprio em vez de diluir o fechamento.
- A medição de PageSpeed pode estar bloqueada por cota no ambiente do agente; nesse caso, a linha de base declarada e o Lighthouse local são o registro, e a URL publicada fica para a verificação humana no merge.
- O fechamento não republica as Análises fictícias nem cria Ofertas reais novas.
