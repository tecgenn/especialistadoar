# 121 — Catálogo: vitrine curada com o cartão compartilhado (sem foto)

**What to build:** a vitrine acima da tabela do catálogo passa a se chamar **“Aparelhos em destaque”** e mostra **3 cartões fixos** escolhidos na curadoria, no **Cartão de Aparelho compartilhado no formato retangular, sem foto** — placa de dados, "Ver análise", "Ver ficha técnica" e faixa da Oferta. O cartão não repete a imagem, o título nem o selo da Análise: é o cartão de Aparelho, não o cartão de Análise. Os cartões não são filtrados pelo recorte da tabela: a legenda num slot de altura reservada explica quando eles estão fora do recorte, sem a seção mudar de altura ao navegar. A seção continua fora da contagem, da ordenação e da paginação.

**Blocked by:** 118, 119.

**Skills:** `impeccable` — `reference/layout.md` (slot da legenda e grade), `reference/polish.md`, `reference/craft-floor.md`. `design-taste-frontend` — `references/cards.md` e `references/layout-v4.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "filter results stable layout" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "empty state card list" --domain ux` e `--stack react`.

**Status:** ready-for-agent

## Cartões

- [ ] Até 3 cartões fixos da curadoria do catálogo, no formato `retangular` do primitivo compartilhado do ticket 119, sem foto: placa (marca, modelo, capacidade, IDRS, Classe), "Ver análise" e "Ver ficha técnica", faixa da Oferta com os atributos de afiliado.
- [ ] Sem foto: nenhum quadro reservado, nenhuma requisição de imagem, nenhum título nem selo de Análise nesses cartões; o formato horizontal é o atual da vitrine.
- [ ] Sem lista curada (ou lista vazia), a regra automática atual monta a vitrine como rede de segurança; a seção pode ficar com menos de 3.
- [ ] A seção não entra na contagem, na ordenação nem no "Mostrar mais"; os cartões não alteram a tabela.

## Filtro e legenda

- [ ] Os 3 cartões aparecem sempre, mesmo quando o filtro ativo não os inclui.
- [ ] A legenda ocupa um **slot de altura reservada** (1 linha no desktop, 2 no mobile) e muda de texto sem mudar a altura: quando nenhum dos 3 passa no recorte, diz que são alternativas fora do recorte e nomeia a marca filtrada quando houver; quando passam, diz que é uma seleção editorial e que a tabela abaixo reflete o filtro.
- [ ] Trocar filtros, marca, capacidade ou busca não desloca a tabela nem o cabeçalho da seção (sem CLS).
- [ ] A legenda continua em texto real, em mono/português, sem ícone de alerta e sem pill.

## Testes e documentos

- [ ] `consulta.test.tsx` afirma o título “Aparelhos em destaque”, os 3 cartões fixos no formato retangular, a ausência de foto/`<img>` e de título/selo de Análise, a placa, “Ver análise”, a Oferta, a legenda nos dois estados e a altura reservada (ou a classe/slot que a garante).
- [ ] O build com fixture de curadoria e recorte vazio confirma que os cartões continuam aparecendo e que a legenda muda sem sumir.
- [ ] O fallback automático continua coberto como **seleção** (a regra de similares e recência não pode ser perdida), mas os cartões usam o novo formato retangular; o cartão antigo de Análise não volta.
- [ ] Navegador real em 320/390/640/1024/1440 px: 3/2/1 colunas, nenhum overflow, legenda sem salto e tabela abaixo sem deslocamento.
- [ ] `DESIGN.md`: "Vitrine de Análises (catálogo)" renomeada para “Aparelhos em destaque”, com o Cartão de Aparelho retangular sem foto, sem título/selo de Análise, e a legenda de altura reservada.
- [ ] `CONTEXT.md`: "Aparelho analisado" e "Aparelho similar" revisados para a curadoria; a vitrine do catálogo é editorial, não filtrada e não é um cartão de Análise.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes.
- [ ] `Ticket: 121` na última linha do commit.

## Notas

- O catálogo perde a imagem de 160 px dos cartões: isso é uma **redução** de peso, não um aumento.
- A legenda reservada é o preço de manter os cartões fixos; ela precisa ser medida no navegador, não só no CSS.
- A seção não é uma segunda tabela nem um ranking: nenhum cartão é "melhor" e a ordem é a da curadoria.
