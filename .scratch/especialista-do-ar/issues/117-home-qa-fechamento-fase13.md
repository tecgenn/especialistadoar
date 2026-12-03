# 117 — QA visual, documentação e fechamento da Fase 13

**What to build:** fechar a home nova com a mesma régua dos QA da fase: navegador real em seis larguras, teclado e foco, contraste, `axe`, `impeccable detect`, suíte completa e build que reproduz os artefatos. A página tem **uma** vitrine ("Aparelhos em destaque") e mantém a nota máxima de PageSpeed mobile (100/100) da home publicada antes da fase. No mesmo commit, sincronizar a documentação normativa com o que foi entregue e registrar o fechamento da fase.

**Blocked by:** 112, 113, 114, 115, 116.

**Skills:** `impeccable` — `reference/audit.md`, `reference/document.md` e `reference/craft-floor.md`. `design-taste-frontend` — `references/gate.md` e `references/perf.md`. `seo-audit` para conferir H1, título, description, canonical e `FAQPage`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "accessibility focus contrast mobile" --domain ux` (a base não tem verbete para "card"/"tabs"/"hero"; usar `navigation` e `responsive grid` como apoio e declarar a ausência).

**Status:** ready-for-agent

## Navegador

- [ ] 320, 390, 414, 768, 1024, 1440 e 1920 px sem overflow horizontal (`scrollWidth === innerWidth`) em todas as larguras
- [ ] Ordem da home: campo do hero → **Aparelhos em destaque** → Antes de decidir → faixa final → rodapé
- [ ] Menu mobile: abre, fecha por `Esc`, por fora e por link; foco entra e volta; `aria-expanded` correto
- [ ] Console: 20 m²/tarde devolve 18.000 BTU/h; a ação primária abre o Assistente com `area` e `sol`; a secundária abre `?btu=18000`; funciona com JavaScript desligado
- [ ] Abas: "Perguntas frequentes" abre ativa; clique e teclado (setas, Home, End); `aria-selected` correto; sem JS as duas listas aparecem empilhadas
- [ ] **"Aparelhos em destaque" com os dois cartões reais: LG Dual Inverter AI Voice 9.000 (Amazon) e Samsung WindFree AI Pro 12.000 (Mercado Livre)**, com foto 4:3, prancha (marca · modelo · capacidade), título, resumo, IDRS/consumo, selo da loja + "Ver oferta" e "Ver ficha técnica"
- [ ] **Foto e título abrem a Análise; o selo + "Ver oferta" abrem o link de afiliado; "Ver ficha técnica" abre o Aparelho; não existe badge "Ver análise"**
- [ ] **Aparelho em destaque só com Análise publicada (com foto) e Oferta; um só com Análise ou só com Oferta não aparece; a capacidade sem destaque não aparece no seletor**
- [ ] **Teto de 3 por capacidade, os três mais recentes em Análise; o link "Ver todos de N BTU/h" abre `/aparelhos/?btu=N`; se houver 10 na capacidade, só 3 aparecem na home**
- [ ] **"Análises em destaque" ausente; nenhuma segunda fileira dos mesmos modelos**
- [ ] **Cartões iguais, até 3/2/1 colunas conforme a quantidade, sem esticar; fileira cheia com 2 ou 3, alinhados à esquerda com 1; hover borda + sublinhado + zoom 1.03, sem levantar o cartão; contraste AA**
- [ ] **Cartões sem corte no aparelho em 1440 e 390; ponto focal (`imagemFoco`) respeitado; imagem lazy e sem `fetchpriority` abaixo da dobra**
- [ ] Cabeçalho transparente sobre o hero e sólido após rolagem; legível nos dois estados; sem símbolo provisório
- [ ] `prefers-reduced-motion`: nenhuma deriva, nenhuma entrada, nenhuma transição de cor animada
- [ ] `axe` sem violações novas; todo texto e contorno atinge AA/3:1; foco sempre visível
- [ ] Screenshots antes/depois em 1440 e 390 anexados ao ticket

## Performance e código

- [ ] **PageSpeed Insights mobile 100/100 na home publicada antes da fase (linha de base declarada pelo produto: `https://especialista-do-ar.pages.dev/`, 2026-12-02) e depois; registrar URL, data, score, LCP, CLS, TBT/INP e bytes totais; nenhuma métrica pode piorar; a fase não fecha se o score cair de 100**
- [ ] **Se o PSI estiver indisponível (429/cota), rodar o mesmo preset de Lighthouse mobile no build local e comparar com o commit de `main` anterior à fase; registrar o motivo e os valores — não chamar o PSI de "verificado" sem a medição**
- [ ] Orçamento de fontes 190 KB medido (~187 KB), quatro arquivos, **apenas um pré-carregado** (Schibsted, o LCP textual); Fraunces, Source Serif e Azeret entram depois
- [ ] **As imagens dos cartões são as fotos reais das Análises; hoje são duas; com mais capacidades, o teto de 3 por capacidade e o lazy/`widths` 360/540/720 mantêm o orçamento; `sizes`, `width`/`height`, `decoding="async"`; medir o estado real**
- [ ] Nenhum pacote novo de UI, ícone ou animação; nenhuma imagem externa; nenhum JSON novo baixado pelo cliente; nenhuma ilha nova
- [ ] Nenhum import morto de `AnalisesDestaque`, `destaquesDaHome`, `ofertasDoDestaque`; o helper novo cobre Análise **e** Oferta
- [ ] `pnpm test`, `pnpm typecheck` e `pnpm lint` (0 erros) verdes
- [ ] `pnpm build` reproduz `data/build` e `reports` byte a byte; `pnpm build:site` verde
- [ ] `impeccable detect` na home publicada sem categoria nova
- [ ] `grep` por "Análises em destaque", "--sol", "Encontrar meu ar ideal" e "duas colunas" sem sobra em código, testes e `DESIGN.md`; "Aparelhos em destaque" só onde é a seção real; "Aparelhos com análise" só na tabela

