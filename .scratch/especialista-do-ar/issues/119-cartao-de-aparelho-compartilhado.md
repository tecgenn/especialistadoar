# 119 — Cartão de Aparelho compartilhado: extração e variantes

**What to build:** extrair o cartão de **Aparelho em destaque** da home para um primitivo compartilhado, com **uma** folha de estilo e duas implementações finas — Astro para o build e React para as ilhas. O cartão mantém exatamente o desenho atual da home (foto no quadro de altura fixa, placa de dados oficiais, dois botões de leitura e faixa da Oferta) e ganha os formatos **`retrato`** (home, hero, Assistente), **`retangular`** (catálogo, sem foto, no formato horizontal atual) e **`slot`** (comparação, sem foto, com custo/Trocar/Remover). A home não vira ilha e nenhum componente passa a hidratar por causa desta extração.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md` (piso de qualidade), `reference/component-review.md` (revisão do primitivo), `reference/layout.md` (geometria da placa e do quadro). `design-taste-frontend` — `references/cards.md` e `references/system.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "equal height product cards" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "card list without image" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "card component" --stack astro` e `--stack react`; se a base não tiver verbete para "product card", registrar a ausência e seguir o `DESIGN.md`.

**Status:** ready-for-agent

## Contrato do cartão

- [ ] O primitivo recebe um Aparelho já resolvido: `aparelhoId`, marca, modelo, capacidade exata do bloco, Classes, IDRS, a Análise publicada (URL, título, imagem, `imagemAlt`, `imagemFoco`), as Ofertas exibidas e o `formato` (`retrato` | `retangular` | `slot`). **A Análise e as Ofertas são opcionais no contrato:** as vitrines curadas sempre passam as duas; o slot da comparação passa o que existir.
- [ ] Bloco 1 — **foto** (quando houver): quadro de altura fixa, hairline, raio de 4 px, fundo giz, imagem inteira (`object-fit: contain`), `object-position` de `imagemFoco`, `alt` real, `width`/`height`; a foto não é link.
- [ ] Bloco 2 — **placa de dados**: marca no logotipo SVG (caixa 60 × 20 px, `object-fit: contain`; nome em texto quando não houver SVG), modelo, capacidade, IDRS e Classe, na mesma grade de duas colunas e com os mesmos rótulos da home.
- [ ] Bloco 3 — **ações**: "Ver análise" (quando houver Análise) e "Ver ficha técnica" (sempre), iguais, lado a lado, 44 px, hover `--mineral`; sem Análise, sobra a ficha sem vão reservado.
- [ ] Bloco 4 — **faixa da Oferta** (quando houver Oferta): um link por Oferta, badge oficial da loja à esquerda, "Ver oferta" à direita, `rel="sponsored nofollow noopener"`, `target="_blank"`, aviso "link de afiliado" no nome acessível e no `title` do logo; sem preço.
- [ ] **Formato `retangular`** (catálogo): sem foto, no formato horizontal atual da vitrine; placa, ações e faixa da Oferta ocupam o lugar da imagem/título, sem repetir o título nem o selo da Análise; “Ver análise” continua como ação.
- [ ] **Formato `slot`** (comparação): sem foto; placa e ações do cartão + custo, “Trocar” e “Remover”; sem reservar quadro.
- [ ] **Sem foto** (nos dois formatos): começa na placa, não reserva quadro e não baixa imagem; todas as demais peças permanecem iguais.
- [ ] Dois cartões com foto lado a lado mantêm a mesma altura em 320/640/768/1024/1440 px; os formatos sem foto também não esticam.
- [ ] Contraste AA, alvos de 44 px, foco visível, nenhum hover que levante o cartão, nenhuma sombra em repouso.

## Implementação

- [ ] Um primitivo Astro (build) e um primitivo React (ilhas) com o mesmo contrato e a **mesma folha de estilo**; nenhuma cor, medida ou rótulo duplicado em dois lugares.
- [ ] A home usa o primitivo Astro e continua sem hidratação; o cartão atual não muda visualmente, apenas passa a ser reutilizável.
- [ ] O primitivo React não cria ilha nova: é consumido dentro das ilhas existentes do catálogo, da comparação e do Assistente.
- [ ] Nenhuma biblioteca, fonte, token ou asset novo; `tokens.test.ts` continua válido.

## Testes e documentos

- [ ] Teste do primitivo (build) afirma: os quatro blocos, os cinco dados rotulados, os dois links de leitura, o link de Oferta com os atributos e o nome acessível, a imagem com `imagemFoco`, o formato `retrato` e os formatos `retangular`/`slot` sem quadro.
- [ ] Teste do primitivo sem Análise e/ou sem Oferta: a placa e a ficha permanecem, o botão de Análise e a faixa da Oferta somem sem deixar vão nem quebrar a altura da fileira.
- [ ] Teste do formato `retangular`: não há `<img>`, não há título nem selo de Análise, a placa/ação/Oferta continuam e a altura não muda quando a Oferta some.
- [ ] Teste de ilha confirma que o primitivo React renderiza o mesmo contrato (sem foto e com foto) e que nenhum script novo é carregado na home.
- [ ] O build da home continua com o mesmo número de páginas e o mesmo HTML semântico (ou uma equivalência documentada).
- [ ] `DESIGN.md`: seção "Cartão de Aparelho" (compartilhado, formatos `retrato`/`retangular`/`slot`) e referência nas seções da home, do catálogo, da comparação e do Assistente.
- [ ] `CONTEXT.md`: verbete "Cartão de Aparelho" com os três formatos e a regra de que o catálogo não é um cartão de Análise.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes.
- [ ] `Ticket: 119` na última linha do commit.

## Notas

- Esta é a mudança que deixa as próximas fáceis: nenhum cartão novo deve nascer copiando o markup da home.
- A home não pode ganhar hidratação só para compartilhar o componente; as duas implementações finas são deliberadas.
- O cartão continua sem preço, sem ranking e sem selo de "melhor".
- A regra "Análise + Oferta" é da **vitrine curada**; o primitivo é tolerante porque o slot da comparação aceita qualquer Aparelho da base.
