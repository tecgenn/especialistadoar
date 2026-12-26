# Especialista do Ar

Base estruturada e versionada de aparelhos de ar-condicionado, construída a partir
da exportação oficial de produtos do INMETRO (um CSV) e consumida por agentes de
IA e por um site. O objetivo é que ninguém precise interpretar a exportação bruta.

- **Vocabulário e conceitos do domínio:** `CONTEXT.md`
- **Como um Agente consome a base (arquivos JSON estáticos):** `docs/base-consumer-guide.md`
- **Como o código está estruturado:** `docs/agents/architecture.md`
- **O que já está pronto e o que vem a seguir:** `docs/agents/project-state.md`
- **Decisões e porquês:** `docs/adr/`
- **Setup manual de CI e publicação (GitHub + Cloudflare):** `docs/agents/ci-cd-setup.md`

## Requisitos

- Node 24 (`node -v`)
- pnpm 10 (`corepack enable`, que passa a ler a versão de `packageManager`)

## Comandos

```bash
pnpm install

pnpm build       # CSV bruto + curadoria -> data/build/ + reports/
pnpm build:site  # site Astro (apps/site/dist), sobre data/build/ — rode pnpm build antes
pnpm dev:site    # Astro em modo dev (site)
pnpm preview:site # pré-visualiza o build do site
pnpm verificar-links # verifica os links das Ofertas e lista os quebrados (manual, sem CI)
pnpm selecao   # menu das vitrines e das Análises: links, hero, destaques, catálogo, Ofertas, Nova e Excluir Análise, Atualizar base
pnpm aparelho:buscar "termo" # busca Aparelho por marca/modelo/potência e imprime o id
pnpm test        # suíte Vitest (uma passada)
pnpm test:watch  # Vitest em watch
pnpm typecheck   # tsc --noEmit
pnpm lint        # Biome (check, não altera)
pnpm lint:fix    # Biome (corrige)
pnpm format      # Biome format
```

## Verificar links quebrados das Ofertas

A verificação é **manual e sob demanda** — não há workflow agendado nem job de CI
(ADR-0014):

```bash
pnpm verificar-links
```

O comando lê `apps/site/ofertas.json`, faz uma requisição a cada URL e imprime um
relatório no terminal. Com tudo certo:

```
## Relatório de links quebrados

0 Oferta(s) verificada(s), nenhum link quebrado.
```

Se algum link estiver quebrado, aparece a loja, a URL e o motivo — e o comando
**não falha**:

```
## Relatório de links quebrados

3 Oferta(s) verificada(s), 1 link(s) quebrado(s).

| Loja | URL | Motivo |
| --- | --- | --- |
| Loja X | https://lojax.com/produto | HTTP 404 |
```

Para corrigir, atualize a Oferta em `apps/site/ofertas.json` e abra um PR normal —
ou use `pnpm selecao` (opções "Links quebrados" ou "Ofertas") para editar a URL
e a loja sem abrir o JSON. `ofertas.json` inválido (fora do schema) ainda faz o
comando falhar — é erro de configuração, não link quebrado.

## Seleção das vitrines

`apps/site/selecao.json` é o insumo **site-only** que escolhe os Aparelhos das
vitrines editoriais. Como `filtros.json` e `ofertas.json`, ele nunca entra em
`data/build/`, na API nem no `consulta.json`.

```json
{
  "hero": { "9000": "ap-…", "12000": "ap-…", "18000": null },
  "destaques": { "9000": ["ap-…"], "12000": ["ap-…"] },
  "catalogo": ["ap-…", "ap-…"]
}
```

- **`hero`** — 1 Aparelho por capacidade monitorada. O arquivo começa com
  **9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h**; `null` é "monitorada,
  sem card agora". O conjunto é data-driven: incluir ou remover uma capacidade é
  editar a chave, não o código.
- **`destaques`** — até 3 ids por capacidade; alimenta a home e o Assistente
  (o Assistente reusa a mesma lista, sem menu próprio). As chaves são as
  capacidades de `filtros.json`.
- **`catalogo`** — até 3 ids globais. A vitrine selecionada do catálogo usa o cartão
  de Aparelho no formato retangular, sem foto, sob "Aparelhos em destaque"
  (ticket 121).
