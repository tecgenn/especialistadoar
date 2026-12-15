# 125 — Classe: paleta vibrante única e texto por contraste

**What to build:** a letra da Classe passa a ler como escala em todas as superfícies. Os tokens `--classe-a` … `--classe-f` recebem a paleta curada de `filtros.json` (A `#16a34a`, B `#2563eb`, C `#bf9500`, D `#f97b00`, E e F `#dc2626`) e a etiqueta de Classe passa a ter fundo com a cor da Classe a **10%** sobre giz, borda de **2 px** e letra na **variante forte** (65% da cor + 35% de `--tinta`) — uma regra única de `[data-classe]`, consumida também pelo chip aceso. Tabela, cartão, ficha e comparação herdam sem escolher cor por conta própria.

> **Decisão final:** ver `## Comments` — a variante forte fecha 4,5:1 nos seis pares (A 5,08 · B 6,92 · C 4,64 · D 4,57 · E/F 7,04).

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/color.md` e `reference/craft-floor.md` (contraste). `ui-ux-pro-max` — `--domain ux`, busca "color contrast badge label".

**Status:** done

- [x] `--classe-a` … `--classe-f` iguais a `filtros.json`; nenhum tom apagado restante.
- [x] A etiqueta de Classe decide fundo, borda e cor do texto num lugar só; o chip aceso consome a mesma regra.
- [x] Contraste mínimo de 4,5:1 nos seis pares letra/fundo da etiqueta, medido (A 5,08 · B 6,92 · C 4,64 · D 4,57 · E/F 7,04).
- [x] Teste de build afirma a regra de cada Classe no CSS publicado.
- [x] `DESIGN.md`: "Classe energética" com os seis hex, as variantes fortes e a regra de contraste.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm build:site` verdes.
- [x] A letra da etiqueta fica centralizada na caixa nos dois eixos (medição no navegador: desvio horizontal 0,01 px, vertical 0,00 px).
- [x] `Ticket: 125` na última linha do commit.

## Comments

- **Revisão 1 (supersedida pela Revisão 2).** O enunciado pedia "branco em A, B, E e F", mas o mesmo ticket exige "contraste mínimo de 4,5:1 nos seis pares, medido". O branco (giz `#FDFDFB`) sobre `#16A34A` media 3,3:1 — abaixo do piso. A primeira correção moveu A para `--tinta` (5,2:1), mantendo a paleta exatamente igual a `filtros.json`, e unificou a decisão do texto numa regra única de `[data-classe]` consumida também pelo chip aceso.
- **Revisão 2 (supersedida pela Revisão 3).** Após comparar os esquemas, optou-se pelo fundo tonal a 10%, a borda de 2 px e a letra na cor **forte** da borda, mantendo raio de 2 px e padding 2×6. Com a letra na hex cheia da Classe, os seis pares ficavam abaixo de AA (A 2,90 · B 4,43 · C 2,63 · D 3,11 · E/F 4,08); a variante forte com 65% da cor + 35% de `--tinta` (A `#12753C`, B `#1C4BA5`, C `#87650E`, D `#9C4414`, E/F `#932425`) leva todos acima de 4,5:1. Spec (`spec-fase14.md` §"Cores da Classe" e §1), `DESIGN.md`, tokens, testes de build e `docs/agents/project-state.md` foram ajustados na mesma mudança.
- **Revisão 3 (decisão final).** O usuário não gostou do tom de C (`#CA8A04`, matiz 41°, no limite do âmbar, lia como laranja) nem de D (`#EA580C`, matiz 21°, lia como vermelho). C passa a `#BF9500` — **amarelo** (matiz 47°, saturação 100%), meio-escuro e legível no fundo lavado — e D a `#F97B00` — laranja de matiz 30°, saturação 100%, mais vibrante sem escorregar para o vermelho. As variantes fortes acompanham a base (C `#806C0C`, D `#A55B0C`) e os pares letra/fundo fecham em C 4,64 e D 4,57, ambos acima de 4,5:1. A centralização da letra foi conferida no navegador real: a caixa `inline-flex` com `align-items`/`justify-content: center` já põe a advance da letra no centro geométrico (desvio de 0,01 px na horizontal, 0,00 px na vertical) nas seis Classes — a sensação de desalinhamento era óptica (a tinta da altura de caixa fica ~0,2 px acima do centro e o tracking deixa um espaço vazio depois do último caractere), não geométrica. A troca experimental por `inline-grid` foi descartada pelo usuário: o desenho antigo foi mantido. Spec, `DESIGN.md`, `filtros.json`, tokens e testes de build foram ajustados na mesma mudança.
