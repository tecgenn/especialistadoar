# 82 — Análises: índice editorial

**What to build:** `/analises/` deixa de ser uma mesa com uma manchete e passa a ser
uma **lista de pranchas**: todas as Análises publicadas em cartões iguais, cada um
com a imagem de abertura real, a identidade do Aparelho e o resumo. Nenhuma data de
publicação aparece na rota — nem no cartão, nem em atributo, nem em texto alternativo.
O dado continua no frontmatter, no `analises.json` e na ordenação do carregador, para
consultas posteriores. A rota continua condicional: sem Análise publicada, ela não existe.

**Blocked by:** 68 — Primitivos de interface e ícones.

**Skills:** `design-taste-frontend` — `SKILL.md` + `references/sections.md`,
`references/photos.md`. `impeccable` — `reference/typeset.md`.

**Status:** done

## Decisões (grill)

- **Sem destaque, sem hierarquia de posição.** A versão anterior abria com a Análise
  mais recente em manchete; isso transformava recência em importância editorial. Todas
  as pranchas têm a mesma largura, a mesma imagem e o mesmo peso tipográfico. A ordem
  do carregador (mais recente primeiro) é mantida como ordem de leitura, mas não é
  anunciada: nada na página diz "mais recente".
- **Data não é informação de leitura.** A data sai do índice por completo: não existe
  `<time>`, nem `datetime`, nem linha em mono, nem "publicado em". Ela permanece no
  frontmatter (`data`), em `analises.json`, no `Article.datePublished` do artigo e na
  ordenação de `montarAnalises` — o índice simplesmente não a publica. A data no
  artigo de cada Análise continua onde está; o escopo é a rota `/analises/`.
- **Prancha, não "card" genérico.** O cartão é composto como uma prancha de contato do
  instrumento: à esquerda a imagem real em 16:10 com uma **legenda de prancha** em mono
  logo abaixo (`01` · Marca · capacidade); à direita o título em grotesca, o resumo na
  serifa de leitura e a barra de ações (`Ler análise` + `Ficha técnica`), separada por
  hairline. Uma lista de uma coluna de pranchas largas diferencia o índice da grade de
  três colunas da home — as duas não leem como a mesma tela.
- **Número de prancha é posição, não dado.** O `01`, `02`… vem do índice da lista,
  é `aria-hidden` e não promete nada além da ordem de leitura. Sem data visível, é o
  único ordinal da prancha.
- **A capacidade é a leitura de escala.** No lugar da data, a legenda da prancha usa
  `Marca · capacidade` (ex.: `LG · 9.000 BTU/h`), lida de `consulta.json`, a mesma
  fonte da ficha e da tabela. Marca e capacidade são dados oficiais, não inferência.
- **Aparelho Ausente degrada sem inventar.** Sem Aparelho na Versão atual, a legenda
  diz "Fora da tabela atual", e a prancha não ganha ficha nem BTU. Sem imagem, a
  prancha mantém a moldura e o número, sem fotografia inventada, bloco de cor fingindo
  foto ou ícone de imagem quebrada.
- **Sem nova linguagem.** Tudo usa os tokens da Fase 12: giz, hairline, raio de 4 px,
  grotesca nos títulos, serifa no resumo, Azeret Mono em rótulo e números tabulares,
  ciano só no foco e no sublinhado. Nenhuma sombra, pílula ou carrossel.

## Checklist

- [x] O H1, o lead e o comportamento condicional da rota são preservados (sem Análise, `getStaticPaths` devolve vazio e a rota não entra no menu nem no sitemap).
- [x] Todas as Análises aparecem como pranchas iguais, com a imagem de abertura real quando existe; nenhuma é promovida a manchete.
- [x] A data de publicação não aparece na rota — sem `<time>`, sem `datetime`, sem texto de data — e continua no frontmatter, no `analises.json` e na ordenação.
- [x] A legenda da prancha traz a posição (`01`), a Marca e a capacidade lidas da base publicada; Aparelho Ausente diz "Fora da tabela atual".
- [x] Cada prancha linka para o artigo e, quando aplicável, para a ficha do Aparelho.
- [x] No celular a prancha empilha em uma coluna, a imagem mantém 16:10 e os alvos têm 44 px.
- [x] O visual usa a mesma coluna de leitura do resto do site e não cria uma linguagem nova.
- [x] O teste de build confere a rota, os links, a imagem, a legenda, a ausência de data e as regras de CSS publicadas; a suíte continua verde.

## Comments

**2026-11-28 — reescrita a pedido do produto.** A primeira entrega (manchete + linhas de
régua, com data em mono) foi refeita: o produto quer a lista inteira em cartões com
imagem e não quer a data publicada em lugar nenhum do índice. `DESIGN.md`, a spec da
fase e o log do projeto foram alinhados no mesmo commit; o commit da primeira entrega
foi substituído.