- **Aparelho em destaque** exige **Análise publicada com imagem de abertura** e
  ao menos uma **Oferta**. Um id sem uma das duas coisas **falha o build**, com a
  posição, a capacidade e o id na mensagem; id mal formado, inexistente, repetido
  na mesma lista, lista acima do limite (1 no hero, 3 nos destaques, 3 no
  catálogo) e capacidade não comercial/fora de `filtros.json` também falham. O
  build avisa, sem falhar, quando uma capacidade monitorada não tem card
  elegível ou quando uma Análise está sem Oferta.
- **Seleção preenchida é soberana.** Sem lista para uma capacidade, vale a
regra automática: os Aparelhos com Análise + Oferta, da Análise mais recente para
a mais antiga (até 3). Uma lista vazia também devolve a posição à regra
automática.

```bash
pnpm selecao                       # menu por teclas (setas + Enter)
pnpm selecao listar                # estado atual, Aparelhos elegíveis e pendências
pnpm selecao verificar-links       # mesmo relatório do comando acima
pnpm selecao definir-hero 12000 ap-…|null
pnpm selecao definir-destaques 12000 ap-… ap-…|--auto
pnpm selecao definir-catalogo ap-… ap-…|--auto
pnpm selecao editar-oferta ap-… --url https://… [--loja "Amazon"] [--indice 1]
```

O menu é operado por teclas: **↑/↓** navegam, **Enter** escolhe (ou confirma) e
**Esc/b** volta — no menu principal, sai. O menu principal escolhe **uma**
ferramenta por vez; as telas de seleção aceitam mais de um Aparelho. Cada tela
tem um **enunciado** com o que pode ser feito e o limite: **1** Aparelho por
capacidade no hero, **até 3** nos Aparelhos em destaque (home e Assistente) e
**até 3** no catálogo. O limite é barrado na hora, com aviso, e nada é truncado
em silêncio. As telas reabrem com a seleção atual marcada; confirmar sem marcar
nada devolve a posição à **regra automática**. Só Aparelhos **elegíveis**
(Análise com imagem + Oferta) aparecem, sem digitar id. O menu aponta uma
Análise sem Oferta como **estado inválido** — fora de card, sem fluxo separado
de cadastro. O script valida antes de gravar: em erro, nada é escrito.
Ele **não publica e não commita**; ao terminar, lembra os checks
(`pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`). A
única ferramenta que remove conteúdo versionado é **Excluir Análise**, e só
depois da confirmação com o slug digitado.

