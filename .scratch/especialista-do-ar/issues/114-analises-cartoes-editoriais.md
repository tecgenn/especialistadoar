# 114 — Análises: cartões editoriais e saída dos aparelhos em destaque

**What to build:** a home passa a ter uma única vitrine de produto: as **Análises**. A seção "Aparelhos em destaque" (com o seletor de capacidade, os chips, o script inline e os helpers de destaque por capacidade) sai — ela repete os mesmos modelos que as Análises já mostram, sem foto própria. A seção "Análises" ganha cartões editoriais: foto real em proporção definida e ponto focal por Análise, prancha de identificação em mono, título em serifa, resumo curto e Oferta só onde há Análise. A mais recente ocupa duas colunas no desktop.

**Blocked by:** 111 (marca, tipografia de display e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/component-review.md`, `reference/layout.md`. `design-taste-frontend` — `references/cards.md`, `references/photos.md` e `references/copy.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "editorial article cards magazine grid" --domain ux`.

**Status:** ready-for-agent

## Saída dos aparelhos em destaque

- [ ] A seção "Aparelhos em destaque" não é renderizada em nenhum estado, inclusive com Análise e Oferta publicadas
- [ ] O seletor de capacidade, seus chips, o estado `hidden` dos painéis e o script inline saem com ela
- [ ] Helpers de destaque por capacidade e seus tipos saem junto; nenhum import morto em página, teste ou componente
- [ ] Testes de build que afirmavam a seção, o seletor e o texto "Ver os de …" são reescritos para a nova ordem da home
- [ ] Nenhuma contagem de aparelhos por capacidade volta ao corpo da home

## Cartões das Análises

- [ ] Título da seção "Análises", lead curto e ação "Todas as análises →" no slot do cabeçalho
- [ ] A mais recente ocupa duas colunas em ≥ 1024 px, com imagem 16:9 e título maior; as demais ocupam uma coluna, com imagem 4:3
- [ ] Grade de 3 colunas ≥ 1024 px, 2 ≥ 640 px e 1 abaixo; no celular todas têm o mesmo peso, na ordem do build
- [ ] Campo opcional `imagemFoco` no frontmatter da Análise (`"50% 60%"`, padrão `"50% 50%"`), validado no build e aplicado em `object-position`; nada de `cover` com corte no topo do aparelho
- [ ] A imagem usa `astro:assets`, `widths`/`sizes` coerentes com a coluna, `loading="lazy"` nas demais e `alt` real
- [ ] Prancha de identificação em mono sobre hairline: marca · modelo · capacidade do Aparelho analisado
- [ ] Título em Schibsted Grotesk como link do artigo (link cobrindo o cartão, com alvo de 44 px), resumo em 2–3 linhas com `line-clamp` que não corte sentido
- [ ] Rodapé do cartão com "Ler análise" e as Ofertas do Aparelho, uma linha por loja, badge oficial e "Ver oferta →" fora do badge
- [ ] A Oferta aparece **somente** em cartão de Análise; nenhum Aparelho sem Análise ganha cartão ou link comercial na home
- [ ] Sem imagem, o cartão abre pela prancha e pelo título, com a mesma altura da fileira; nenhuma foto inventada ou bloco de cor fingindo foto
- [ ] Hover: borda mais escura, título sublinhado e `scale(1.02)` na imagem em 240 ms; desligado em `prefers-reduced-motion`
- [ ] Contraste AA; 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px

## Testes e documentos

- [ ] Build afirma: ausência da seção de aparelhos, título e ordem das Análises, cartão destaque com duas colunas no HTML/atributo, `object-position` do `imagemFoco`, cartão sem imagem e Oferta só em Análise
- [ ] O índice `/analises/` continua com a prancha do ticket 82 e herda o ponto focal sem mudar de desenho
- [ ] `DESIGN.md`: seção "Aparelhos em destaque (home)" **removida**; "Análises em destaque" reescrita (nome, prancha, proporções, destaque, `imagemFoco`, hover); "Don'ts" sem "não reponha a vitrine" desatualizado e com a regra de uma única vitrine
- [ ] `CONTEXT.md`: verbete "Análise em destaque" criado; verbete "Oferta" confirma a vitrine única
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 114` na última linha

## Notas

- Nada muda no contrato de Oferta, nos links de afiliado nem no `analises.json`.
- Se um dia houver fotografia real de Aparelho, o cartão pode ganhar imagem sem mudar a estrutura.
