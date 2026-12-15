# 126 — Pesquisa avançada: seis capacidades exatas e o botão alinhado

**What to build:** o painel de pesquisa avançada deixa de partir o mercado em faixas. Os chips viram as seis capacidades curadas de `filtros.json` — 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h — e gravam a capacidade exata. O `<select>` de capacidade continua com todas as capacidades da base e "Todas as capacidades" como opção vazia, para quem tem um valor fora das seis. O botão "Pesquisa avançada" passa a alinhar com o campo "Marca, modelo ou tipo": mesma altura de controle, mesma linha de base, e o painel abre abaixo sem deslocar a grade.

**Blocked by:** None — can start immediately.

**Skills:** `design-taste-frontend` — `references/forms.md` (alinhamento de controles). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "filter chips toolbar alignment" --domain ux`.

**Status:** done

- [x] Seis chips de capacidade exata; escolher um grava `btu` e limpa faixa.
- [x] Select com todas as capacidades e "Todas as capacidades"; escolher limpa o chip.
- [x] Links antigos com `btuMin`/`btuMax` continuam filtrando igual.
- [x] O resumo de filtros mostra a capacidade exata, não um intervalo.
- [x] Faixas e o módulo que as calculava saem, junto com o teste delas, se nada mais as consumir.
- [x] Botão e campo na mesma linha, com a mesma altura em 320/390/768/1024/1440 px; nenhum salto de layout ao abrir o painel.
- [x] `consulta.test.tsx` cobre chips, select, URL antiga e a ausência de faixas.
- [x] `DESIGN.md`: "Painel de filtros" e "Barra de ferramentas do catálogo" com as seis capacidades e o alinhamento.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [x] `Ticket: 126` na última linha do commit.

## Decisões registradas

- **Chip e select mostram o mesmo valor.** A capacidade é **um valor só** no
  estado (`btu`): o chip acende quando a capacidade ativa é uma das seis curadas
  e o `<select>` exibe sempre a capacidade ativa — a opção vazia ("Todas as
  capacidades") é o estado "sem filtro" e nunca aparece com um filtro valendo.
  Escolher no `<select>` um valor fora das seis apaga o chip; escolher uma das
  seis deixa o chip correspondente aceso porque o filtro **é** aquele valor
  (um chip apagado com filtro valendo mentiria sobre o estado). O que a
  spec-fase14 chama de "exclusivo" é a exclusividade entre **capacidade exata e
  faixa**: os dois controles apagam `btuMin`/`btuMax`, e a faixa nunca soma com
  a exata.
- **Link antigo com faixa não acende chip nem tem leitura no resumo.** O
  contrato `?btuMin=&btuMax=` continua filtrando (351 resultados na base
  atual), mas o resumo de filtros só conhece `btu` (spec-fase14 §5): a saída
  para esse recorte é "Limpar filtros", no rodapé do painel.
- **O módulo de faixas sai inteiro.** `apps/site/src/lib/faixas-capacidade.ts`,
  o teste dele e o campo `btuFaixa` do resumo saíram no mesmo commit — nada
  mais consome as faixas; `btuMin`/`btuMax` continuam no contrato de consulta
  (`packages/api`) e no estado (`estado.ts`) para os links antigos.
- **Alinhamento da barra.** O desalinho tinha duas causas: o `<label>` da
  busca herdava `display: flex; flex-direction: column` (a lupa ficava
  empilhada acima do campo) e o botão subia 10 px em relação ao input. Agora o
  rótulo da busca é só para leitor de tela (`display: block`), a lupa é
  posicionada dentro do campo (`position: absolute`, `padding-left: 40px` no
  input) e o campo e o botão medem os mesmos 44 px.
- **Material de referência.** `design-taste-frontend/references/forms.md` não
  existe neste repositório; o alinhamento foi conferido por medição no
  navegador (agent-browser), como o resto do QA.

## Verificação

- `pnpm vitest run --maxWorkers=2` — 61 arquivos, 929 testes, todos verdes.
- `pnpm typecheck` — limpo. `pnpm lint` — 0 erros (74 avisos pré-existentes).
- `pnpm build` — `data/build` e `reports` inalterados.
- Navegador (agent-browser, dev em `localhost:4321`): em 320/390/768/1024/1440
  px o campo e o botão "Pesquisa avançada" medem os mesmos 44 px com o mesmo
  `top` (44 px de altura, linha de base igual), `scrollWidth === innerWidth` em
  todas as larguras e abrir o painel não move a barra (o painel é embutido no
  desktop e sobreposição fixa no celular). Os chips são exatamente as seis
  capacidades curadas; o `<select>` tem 48 opções, com "Todas as capacidades"
  na frente. `?btuMin=12001&btuMax=18000` filtra 351 aparelhos sem acender
  chip; escolher um chip nesse recorte limpa a faixa.