## Documentação

- [ ] `DESIGN.md` sem contradição: campo escuro só na home; H1 e títulos na grotesca; Fraunces só na assinatura; **brisa só no campo/preenchimento, sem âmbar**; **"Aparelhos em destaque (home)" com a regra Análise + Oferta, foto, prancha, links, badges, grade, teto e "Ver todos"**; **"Análises em destaque (home)" ausente**; abas; faixa final; rodapé; movimento; `Don'ts` sem "duas colunas" e sem "não reponha a vitrine"
- [ ] `tokens.test.ts` confere `--profundo #082A45`, `--profundo-2 #0F3D5C` e `--brisa #9FE3D8` contra o `DESIGN.md`; nenhum `--sol`
- [ ] `CONTEXT.md`: "Aparelho em destaque" com a regra Análise + Oferta; "Análise em destaque" ausente; "Atmosfera" e "Oferta" finais
- [ ] `docs/agents/architecture.md`: home com a nova ordem, `HomeDestaques` como única vitrine, `AnalisesDestaque` fora, `lib/abas.ts` e `imagemFoco`
- [ ] `docs/adr/0026-home-editorial-com-atmosfera.md`: revisão de 2026-12-02 com a vitrine de Aparelhos e a paleta brisa
- [ ] `.scratch/especialista-do-ar/spec-fase13.md`: nota de fechamento com o resultado real
- [ ] `docs/agents/project-state.md`: Frontier da Fase 13, Completed com o resumo da fase e tickets `done`
- [ ] Ticket 117 com `Status: done` e commit com `Ticket: 117` na última linha

## Notas

- Este ticket não introduz visual novo: prova o que os outros entregaram e corrige o que a documentação ainda descreva como "faixa rolável", "duas colunas" ou "aparelhos em destaque" como algo removido.
- Se alguma correção exigir desenho novo, ela entra num ticket próprio em vez de diluir o fechamento.
- A medição de PageSpeed pode estar bloqueada por cota no ambiente do agente; nesse caso, a linha de base declarada e o Lighthouse local são o registro, e a URL publicada fica para a verificação humana no merge.
