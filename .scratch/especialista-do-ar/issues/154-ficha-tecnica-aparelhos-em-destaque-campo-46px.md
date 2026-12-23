# 154 — Ficha Técnica: campo de 46 px e seção Aparelhos em destaque

**What to build:** na ficha técnica do Aparelho, os campos da calculadora que têm sufixo decorativo (`h`, `dias`) e o select de Estado (UF) passam a ter **46 px** de `padding-inline-end` (o mesmo respiro da Comparação), por um override no escopo da ficha; a regra primitiva continua 40 px, a Comparação mantém o override dela e o Assistente continua 40 px. A seção `id="ofertas"` deixa de ser a faixa "Ofertas" do próprio Aparelho e passa a se chamar **"Aparelhos em destaque"** (no `h2` e no índice da ficha), mostrando até **4 cartões** de Aparelhos em destaque da **mesma capacidade exata** do Aparelho exibido (ex.: ficha de 12.000 BTU/h → cartões de 12.000 BTU/h), com o mesmo **Cartão de Aparelho** compacto e a **mesma seleção, ordem e cartões da home**, sem destacar o cartão do próprio Aparelho. A seção aparece em toda ficha cuja capacidade exata tenha ao menos um destaque; não aparece quando não há destaque ou quando o Aparelho tem capacidades divergentes entre as Variantes. A Oferta própria só aparece no cartão do Aparelho quando ele é um dos destaques (a faixa separada de Ofertas sai da ficha; "Leia a análise" continua). A seção não é impressa. `DESIGN.md` e os testes do build são atualizados no mesmo commit.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/layout.md` e `reference/polish.md`. `ui-ux-pro-max` — `scripts/search.py "datasheet section cards grid hierarchy" --domain ux`. `prototype` — `.scratch/prototipo-fase17/ficha.html` e `ficha.css`. `agent-browser` — QA em navegador real nas seis larguras.

**Status:** ready-for-agent

- [ ] Override de 46 px aplicado só à calculadora da ficha; campo com sufixo e `.campo-select` da ficha computam 46 px; a regra primitiva permanece 40 px, a Comparação continua com 46 px e o Assistente com 40 px.
- [ ] A seção `id="ofertas"` tem `h2` "Aparelhos em destaque" e o índice da ficha usa o mesmo nome; a capacidade aparece como rótulo estático em mono e o bloco fecha com "Ver todos de N BTU/h →" para a tabela filtrada por `btu`.
- [ ] Os cartões são os mesmos da home para a capacidade exata (mesma seleção/ordem, até 4, Cartão de Aparelho compacto com imagem padrão decorativa `alt=""`, placa 2×2, ações e faixa da Oferta), em grade 4/2/1, sem marca especial no cartão do Aparelho da ficha.
- [ ] A seção aparece em toda ficha cuja capacidade exata tenha ao menos um Aparelho em destaque; fica ausente quando não há destaque e quando o Aparelho tem mais de uma capacidade distinta nas Variantes; nenhum título ou grade vazia é renderizado.
- [ ] A Oferta própria deixa de ter faixa separada na ficha e aparece só no cartão quando o Aparelho é um destaque; a seção "Leia a análise" permanece; o componente de faixa de Ofertas continua sendo usado na Análise.
- [ ] A seção não sai na impressão (`@media print`); o cabeçalho de impressão e as demais seções preservam o comportamento atual.
- [ ] Sem overflow horizontal em 320/390/768/1024/1440/1920 px; foco visível e alvos de 44 px nos cartões/links.
- [ ] Testes de build/CSS atualizados (seção nova, ausência nos casos sem destaque e capacidades divergentes, 46 px só na ficha, impressão oculta); `DESIGN.md` atualizado no mesmo commit; `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; `Ticket: 154` na última linha do commit.