O fluxo de conteúdo é **dossiê + imagens WebP + link de afiliado → Análise +
Oferta**: o texto editorial vem do dossiê, as imagens ficam em
`src/assets/analises/<slug>/`, e a Oferta é criada junto com a Análise em
`ofertas.json` (a invariante é que não existe Análise sem Oferta). O menu
principal tem a opção **Nova Análise** para montar esse pacote num passo só —
veja [Criar uma Análise a partir de um dossiê](#criar-uma-análise-a-partir-de-um-dossiê).

## Criar uma Análise a partir de um dossiê

O `pnpm selecao` → **Nova Análise** monta o pacote de publicação a partir de
`local/` na raiz do repositório (ou de uma pasta explícita). O fluxo é linear:

1. Garante a pasta de trabalho; se `dossie.json` + `corpo.md` já existem, pula
   o briefing.
2. Pergunta, em etapas separadas, os **links do produto** para a pesquisa (um
   ou mais, separados por vírgula, ponto e vírgula, espaço ou quebra de linha;
   com ou sem `https://`) e o **link de afiliado** do Mercado Livre ou da
   Amazon — que costuma ser diferente do link da loja do mesmo produto; com ou
   sem `https://`; o script não tenta reconhecer o link de afiliado entre os
   links de pesquisa: ele é informado na própria pergunta — e grava
   `local/briefing.md` com os links normalizados, data e orientação para o
   agente, incluindo **analisar cada link a fundo** (vasculhar a página atrás
   das especificações e confirmar cada número com a fabricante e o INMETRO).
3. **Pausa com Enter** enquanto você pede ao agente no chat para gerar
   `local/dossie.json` e `local/corpo.md`. O script **não chama LLM nem API**,
   não faz rede e não inventa texto, preço, dado ou imagem.
4. Valida o contrato e as regras de qualidade: `imagens` com `arquivo`, `secao`,
   `alt`, `legenda?` e `prompt` completo (abaixo); cada `{{imagem:...}}` sozinho
   na linha e sob o H2 declarado em `secao`; imagem declarada sem uso gera aviso
   e não é copiada. Frases de instrução copiadas do template são recusadas com a
   linha no erro; comentários HTML do `corpo.md` são ignorados. Corpo com menos
   de 5 H2, H2/parágrafo repetido ou falta de Veredito/`Fontes:` gera aviso.
5. Mostra a **checklist de imagens** uma por vez (nome, seção, descrição,
   prompt): presente segue, ausente espera o arquivo + Enter, `p` pula só a
   figura do corpo (a abertura é obrigatória e não pode ser pulada). A figura
   pulada sai do MDX (placeholder, figura e import), não entra em `copias` e não
   deixa placeholder residual nem quebra a validação.
6. Valida `{{oferta}}` no `corpo.md`: exatamente um, entre a primeira e a
   última seção; se faltar, insere no ponto médio dos H2 com aviso; mais de um
   ou fora do meio é erro. No MDX o marcador vira a chamada ao componente da
   Oferta do meio.
7. Bloqueia título novo cuja terminação normalizada de 2+ palavras coincida
   com a de outra Análise publicada (nomeia o conflito).
8. Mostra o resumo, pede confirmação explícita e grava MDX + imagens + Oferta.
9. Pergunta se pode apagar os arquivos de `local/` — padrão **não**, só para a
   pasta padrão. `s`/`sim` apaga `dossie.json`, `corpo.md`, `briefing.md`,
   imagens e subpastas, preservando o `.gitkeep`; Enter, `n` ou Esc mantêm.

A pasta de trabalho padrão é `local/` (fora do git; só `local/.gitkeep` é
versionado). Caminho explícito continua aceito:

```bash
pnpm build                # a base servida precisa estar atualizada (aparelhoId)
pnpm selecao              # menu → "Nova Análise" (usa local/)
# ou, por argumento:
pnpm selecao nova-analise ~/dossies/springer-12000 --url https://… [--loja "Amazon"] [--sim]
```

Com `--sim` o wizard não pergunta nada: exige pasta pronta com dossie+corpo+imagens,
valida e grava. Sem link de afiliado reconhecido entre os links, o script pergunta
link e loja como antes. Links colados sem esquema (`www.samsung.com.br/...`,
`www.mercadolivre.com.br/...`) ganham `https://` automaticamente; `--url` e
`--loja` continuam funcionando no caminho explícito.

`local/` na raiz do repositório:

```
local/                    # pasta de trabalho padrão (fora do git)
├── .gitkeep              # versionado; nunca apagado
├── briefing.md           # gravado pelo script (links, data, orientação)
├── dossie.json           # gerado pelo agente após o briefing
├── corpo.md              # gerado pelo agente após o briefing
├── abertura.webp         # imagem de abertura
└── fluxo-de-ar.webp      # ou imagens/fluxo-de-ar.webp
```

**`dossie.json`** — `aparelhoId` (`ap-<12 hex>`), `slug`, `titulo`, `descricao`,
`data` (YYYY-MM-DD), `imagem` (a abertura) e `imagemAlt`, mais `imagens`: a lista
de `{ arquivo, secao, alt, legenda?, prompt }`. Para a abertura, `secao` é
`"Abertura"` e o `arquivo` deve coincidir com `imagem`. Só os arquivos listados
em `imagens` são copiados. O `titulo` precisa de uma terminação própria: as 2+
palavras finais não podem coincidir com as de outra Análise publicada. O
`prompt` é um pedido completo de geração (mínimo 80 caracteres), com assunto e
modelo exato, ângulo, composição, iluminação, fundo, estilo, restrições (sem
texto/logotipo inventado, sem marca-d'água) e a **resolução ou proporção ideal**
(ex.: `proporção 3:2, resolução ideal 1800×1200 px`; as referências usam fontes
de 1376 a 2736 px de largura); prompts curtos ou sem resolução/proporção são
recusados. Modelo em `docs/templates/dossie.json.template`.

**`corpo.md`** — a prosa da Análise. A **abertura é inserida pelo script no
topo**; as outras figuras entram pelo placeholder `{{imagem:fluxo-de-ar.webp}}`,
numa linha sozinha e sob o H2 declarado em `secao`. Exatamente um marcador
`{{oferta}}` fica entre a primeira e a última seção. O placeholder com arquivo
não declarado, inline no meio do parágrafo, apontando a abertura, ou fora de uma
seção H2 é recusado antes de qualquer escrita. Escreva prosa própria no porte das
Análises publicadas (10–15 seções H2, tabela INMETRO × fabricante, H3/FAQ,
bullets, links para a ficha e a capacidade no Veredito e a linha `Fontes:`), sem
copiar frases/instruções do template nem repetir H2 ou parágrafos; comentários
HTML do template são ignorados pelo script.

O wizard mostra o **Aparelho detectado** (marca, modelo, capacidade) e pergunta
— ou confirma — o **link de afiliado**, a **loja** (Mercado Livre ou Amazon:
reconhecida pela URL; se não der, pergunta em vez de adivinhar) e a **data**
(padrão hoje), mais os campos que faltarem no `dossie.json`, um a um. Depois
valida tudo **antes de escrever**: Aparelho na base, `slug` único, nenhuma
Análise nem Oferta anterior para o mesmo `aparelhoId`, `corpo.md` e as imagens
presentes (a abertura é obrigatória; figuras do corpo ausentes podem ser puladas
com `p` na checklist), link https das duas lojas e os campos obrigatórios do
frontmatter. Em erro, nada é gravado e a mensagem nomeia o campo ou arquivo e o
que fazer; o wizard deixa corrigir um campo e tentar de novo sem perder as
respostas já lidas.

A gravação só acontece depois do **resumo do que será criado e alterado** e de
uma confirmação explícita:

- cria `src/content/analises/<slug>.mdx`, com frontmatter, imports do
  `astro:assets`, a figura de abertura e o corpo com os placeholders trocados
  por figuras, e a importação e chamada do `OfertaMeio`;
- copia as imagens para `src/assets/analises/<slug>/` (sem sobrescrever arquivo
  existente sem confirmação);
- acrescenta a Oferta `{ aparelhoId, loja, url }` ao fim do `ofertas.json`, sem
  duplicar o Aparelho.

Ao terminar, roda a validação local do contrato (Análise + Oferta), imprime o
lembrete dos checks — o script **não executa o build** e **não commita** — e
oferece **“Colocar numa vitrine agora?”** (hero, Aparelhos em destaque ou
catálogo), reusando as telas do próprio menu. Pular é uma resposta válida: a
seleção fica para depois, e o Aparelho já é elegível assim que a Análise e a
Oferta existem.

O script é determinístico: a validação local evita o erro óbvio, mas o `build`,
os testes e a revisão continuam sendo a porta de entrada do PR.

## Excluir uma Análise

`pnpm selecao` → **Excluir Análise** tira uma Análise publicada dos dois lados do
site:

- o MDX em `src/content/analises/<slug>.mdx`;
- as Ofertas do `aparelhoId` em `ofertas.json` (a invariante Análise ↔ Oferta
  vale nos dois sentidos);
- as posições de `selecao.json` que apontam para o Aparelho: no hero a
  capacidade continua monitorada e sem card, nos destaques e no catálogo o id
  sai da lista, e uma lista que esvazia volta à regra automática.
- no **passo final**, pergunta **S ou N** se apaga a pasta de imagens derivada
  do `imagem` do frontmatter (`src/assets/analises/<pasta>/`). A pasta só sai
  com `s`/`sim` — `n`, Enter ou Esc mantêm; uma pasta compartilhada com outra
  Análise fica no disco sem pergunta.

Antes de apagar, a tela mostra exatamente o que sai e o que fica, e exige o
**slug digitado** como confirmação — Enter cancela. O script não commita: a
recuperação é o git.

## Buscar o `id` de um Aparelho para o frontmatter

Uma Análise é ligada ao Aparelho pelo `aparelhoId` do frontmatter. Para achar esse
`id` sem caçar no JSON:

```bash
pnpm aparelho:buscar "britania"
pnpm aparelho:buscar "12.000"
pnpm aparelho:buscar "gjc07"
```

A busca é por marca, modelo (trecho, sem diferenciar caixa nem acento) ou potência
em BTU (valor exato), e lê a base servida publicada em `data/build/` — rode
`pnpm build` antes se ela estiver desatualizada. A saída lista um Aparelho por linha:

```
32 Aparelhos encontrados para "britania":

BRITÂNIA — BAC24FC — 24.000 BTU — ap-c8637455a11e
BRITÂNIA — BAC12FC — 12.000 BTU — ap-a14e9894ce8e
...

Copie o `id` para o `aparelhoId` no frontmatter da Análise.
```

Sem resultado, o comando imprime uma mensagem clara em vez de saída vazia. Ele só
lê a base: não altera `data/build/` nem cria artefato.

## Chips dos filtros do catálogo

As marcas e capacidades que aparecem como **botões** no topo dos filtros vêm de
`apps/site/filtros.json` — uma curadoria do site, fora de `data/build/`:

```json
{
  "marcas": [
    { "valor": "MIDEA", "rotulo": "Midea" },
    { "valor": "LG", "rotulo": "LG" }
  ],
  "btus": [9000, 12000, 18000]
}
```

- `valor` é o filtro (a Marca de catálogo, ou a capacidade em BTU/h) e `rotulo`
  é o texto do chip. O resto continua no `<select>` de cada filtro.
- A ordem das marcas é a dos chips; as capacidades são exibidas em ordem
  crescente. O chip aceso **é** o valor do filtro — clicar de novo limpa, e
  escolher no `<select>` desliga o chip.
- Um valor curado que não existe na base atual é **escondido em silêncio** (a
  lista é curadoria, o dado manda). O build **falha** com rótulo vazio, marca ou
  rótulo repetido, ou capacidade que não seja inteira e positiva.
- Nada disso entra em `data/build/`, na API ou na consulta: é apresentação.

## Assistente de dimensionamento

O Assistente (`/assistente/`) é um configurador interativo, determinístico e sem IA em runtime que traduz três etapas sobre o ambiente — ambiente e sol, tamanho e pessoas, equipamentos/lâmpadas/janelas — numa capacidade comercial de ar-condicionado (9.000 a 60.000 BTU/h). O motor é puro (`apps/site/src/lib/assistente.ts`) e a ilha React apenas coleta respostas e renderiza; todo o estado vive na URL, então o resultado é compartilhável. Acima de 60.000 BTU/h indica mais de uma unidade e avaliação técnica. O resultado leva aos Aparelhos analisados daquela capacidade e à tabela filtrada por BTU/h.

Coeficientes fixos: base por m² conforme incidência solar (sem sol 600, manhã 650, tarde 750, dia todo 800 BTU/h), +600 BTU/h por pessoa adicional (limite superior da faixa), +600 BTU/h por eletrônico, +100 BTU/h por lâmpada, +200 BTU/h por janela a partir da 3ª, arredondamento comercial para cima e alternativa dividida (ex.: 24.000 → 2 × 12.000). É um Valor calculado, nunca um Valor oficial do INMETRO.

## Escrever uma Análise

Uma **Análise** é uma peça editorial em MDX sobre **um** Aparelho, publicada em
`/analises/<slug>/` e ligada à ficha pelo `aparelhoId` (ADR-0015). Os arquivos
vivem em `apps/site/src/content/analises/` — nada dela entra em `data/build/`:

```mdx
---
aparelhoId: ap-c8637455a11e
slug: britania-bac24fc-analise
titulo: "Britânia BAC24FC: o que conferir antes de instalar os 24.000 BTU/h"
descricao: "Uma leitura editorial do Britânia BAC24FC."
data: 2026-10-20
---

## O que os dados mostram

Texto editorial, com números próprios...
```

- `aparelhoId` é o `id` do Aparelho — obtenha com `pnpm aparelho:buscar "termo"`.
- `slug` vira a URL e precisa ser único, sem `/`.
- `data` pode ficar sem aspas; o build normaliza para `YYYY-MM-DD`.
- Imagens entram pelo componente de imagem do Astro (`astro:assets`), com `alt`.
- O **título** tem personalidade, fica ligado ao aparelho e não usa fórmula
  pronta de pergunta no fim. A terminação (2+ palavras finais normalizadas) não
  pode repetir a de outra Análise publicada — o script bloqueia e nomeia o
  conflito.
- O corpo tem o **núcleo fixo** — resposta direta no lead, dados oficiais do
  INMETRO, veredito e fontes — mais **3 a 6 seções variáveis** conforme o
  aparelho, sem repetir a sequência de H2 de outra Análise.
- O **template da Análise monta** o banner de transparência, os cartões do topo
  e do fim, o CTA do Assistente e a seção de dados oficiais; no corpo, a Oferta
  do meio entra pelo marcador `{{oferta}}` do `corpo.md` (que vira
  `<OfertaMeio aparelhoId="..." />` no MDX). Não escreva cartões de Oferta nem
  CTA à mão.
- Na página, o índice `/analises/` usa a variante D em grade de duas colunas
  (uma no celular) com a imagem padrão decorativa, e a Análise individual usa a
  variante B: duas colunas no desktop, com a lateral `sticky` de "Neste artigo" e
  "Dados do aparelho" (oculta no celular), aviso de transparência discreto e
  três cartões de Oferta (topo, meio e fim). A foto de abertura é do artigo e do
  `og:image`; os cartões das vitrines usam a imagem padrão decorativa.
- Com **zero** Análises o site fica exatamente como hoje: sem `/analises/`, sem
  menu, sem `analises.json` e sem entrada no sitemap. A primeira Análise liga
  tudo automaticamente, inclusive o "Leia a análise" na ficha do Aparelho.
- O build valida o contrato e **falha** em campo obrigatório vazio, `aparelhoId`
  fora do formato, `slug` repetido ou mais de uma Análise para o mesmo Aparelho.
- Se o Aparelho sair da tabela, a Análise continua publicada em estado degradado:
  aviso de que ele não consta na Versão atual, sem bloco de dados e sem CTA.

O caminho recomendado é não escrever este arquivo à mão: o `pnpm selecao` →
**Nova Análise** parte de `local/` (briefing → pausa para o agente gerar
`dossie.json` e `corpo.md` → validação → checklist de imagens → gravação)
e gera o MDX, copia as imagens e cria a Oferta no mesmo passo, com o frontmatter
validado. O guia normativo é
[`docs/agents/como-escrever-uma-analise.md`](docs/agents/como-escrever-uma-analise.md),
com modelos em [`docs/templates/`](docs/templates/) (veja "Criar uma Análise a
partir de um dossiê", acima).

## Comparar aparelhos

A Comparação (`/comparar/`, item "Comparar" no menu entre Aparelhos e Assistente) coloca até três modelos lado a lado numa matriz neutra de atributos — Tipo, Função, Capacidade, Tensão, Consumo anual, IDRS e Classe — lidos dos Dados declarados do INMETRO. Não destaca "melhor valor": a leitura editorial fica nas Análises.

Duas portas de entrada compartilham o mesmo contrato de URL, `?ids=id1,id2,id3` (máximo de 3, ordem preservada, separado dos filtros da tabela):

- **Na tabela**: coluna "Comparar" com checkbox como primeira coluna, barra de ação com a contagem, "Comparar" (habilitado com 2 ou 3) e "Limpar seleção"; a seleção sobrevive a filtro, busca, ordenação e "Limpar filtros", e navega para `/comparar/?ids=...`.
- **Na página `/comparar/`**: três comboboxes com sugestões, cartões com "Trocar"/"Remover", estado vazio, convite com 1 modelo, matriz com 2 ou 3, aviso de ids descartados e "Limpar comparação".

A comparação é estado de interface: recarregar ou compartilhar o link abre a mesma seleção em outro navegador, e a página publica canonical sem `ids`.

## Custo estimado de energia

A calculadora traduz o consumo declarado pelo INMETRO em reais. O motor puro
(`apps/site/src/lib/custo.ts`) segue o ciclo de medição do órgão — **2.080 h/ano**
(≈ 5,7 h/dia):

```
consumo por hora  = consumo anual ÷ 2.080
consumo mensal    = consumo por hora × horas/dia × dias/mês
custo mensal      = consumo mensal × tarifa (R$/kWh)
custo anual       = custo mensal × 12
```

Ela vive em dois lugares, com o mesmo cenário e o mesmo contrato de URL:

- **na ficha** do Aparelho, na seção "Consumo e custo", já preenchida com São
  Paulo, 8 h/dia e 30 dias, com o custo por mês como número principal, a conta
  aberta, a data de referência e a fonte da tarifa;
- **na comparação**, num painel único no topo (só com 2 ou 3 modelos), com os três
  números em cada cartão e a seção "Custo estimado (seu uso)" na matriz — sem ★,
  sem "menor custo" e sem vencedor (ADR-0021 e ADR-0022).

As chaves são `uf`, `tarifa`, `horas` e `dias`; os padrões (`SP`, `8`, `30`) **não**
aparecem na URL, `uf=` vazia é "Tarifa informada" e um valor inválido cai no padrão
em silêncio. As tarifas de referência são uma curadoria **do site**
(`apps/site/tarifas.json`, uma entrada por UF com `tarifa`, `referencia` e `fonte`),
validadas no build: faltar uma UF, repetir, tarifa não positiva ou `fonte` em branco
falha o build. Elas nunca entram em `data/build/`.

O resultado é um **Valor calculado**, não um Valor oficial: anda sempre com as
entradas, a fórmula e o aviso de estimativa, e não promete economia. Um Aparelho com
Variantes de consumo divergente mostra **faixa** (mínimo–máximo).

## Páginas institucionais

`/contato/`, `/politica-de-privacidade/` e `/termos-de-uso/` ficam no rodapé de todas
as páginas e no sitemap. O e-mail é uma constante única (`EMAIL_CONTATO`, em
`apps/site/src/lib/institucionais.ts`) e é o destino do formulário de contato; a
política descreve só o que existe hoje (sem cadastro, login ou cookies próprios; o
formulário de contato como único ponto que pede dados; Cloudflare Web Analytics sem
cookies; calculadora e Assistente no navegador) e os termos separam Valores oficiais
de Valores calculados e explicam as Ofertas de afiliado. O site não vende, não
exibe preços e não processa pedidos.

## Formulário de contato (Pages Function + Resend)

`/contato/` posta em **`POST /api/contato`**, uma Pages Function
(`apps/site/functions/api/contato.ts`) que entrega a mensagem pelo Resend na caixa
de entrada do site — decisão no ADR-0024. A regra (validação, armadilha anti-spam e
montagem do e-mail) é pura e vive em `apps/site/src/lib/contato.ts`; a chave fica no
secret `RESEND_API_KEY` do projeto Pages, e o remetente padrão é o de teste do
Resend (`onboarding@resend.dev`), trocado por `CONTATO_REMETENTE` quando o domínio
próprio existir.

`astro dev` não executa Functions. Para testar o envio localmente, rode o site
pelo wrangler com a chave em `apps/site/.dev.vars` (ignorado pelo git):

```bash
pnpm build && pnpm build:site
cd apps/site
printf 'RESEND_API_KEY=re_sua_chave\n' > .dev.vars   # valor do painel do Resend
pnpm exec wrangler pages dev dist                    # http://127.0.0.1:8788
```

O passo a passo, o teste por `curl`, o significado de cada status e a verificação
em produção estão em `docs/agents/ci-cd-setup.md` §2.8.

## Atualizar a base de aparelhos via `pnpm selecao`

O `pnpm selecao` → **Atualizar base de aparelhos (.csv)** é um guia/orquestrador
para a exportação nova do INMETRO. Ele não baixa nada, não edita a camada curada,
não faz rede e não executa `git add`/`git commit`/`git push`. O fluxo é linear:

1. Pergunta o **CSV da exportação** (caminho absoluto, `~/…` ou relativo à raiz
   do repositório). Em branco, lista os `.csv` de `data/raw/` e aceita um nome da
   lista ou outro caminho. Fora de `data/raw/` qualquer `.csv` é aceito; dentro
   dela só `inmetro-export-YYYY-MM-DD.csv` — outro nome é recusado, sem apagar
   nem renomear o arquivo.
2. Pergunta a **data de obtenção** (sugestão tirada do nome do arquivo em
   `YYYY-MM-DD` ou `DD-MM-YYYY`, senão a data de hoje) e confirma o destino
   `data/raw/inmetro-export-<data>.csv`.
3. Roda o build pelo pipeline (`runBuild`), que grava o snapshot em `data/raw/`,
   regenera `data/build/` e escreve `reports/revisao-<data>.md`. Se o build
   falhar, o wizard mostra o erro e para.
4. Mostra o caminho e o resumo do Relatório de revisão (novos, alterados,
   ausentes, anomalias novas, vínculos sugeridos) e espera a confirmação de
   revisão (`s`). Interromper com `Esc` nesse ponto só encerra o guia: o build
   do passo 3 já gravou `data/raw/`, `data/build/` e `reports/` e nada foi
   commitado — desfaça com `git restore` (arquivos rastreados) e `git clean`
   (arquivos novos) se não quiser mantê-los.
5. Lembra que Exceções manuais e Vínculos confirmados são opcionais (camada
   curada), com o sha256 completo da versão e os caminhos dos arquivos.
6. Lê `git status --porcelain`, mostra os arquivos relevantes e imprime os
   comandos `git add` e `git commit` sugeridos — não os executa.
7. Lembra de abrir o PR para `main`: o CI detecta o CSV novo em `data/raw/`,
   anexa o Relatório de revisão e, após o merge, o `publish.yml` publica no
   Cloudflare Pages (ADR-0004).

O caminho manual continua oficial. Coloque o CSV fora de `data/raw/` (ou já com o
nome canônico dentro dela) e rode:

```bash
pnpm build -- --source <caminho-do-csv> --obtido-em YYYY-MM-DD
```

É esse comando que ingere a Versão nova: ele copia o CSV para
`data/raw/inmetro-export-<data>.csv`, atualiza o `manifest.json` e gera o
Relatório de revisão. `pnpm build` sozinho reconstrói a Versão atual do
`manifest.json` e **não** ingere um CSV novo. Depois, commite `data/raw/`,
`data/build/` e `reports/` no mesmo PR (veja "Antes de dar push").

## ⚠️ Antes de dar push

Rode a suíte completa **e** o build antes de enviar qualquer mudança:

```bash
pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test
```

Esse é o **comando de validação da fase**: no fechamento de cada fase, confirme
também que `pnpm build` reproduz `data/build` + `reports` byte a byte, que
`pnpm build:site` gera o número esperado de páginas (**2.434** —
2.430 base + o `404.html` + duas Análises publicadas + o índice, incluindo `/comparar/`
e as três institucionais `/contato/`, `/politica-de-privacidade/` e `/termos-de-uso/`) e que
`pnpm test`, `pnpm typecheck` e `pnpm lint` estão verdes.

E **commite os artefatos gerados junto com a mudança** sempre que ela tocar o CSV
bruto (`data/raw/`) ou a camada curada (`data/excecoes-manuais.jsonl`,
`data/vinculos-confirmados.jsonl`, `data/marcas-catalogo.jsonl`). O `pnpm build`
regenera `data/build/` e `reports/revisao-<data>.md`; esses arquivos são **commitados** e o CI falha se
divergirem de um build novo (o gate *"Published artifacts match a fresh build"*).

**Nunca edite `data/build/` à mão** — ele é derivado. Alterações de conteúdo
passam só pela camada curada (Exceção manual, Vínculo confirmado; a Marca de
catálogo agrupa marcas na consulta sem alterar conteúdo); o resto é regra de
formato no pipeline.

## Licença

O repositório usa **duas licenças**, separadas por tipo de material:

- **Código** (pipeline, pacotes, site, scripts e testes) — [MIT](LICENSE).
  Use, modifique e redistribua livremente, mantendo o aviso de copyright.
- **Conteúdo editorial** (textos, Análises em MDX, descrições e textos do site) —
  [CC BY-NC 4.0](LICENSE-CONTENT). Compartilhe e adapte com atribuição a
  **TecGenn**, apenas para fins não comerciais.

Os dados brutos do INMETRO mantêm a origem e as condições do órgão publicador;
a proveniência de cada Versão está em `data/build/manifest.json`.

## Contribuição

Trabalhe em uma branch e abra um Pull Request para `main` (a branch é protegida por
PR + check do CI). O merge é a publicação (ADR-0004). Detalhes do fluxo e das ações
manuais necessárias em `docs/agents/ci-cd-setup.md` e `AGENTS.md`.
