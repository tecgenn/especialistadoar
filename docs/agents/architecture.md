# Arquitetura

Como o código do Especialista do Ar está estruturado. Descreve o estado atual
(código de build + dados + docs) e a forma pretendida nas fases de entrega.

## Propósito

Transformar a exportação oficial de produtos do INMETRO (um CSV) numa base
estruturada e versionada de aparelhos de ar-condicionado que agentes de IA e um
site possam consumir, sem que ninguém precise parsear a exportação bruta. O
**consumidor principal é um agente de IA**; a base deve ser consultável tanto como
arquivos estáticos quanto por uma API híbrida.

## Escopo

Entregue em fases — ver `docs/prd.md` para o detalhamento completo. **MVP = Fases
1–3**; admin é pós-MVP.

1. **Pipeline, dataset, relatório, testes** — bruto → base servida → relatório de
   revisão.
2. **API, docs, teste com agente** — JSON estático (o Worker dinâmico da fase 2
   foi aposentado na fase 4, ADR-0011); o teste de aceitação com um agente é o
   **portão de decisão** antes de construir o site.
3. **Site (Astro), Ofertas, verificação de links sob demanda.**
4. **Admin** (pós-MVP) — na prática, **observabilidade** (Fase 4).

> **Fase 4 (concluída, 2026-10-19).** O "admin" colapsou em observabilidade
> (o conteúdo continua no git, editado por PR comum). Decisões: **aposentar o
> Worker dinâmico** (ADR-0011), **trilha dupla de CI/CD** com o Relatório de
> revisão só em nova Versão da tabela (ADR-0012) e **observabilidade por
> dashboards** (ADR-0013), com verificação de links manual (ADR-0014). Este
> documento já reflete os tickets 13, 14 e 15; o Valor calculado virou fórmula
> documentada em `docs/base-consumer-guide.md`.

## Fonte de verdade

- **`data/raw/inmetro-export-<data>.csv`** — a exportação do INMETRO. Fonte
  canônica (uma *Versão da tabela*). Superconjunto do PDF publicado: Ativo +
  Cancelado + Inativo, mais o código de barras. Cada exportação nova é guardada
  imutável e identificada por sha256 no `manifest.json`.
- **PDF** (`Condicionadores de ar 2025.pdf`) — **removido.** Reobtido do INMETRO
  apenas se algum dia for preciso cruzar dados.
- **`produtos.csv`** — descartado (idêntico em conteúdo ao CSV de exportação; só a
  ordem difere).

Caveats medidos do CSV (tratados pelo parser, não à mão):

- **BOM** UTF-8 no início — parsear com `bom: true`.
- O **cabeçalho** tem um campo entre aspas com vírgula
  (`"Se outro fluido refrigerante, especificar"`) e um **espaço à direita** num nome
  de coluna — parsear o cabeçalho em RFC 4180 e aparar os nomes antes de validar.
- `º` (ordinal) e `°` (grau) misturados entre colunas — regra de formato.

## Camadas

```
.github/                               # CI (build+testes) e publicação (Cloudflare Pages)
  workflows/{ci,publish}.yml
  actions/setup/action.yml             # composite: pnpm + Node 24 + install
  branch-protection.json               # regra de branch de main (reaplicável)
data/
  raw/inmetro-export-YYYY-MM-DD.csv   # imutável, versionado + sha256 no manifest
  excecoes-manuais.jsonl              # CAMADA CURADA: correções à mão (motivo + fonte)
  vinculos-confirmados.jsonl          # CAMADA CURADA: fusões confirmadas por pessoa
  marcas-catalogo.jsonl               # CAMADA CURADA: Marcas de catálogo (agrupamento)
  build/
    aparelhos.jsonl                   # base servida (Aparelhos com Dados declarados)
    aparelhos.json                    # espelho em array do acima
    consulta.json                     # dataset enxuto de consulta (~520 KB, com marcaCatalogo, função e classes)
    registros.jsonl                   # Linhas normalizadas (proveniência)
    schema.json                       # contrato JSON Schema
    manifest.json                     # metadados de versão (hash, data, contagens)
    anomalias.jsonl                   # Anomalias por Linha
    excecoes-manuais.jsonl            # cópia publicada da Camada curada
    vinculos-confirmados.jsonl        # cópia publicada da Camada curada
    marcas-catalogo.jsonl             # cópia publicada da Camada curada
reports/revisao-YYYY-MM-DD.md         # Relatório de revisão por nova versão (fase 1)
packages/pipeline/                    # o pipeline de build (CLI)
packages/api/                         # a API estática (leitura Node) + módulo de consulta isomórfico
apps/site/                            # catálogo Astro estático (fase 3)
  filtros.json                        # CAMADA CURADA do site: chips de marca/capacidade
  selecao.json                        # CAMADA CURADA do site: vitrines editoriais (hero, destaques, catálogo)
  ofertas.json                        # CAMADA CURADA do site: Ofertas (links de afiliado), só no site
  tarifas.json                        # CAMADA CURADA do site: Tarifa de referência por UF, só no site
  src/content/analises/               # CAMADA EDITORIAL do site: Análises em MDX, só no site
  src/content.config.ts               # coleção `analises` (frontmatter obrigatório)
  src/conteudo/                       # glue do site (astro:content), fora de src/lib
  scripts/verificar-links.ts          # verificação manual: imprime o relatório de links
  scripts/selecao.ts                  # menu/subcomandos: vitrines, Ofertas, Nova e Excluir Análise, Atualizar base
  scripts/buscar-aparelho.ts          # busca o id de um Aparelho para o frontmatter
  functions/api/contato.ts            # Pages Function: POST /api/contato → Resend (ADR-0024)
  public/_routes.json                 # só /api/* invoca a Function; o resto é estático
```

1. **Bruto (versionado).** Cada exportação nova é guardada intacta em `data/raw/`,
   identificada por hash de conteúdo + data de obtenção. Preserva *toda* Linha,
   inclusive as sem Dados declarados — necessário para o diff.
2. **Camada curada.** As formas sancionadas de curadoria, editadas à mão e
   **canônicas** na raiz de `data/`: as duas que alteram conteúdo são a **Exceção
   manual** (correção de um campo de uma Linha, com motivo + fonte) e o **Vínculo
   confirmado** (fusão de identidade aprovada por uma pessoa); a terceira é a
   **Marca de catálogo** (agrupamento de Marcas oficiais para a consulta, também
   com motivo + fonte). São *insumos* do build, não derivados. Ver ADR-0006 e
   ADR-0016.
3. **Build (derivado).** Um script lê um snapshot bruto + a Camada curada e emite a
   base servida, os artefatos laterais e as cópias publicadas da curadoria.
4. **Base servida.** `aparelhos.jsonl` (+ `.json`) com `schema.json`.
5. **Relatórios (derivado).** O Relatório de revisão de cada versão nova.

## Fluxo de dados

```
nova exportação CSV
    -> data/raw/<data>.csv + sha256 (manifest)        (Versão da tabela)
    -> Exceção manual sobre o Valor original          (camada curada, antes de normalizar)
    -> normalização de formato                        (regras, não exceções)
    -> detecção de Anomalias                          (sinal, não erro)
    -> Vínculo confirmado remapeia a identidade       (camada curada, antes de agrupar)
    -> agrupamento em Aparelho                        (marca + unid. interna + unid. externa)
    -> Marca de catálogo resolve a marca da consulta  (camada curada, só na consulta)
    -> validação: schema.json + invariantes           (falha dura)
    -> data/build/aparelhos.jsonl (+ .json)           (só Aparelhos com Dados declarados)
    -> data/build/consulta.json                       (dataset enxuto p/ a ilha de consulta)
    -> data/build/{excecoes-manuais,vinculos-confirmados,marcas-catalogo}.jsonl
                                                       (cópias publicadas)
    -> reports/revisao-<data>.md                      (novos / alterados / Ausentes / Anomalias / Vínculos)
    -> revisão humana (PR) antes de publicar
```

## Módulos principais

- **ingest** — registra um snapshot bruto (hash, data, origem); idempotente por
  conteúdo.
- **parse** — CSV em RFC 4180 com `bom: true`; cabeçalho aparado. Descarta logo
  as Linhas com `Status do Modelo = "Excluido"` (duplicatas/obsoletas), antes da
  normalização; o número original das Linhas seguintes é preservado para a
  proveniência e as Exceções manuais.
- **normalize** — padronização só de formato (BOM, casing, unidades-no-texto,
  parsing de tensão, coerção numérica, `º`/`°`); o texto de origem é preservado para
  proveniência. A coerção numérica segue a gramática **pt-BR**: ponto entre grupos
  de três dígitos é separador de milhar (`1.000` = 1000, `1.160` g = 1160 g,
  `1.000,50` = 1000.5), vírgula é decimal, e a parte inteira `0` nunca é milhar
  (`0.351` = 0.351). O formato en-US (milhar com vírgula) não é suportado:
  `1,000.50` vira `null`, mas `1,000` continua sendo lido como `1` (o
  comportamento anterior à regra). A coluna **IDRS** tem leitura própria: quando
  vem um inteiro sem separador (a exportação perdeu a vírgula), o ponto decimal é
  recolocado após o primeiro dígito (`55` → `5,5`, `62` → `6,2`, `33` → `3,3`);
  decimais legítimos passam intactos. É regra de formato aplicada a toda Versão,
  não Exceção manual (ADR-0017). A coluna **Modelo** perde o sufixo repetido da
  exportação `- Ar Condicionado (Air Conditioner)` por regra de formato
  (`normalizarModelo`, ticket 132); a Exceção manual fica só onde o texto restante
  é irrecuperável — o `?` ilegível da Linha 2372 e a Linha 4296, que não traz
  modelo — e cita a fonte do texto publicado no `motivo` e na `fonte`.
- **anomalias** — sinaliza valores fora do padrão (não-numérico em campo numérico,
  colunas desalinhadas) e valores numericamente válidos, mas implausíveis para a
  coluna, por uma tabela de regras de plausibilidade (`valor_implausivel`). A regra
  pode normalizar o valor pela capacidade da Linha (consumo anual por 1.000 BTU/h,
  faixa 10–120); o valor original é preservado, não corrigido. A detecção roda
  depois das Exceções, então uma capacidade corrigida não vira Anomalia. O **IDRS**
  entra na tabela com teto de `10` Wh/Wh, lido pela mesma regra de formato da
  coluna — o que a regra já corrigiu não vira Anomalia. A Anomalia **nunca exclui**
  o Aparelho (ADR-0017); o sinal fica só em `anomalias.jsonl`.
- **excecoes** — lê e valida a Exceção manual; aplica-a sobre o Valor original
  *antes* da normalização; recusa correção só-de-formato, campo inexistente e
  exceção órfã (que não casa com nenhuma Linha desta Versão da tabela).
- **vinculos** — lê e valida o Vínculo confirmado; a identidade histórica
  (`anterior`) é canônica e absorve o Aparelho novo; guarda contra ciclos.
- **jsonl** — leitura/escrita de JSON Lines (writer único, também usado para
  republicar a curadoria).
- **marcas-catalogo** — lê e valida a camada curada que agrupa Marcas oficiais
  sob a **Marca de catálogo** (motivo + fonte; alias para si mesma recusado) e
  resolve a marca de consulta de um nível. Alias cujo lado oficial não está na
  Versão da tabela é ignorado, não é erro de build. Só o dataset de consulta
  recebe o campo — a base servida mantém a Marca oficial (ADR-0016).
- **group** — dobra Linhas em Aparelhos. A identidade é marca + unid. interna +
  unid. externa (ou Modelo quando as unidades não vêm separadas); a tensão fica fora
  da identidade (bivolt é um só Aparelho). Aceita um remapeamento canônico de
  identidade vindo dos Vínculos. Lê a **Classe** da coluna oficial em `dados` de
  cada Variante (aparada, em maiúsculas; `null` quando vazia — uma Classe fora de
  A–F é preservada, sem falhar o build). A Classe não conta como Dado declarado.
  Ver ADR-0018.
- **validate** — JSON Schema (Ajv) + invariantes de domínio; violação é falha dura.
- **build** — orquestra o pipeline: resolução da versão, leitura da curadoria,
  parse/normalização/anomalias/agrupamento, validação, escrita dos artefatos e das
  cópias publicadas.
- **diff / report** — compara com a Versão anterior; classifica Aparelhos novos,
  alterados e Ausentes, além de Aparelhos sem dados declarados (regressão),
  Anomalias novas e Vínculos sugeridos; renderiza o Relatório de revisão em
  Markdown (`reports/revisao-<data>.md`). A Versão anterior é reconstruída a
  partir do seu snapshot raw, então o diff é derivado e não guarda estado. Ver
  ADR-0007.
- **api (estática)** — em `packages/api`, `abrirApiEstatica(buildDir)` lê
  `manifest.json` e `aparelhos.json` da base publicada e expõe consulta por ID,
  listas de Aparelhos e a Versão da tabela, sem servidor. É o consumo estático da
  base servida; a ilha do site reutiliza seu módulo de consulta. O pipeline expõe
  seu contrato pelo entry point (`packages/pipeline/src/index.ts`) — o `api`
  nunca importa os internos.
- **consulta** — mesmo pacote `packages/api`, mas num *entry point* **isomórfico**
  (lógica pura, **sem** dependências de Node): filtros por campo, busca textual e
  **ordenação** sobre o `data/build/consulta.json`. É importado pela **ilha do
  site** (navegador) e por qualquer consumidor que queira a mesma semântica. O
  filtro `marca` casa a
  Marca de catálogo **e** a Marca oficial, e a busca indexa as duas (ADR-0016). A
  capacidade aceita a forma exata (`btu`) ou a **Faixa de capacidade**
  (`btuMin`/`btuMax`, ambos opcionais; teto ausente = sem teto — desde o ticket 126, só por link antigo, sem controle na interface), que casa qualquer
  Variante dentro do intervalo, limites incluídos. Quando `btu` está presente, a
  faixa é **ignorada**: um link antigo (`?btu=12000`) abre o recorte exato e a
  escolha de uma forma limpa a outra no módulo de estado do site. O
  dataset projeta, por Aparelho, `funcao` e as listas únicas e ordenadas
  `classes`, `idrs` e `consumosKwh` (além de `capacidadesBtu` e `tensoes`) —
  Variantes sem o dado não contribuem. A ordenação (`ordenar`, ticket 27) é pura
  e vive aqui: A–Z por Marca de catálogo e modelo por padrão; por coluna, o menor
  valor da lista para crescente e o maior para decrescente, quem não declara o
  dado no fim. A leitura de
  arquivo fica de fora desse entry (separar por entry point é o que impede `fs` de
  entrar no bundle). Ver ADR-0008 e ADR-0018.
- **site** — em `apps/site`, o catálogo Astro como **build estático**: páginas de
  detalhe pré-renderizadas por Aparelho (`getStaticPaths` sobre `aparelhos.json`) +
  **quatro ilhas React**: a de consulta (`Consulta.tsx`) baixa `consulta.json` e
  filtra/busca **no cliente** pelo módulo isomórfico (08), com o estado na URL
  (`?marca=&tipo=&btu=&tensao=&funcao=&classe=&ordem=&dir=&q=`); a do Assistente
  está no bullet próprio mais abaixo. As outras duas — `CalculadoraCusto.tsx` na
  ficha e `Comparar.tsx` em `/comparar/` — compartilham o cenário de custo
  (ticket 56) via `useCusto.ts`/`CamposCusto.tsx`, como detalhado no bullet da
  comparação.
  Em `/aparelhos/` a ilha rende a **tabela** de Aparelhos (tickets 27 e 72): uma
  linha por Aparelho, cabeçalhos `<button>` com `aria-sort` e alvo de 44 px,
  ordenação por `ordenar` do entry isomórfico, 50 linhas e "Mostrar mais" (+50)
  com quantos restam. As colunas são seleção, Marca, Modelo (com
  `Função · Tensão`), Capacidade, Consumo, IDRS, Classe e Tipo; a
  medida lê em mono tabular à direita, com a unidade uma vez por célula, e a
  Classe reusa o `EtiquetaClasse`. A coluna "Análise" saiu no ticket 127: a
  Análise publicada marca a linha só pelo fundo `--foco` a 7% e pela barra de
  3 px à esquerda — sem selo, ícone ou célula —, e o `<thead>` ganhou fundo
  mineral a 60% sobre giz. A tabela nunca vira cartões: abaixo de 900 px ela mantém
  `min-width: 60 rem` dentro de um contêiner rolável (focável, rotulado,
  `overflow-y: clip` para o `<thead>` seguir a rolagem vertical), com seleção e
  Modelo `sticky` à esquerda e o aviso "Deslize para ver as colunas" que some
  depois da primeira rolagem via `animation-timeline`. O carregamento é um
  esqueleto com a altura da primeira página (50 linhas, como a tabela real), o
  erro de rede tem "Tentar de novo" e o recorte vazio tem ação; um botão ao lado de "Ordenar por" inverte a direção. A página usa a
  largura do **shell** como as demais rotas (ticket 160; antes a variante
  **ampla** do ticket 67), sem barra
  lateral: a **barra de ferramentas** (ticket 73) é sticky (`top: var(--altura-cabecalho-total)`, `--z-barra`,
  fundo giz e hairline inferior) e junta a busca, o botão de **Pesquisa
  avançada**, os chips do recorte efetivo (inclusive o padrão implícito de Tensão
  220 V, cujo "×" grava `tensao=`), a contagem e a ordenação. A ilha mede a
  altura da barra e publica em `--altura-barra-catalogo`, usada no `top` do
  `<thead>` sticky da tabela. Com ao menos um Aparelho marcado, um **dock**
  escuro (ticket 74) entra acima da barra — contagem `N de 3`, nomes dos modelos
  em mono, "Limpar seleção" e "Comparar" — também sticky e também medido
  (`--altura-dock`): o dock gruda em `top: var(--altura-cabecalho-total)`, a barra em
  `calc(var(--altura-cabecalho-total) + var(--altura-dock))` e o `<thead>` em
  `calc(var(--altura-cabecalho-total) + var(--altura-dock) + var(--altura-barra-catalogo))`. O dock só existe
  com seleção; ids descartados da URL continuam avisados mesmo sem dock, e o
  checkbox da seleção tem 20 px dentro de um alvo de 44 px. O painel recolhível (Marca, Tipo, Função,
  Capacidade, Classe e Tensão) está fechado por padrão e abre sozinho quando a
  URL traz um filtro avançado; no desktop é embutido e no celular vira
  sobreposição `role="dialog"` de tela cheia, com foco preso, `Esc`, retorno de
  foco, rolagem interna e "Ver N resultados" no rodapé. Depois da barra vêm a
  vitrine de Análises e a tabela; a contagem e a ordenação vivem na barra. Ao abrir
  sem querystring, o **filtro padrão** — Tensão 220 V — vale como estado inicial
  sem sujar a URL; "Limpar filtros" volta a
  ele. A ordem padrão é A–Z por Marca de catálogo e
  modelo; com busca e sem coluna escolhida, é a relevância. `/` é a **home**
  (ticket 46): um hub gerado no build (módulo puro `src/lib/home.ts`) com o H1 e
  o lead preservados, um **hero de campo de ar** (tickets 93 e 113): a primeira
  tela é um campo full-bleed em `--profundo` com luz radial e grão
  decorativos (`aria-hidden`), H1 em duas linhas fixas na grotesca com entrada
  por mask ("Seu conforto começa" / "pela escolha certa."), lead em serifa
  ("Encontre o ar-condicionado ideal, compare modelos e escolha o mais
  eficiente para seu ambiente.") e a prova
  de confiança com o ícone `escudo-check` no lugar das promessas. Ao lado, o
  **console do ambiente** é a única superfície clara: área (8–60 m²) e sol
  viram capacidade comercial pelo motor puro do Assistente, com a conta aberta
  e as contagens daquela capacidade e de Classe A calculadas no build a partir
  do `consulta.json`. O estado padrão é 16 m² com sol à tarde (12.000 BTU/h). O CTA "Encontrar meu ar ideal" e a âncora `#simulador` saíram
  no #113; as saídas nascem do resultado. No desktop, o espaço livre da coluna de
  texto recebe o **cartão do hero** (ticket 120,
  `components/HomeHeroCartao.astro`): `cartoesDoHero` monta no build um cartão por
  capacidade monitorada de `selecao.hero` (chave `null` não vira cartão), todos
  em camadas absolutas na mesma superfície, com o de 12.000 visível e os demais
  `hidden`; o cartão estica até a linha da sobra da coluna do texto para fechar na
  borda inferior do console, e a prova de confiança desce para abaixo dele; o console
  emite `capacidade-hero` e um script inline troca o cartão por crossfade de 180 ms
  só de `opacity` (instantâneo com movimento reduzido), esmaecendo o material fora
  das chaves monitoradas ou nas chaves `null`. A foto do cartão é a imagem padrão
  decorativa (ticket 149) — `alt=""`, `aria-hidden="true"`, sem `object-position` —
  e é desktop-only: o `<picture>` só resolve a imagem acima de 64 rem e o fallback
  no mobile é um GIF transparente embutido, então nenhuma imagem de cartão é
  baixada. A **régua de capacidade** do ticket 70 foi removida no
  ticket 94 (componente, módulo puro, teste e CSS): o simulador é a única
  leitura de escala da primeira tela, e a navegação por capacidade continua no
  catálogo, nos chips de Capacidade — desde o ticket 126 são as seis
  capacidades exatas curadas, não faixas. A faixa "Cobertura da base" (contagens
  de Aparelhos, marcas e capacidades) saiu no ticket 105; abaixo do hero vem a
  seção única de **Aparelhos em destaque** (tickets 96, 107, 114 e 129 —
  substitui "Capacidades populares" e "Marcas populares", e vive em
  `components/HomeDestaques.astro`): **Aparelho em destaque** é o Aparelho com
  Análise publicada (com imagem de abertura) **e** ao menos uma Oferta; a seção
  tem capacidade no cabeçalho (chips com 2+ capacidades, rótulo estático com uma
  só), todos os painéis no HTML e um script inline que só esconde os inativos.
  Os cartões são iguais dentro da capacidade (até 4; sem seleção curada, os mais
  recentes em Análise) e usam o **Cartão de Aparelho** compartilhado no formato
  `compacto` (ticket 129 — `src/lib/cartao-aparelho.ts`,
  `components/cartao-aparelho/`), com o fundo cinza, a imagem padrão decorativa
  4:3 de 84 px ao lado da marca (logotipo normalizado por área óptica —
  `tamanhoOpticoDoLogo`, 1120 px² com foto e 760 px² sem foto, ticket 128 — e
  modelo em texto), a placa
  2×2 (`Capacidade:`, `IDRS:`, `Classe:` e `Tipo:` mostrando "Split" quando o dado
  começa com "Split"), sem o título da Análise, e dois botões lado a lado ("Ver
  análise" e "Ver ficha técnica"); a Oferta fecha o cartão numa faixa de largura
  inteira com hairline no topo (V1, ticket 128): badge da loja à esquerda e "Ver
  oferta" à direita como dois links para o mesmo destino — o badge com nome
  acessível próprio e o botão com os mesmos estados do primário (Unificado 3,
  ticket 147): `--azul-frio` em repouso, fundo `--selecao-fundo` com borda visual
  de 2 px `--selecao-borda` e texto `--brisa-tinta` no hover/foco e
  `--selecao-ativa` no pressed, com seta à direita acompanhando o texto. A grade tem 4/2/1 colunas em
  ≥1024, 640–1023 e <640 px, com teto de 20 rem por cartão, centralizado na
  célula; os cartões da mesma linha mantêm a mesma altura. O painel fecha com
  "Ver todos de N BTU/h". A grade estática de **Análises em
  destaque** e `AnalisesDestaque` saem no #114: a leitura continua em
  `/analises/`, no menu e no cartão. A chamada do Assistente saiu da home no
  ticket 98: repetia a estimativa do hero sem acrescentar fatores, conta aberta
  por fator ou confiança. O caminho para a ferramenta completa fica na ação
  "Continuar no Assistente" do resultado, na nota do simulador e na metodologia
  (ticket 104), e a constante `PASSOS_ASSISTENTE` foi removida. FAQ e
  Metodologia/INMETRO em `<details>` nativo (ticket 99), agora na seção
  "Antes de decidir" com abas (ticket 115; controle segmentado puro em
  `lib/abas.ts`, testado à parte). O `<head>` publica `WebSite` e
  `FAQPage`; a home não baixa JSON no cliente. A Versão da base aparece apenas
  no footer, em fonte pequena (ticket 95). Os links antigos
  `/?marca=…` são levados a `/aparelhos/` com a mesma querystring por um script
  curto na home (o `_redirects` não separa a mesma URL por parâmetros), e o menu
  tem Aparelhos, Assistente e, com ≥ 1 Análise, Análises.
  Uma integração copia `data/build/*` para
  `dist/`, então a API estática continua servida nas mesmas URLs
  (`/aparelhos.json`, `/consulta.json`, …). A página de busca do site saiu
  (ticket 30): `/busca/` e `/busca` redirecionam (301) para `/aparelhos/` por
  `apps/site/public/_redirects`. Os **chips de filtro** (marcas conhecidas e as
  seis capacidades comuns) vêm de uma curadoria do site (`apps/site/filtros.json`),
  validada no build:
  viram `<button aria-pressed>` a um clique, o resto fica no `<select>` e um
  valor curado ausente da base é ocultado — site-only, sem tocar em
  `data/build/` nem na semântica da consulta. A **ficha** do Aparelho
  (`src/lib/ficha.ts`) funde as Variantes de `dados` idênticos num bloco só com as
  tensões unidas, omite as vazias e troca as 13 linhas repetidas por um resumo e
  uma grade 2×2 das condições de ensaio (35 °C e 29 °C × carga total e parcial).
  O topo monta trilha, etiquetas e três leituras (`leiturasDaFicha`, nos
  primitivos `Trilha`, `EtiquetaClasse` e `Leitura`) numa fita de largura total;
  abaixo vêm as abas (ticket 155), descritas pelo módulo puro `ABAS_DA_FICHA` /
  `abasDaFicha` / `abaDaSecao` (`src/lib/ficha.ts`) e renderizadas só com as
  seções presentes — Resumo, Consumo e custo, Condições e registros e, com
  Análise publicada, Leia a análise. Um `<script>` empacotado da própria página
  importa `indiceDaAba`/`teclaDeAba` (`src/lib/abas.ts`) para a navegação por
  teclado (setas, Home, End, roving tabindex), mantém os painéis acessíveis por
  `role="tablist"`/`tab`/`tabpanel`, ativa a aba certa ao abrir uma âncora ou
  receber `hashchange` e atualiza a URL via `history.replaceState` sem criar
  histórico extra; sem JavaScript os painéis ficam visíveis e a lista de abas
  não aparece. O mesmo script liga "Imprimir ficha" a `window.print()`. O corpo
  segue a linguagem de datasheet (ticket 76): Resumo e Especificações em `<dl>`
  com hairline por par, explicadores como linhas de `<details>` nativo,
  condições de ensaio numa tabela por Variante dentro de um contêiner focável
  com rolagem horizontal contida, Registros com o status em etiqueta e
  Proveniência com a nota de linhas em mono. As **Ofertas** (links comerciais de
  afiliado) vivem só aqui, em
  `apps/site/ofertas.json` (insumo curado do site, nunca na base servida), são
  validadas no build do site (glue `src/conteudo/ofertas.ts`) e renderizadas por
  componentes reutilizáveis (`OfertaCartao`/`OfertaFaixa`, que recebem `Oferta[]`
  ou um `aparelhoId`) na Análise e dentro dos cartões das vitrines — separadas
  dos dados técnicos. Na ficha (ticket 154), abaixo das abas (ticket 155), a
  seção `id="ofertas"` é **Aparelhos em destaque** (`FichaDestaques`), com os
  mesmos cartões, seleção e
  ordem da home para a capacidade exata do Aparelho (`capacidadeUnicaDaFicha`),
  sem destacar o próprio Aparelho e fora da impressão; a Oferta própria aparece
  só no cartão quando o Aparelho é um destaque, e a faixa `OfertaFaixa` deixou
  de ser usada lá. Na Análise, o cartão comercial usa `OfertaCta`
  na variante 2 (ticket 151) no topo e no fim, e o componente de MDX `OfertaMeio`
  resolve o mesmo cartão no meio do corpo a partir do `aparelhoId`; os cartões
  genéricos continuam vindo de `CtaCartao`. A faixa aceita um
  `nivelTitulo` para acompanhar a hierarquia da página que a recebe. `pnpm verificar-links` confere os links sob demanda e imprime
  URL/loja/motivo dos quebrados, sem falhar. Ver ADR-0010 e ADR-0014.
- **Seleção de vitrines** — `apps/site/selecao.json`, site-only como os demais
  insumos curados, escolhe 1 Aparelho por capacidade no hero, até 4 por
  capacidade na home e no Assistente (mesma lista) e até 4 no catálogo. O módulo
  puro `src/lib/selecao.ts` valida o schema contra a base, as Análises e as
  Ofertas: id mal formado/inexistente, Aparelho sem Análise com imagem ou sem
  Oferta, id repetido, lista acima do limite e capacidade não comercial/fora de
  `filtros.json` **falham o build**; capacidade monitorada sem card, capacidade
  de destaque fora da base e Análise sem Oferta geram avisos. Seleção
  preenchida é soberana; sem lista, a regra automática (recência) monta a
  vitrine. O glue `src/conteudo/selecao.ts` lê o insumo (`SELECAO_JSON` é a
  seam de teste) e a home consome a seleção em `lib/home.ts`. O script
  `scripts/selecao.ts` (`pnpm selecao`) abre o menu por teclas (links
  quebrados, hero, destaques, catálogo, Ofertas, Nova Análise, Excluir Análise e
  Atualizar base de aparelhos), com o limite de cada tela no enunciado — 1 no hero, até 4 nos destaques e no
  catálogo, barrado na hora com aviso que nomeia a tela, a posição e o limite — e aceita subcomandos não interativos (`listar`, `verificar-links`, `definir-hero`,
  `definir-destaques`, `definir-catalogo`, `editar-oferta`, `nova-analise`),
  sempre validando antes de gravar; não publica nem commita.
- **Nova Análise (dossiê → MDX + assets + Oferta)** — o ticket 152 fecha o fluxo
  de conteúdo num passo só, dentro do mesmo `pnpm selecao` (opção 6 no menu
  principal, antes de Sair). O insumo é a pasta de trabalho `local/` na raiz do
  repositório (gitignored, exceto o versionado `local/.gitkeep`) ou um caminho
  explícito. O wizard garante a pasta, pergunta em etapas separadas os links
  do produto para a pesquisa e o link de afiliado (que costuma ser diferente
  do link da loja; sem tentativa de reconhecê-lo entre os links — é informado
  na pergunta própria, ticket 163), grava `local/briefing.md` com links, data
  e orientação para o agente (que inclui analisar cada link a fundo,
  vasculhando a página atrás das especificações), pausa com Enter para o
  agente gerar
  `local/dossie.json` e `local/corpo.md` (sem LLM/API/rede), depois valida o
  contrato: `dossie.json` com `imagens` de `{ arquivo, secao, alt, legenda?,
  prompt }` (abertura com `secao: "Abertura"`, sem `foco`; `prompt` com mínimo
  de 80 caracteres e resolução ou proporção ideal, ticket 161), `corpo.md` com
  `{{imagem:arquivo.webp}}` sozinho na linha sob o H2 declarado em `secao`,
  exatamente um `{{oferta}}` entre a primeira e a última seção e sem frases de
  instrução do template (recusadas com a linha), título sem terminação repetida
  de Análise publicada. Avisos de qualidade estrutural (H2/parágrafo repetido,
  menos de 5 seções, falta de Veredito ou `Fontes:`) não bloqueiam a gravação,
  mas aparecem no resumo. A checklist de imagens roda uma por vez (`p` pula só
  figura do corpo; abertura é obrigatória) e remove placeholder, figura, import
  e cópia da figura pulada, inclusive com `imagens/x.webp`. A gravação só
  acontece após resumo e confirmação explícita, produz MDX +
  imagens sob `src/assets/analises/<slug>/` e Oferta em `ofertas.json`, valida
  o contrato local, e pergunta se apaga os arquivos de `local/` (padrão não,
  `.gitkeep` fica; ramo `finalizarNovaAnalise`). A parte pura fica em
  `src/lib/criacao-analise.ts`; o I/O em
  `scripts/criacao-analise.ts` e o wizard em `scripts/selecao.ts`. O script não
  chama LLM/API, não faz rede, não roda o build e não commita. Documentos:
  `docs/templates/{dossie.json.template,corpo.md.template}` e o README.
- **Excluir Análise (menu)** — o outro lado do fluxo, no mesmo `pnpm selecao`
  (opção 7). Remove o MDX, as Ofertas do Aparelho em `ofertas.json` e as
  posições de `selecao.json` — no hero a capacidade fica monitorada e sem card,
  nos destaques/catálogo o id sai da lista. No **passo final**, pergunta S/N se
  apaga a pasta de imagens derivada do `imagem` do frontmatter (só quando
  nenhuma outra Análise importa imagens dela; pasta compartilhada fica no disco
  sem pergunta). A pasta só sai com `s`/`sim`; `n`, Enter ou Esc mantêm, e uma
  resposta inválida repete a pergunta. As regras puras são
  `selecaoSemAparelho` (`src/lib/selecao.ts`), `pastaDeImagensDaAnalise`
  (`src/lib/criacao-analise.ts`) e `interpretarRespostaDePastaDeImagens`
  (`scripts/selecao.ts`); o I/O é `excluirArquivosDaAnalise` e
  `excluirPastaDeImagensDaAnalise` em `scripts/criacao-analise.ts`, com a raiz
  de site injetada e o caminho conferido contra `src/assets/analises/`. A
  confirmação exige o slug digitado, porque é a única ferramenta que apaga
  conteúdo versionado; o script não commita.
- **Atualizar base de aparelhos (.csv)** — ticket 158, opção 8 no `pnpm selecao`,
  sem subcomando. O wizard pergunta o CSV (fora de `data/raw/` qualquer `.csv`;
  dentro dela só `inmetro-export-YYYY-MM-DD.csv`, outro nome é recusado sem
  apagar nem renomear) e a data de obtenção (sugerida do nome em `YYYY-MM-DD`
  ou `DD-MM-YYYY`, senão hoje), confirma o destino e chama `runBuild` do
  `@especialista-do-ar/pipeline` com `source` e `obtidoEm` — quem grava o
  snapshot canônico em `data/raw/` é o pipeline. Depois mostra o resumo do
  Relatório de revisão e exige `s` de quem revisou; imprime o lembrete de
  Exceções manuais/Vínculos confirmados (opcionais, com o sha256 completo da
  versão) e os comandos `git add`/`git commit` sugeridos a partir do
  `git status --porcelain` (só leitura; falha cai na lista fixa), sem executá-los,
  e o lembrete de PR/merge (ADR-0004). Não faz rede, não edita a camada curada e
  não executa git add/commit/push. Regras puras em
  `src/lib/atualizacao-base.ts`; wizard e costura `executarAtualizacaoBase` em
  `scripts/selecao.ts`, com build, git status, hoje e raiz injetáveis.
- **Análises (conteúdo editorial)** — também em `apps/site`, uma coleção de
  conteúdo MDX (`src/content/analises/`, com `ANALISES_BASE` para o teste apontar
  uma fixture). Cada Análise é ligada a um Aparelho por `aparelhoId` e renderiza
  em `/analises/<slug>/`, com H1/data/corpo próprios, JSON-LD de `Article` e link
  para a ficha. O módulo puro `src/lib/analises.ts` valida o contrato (obrigatórios,
  formato do id e da data, slug único, uma por Aparelho) e constrói os índices; o
  glue `src/conteudo/analises.ts` lê a coleção. A seção é **condicional**: com zero
  Análises, `/analises/`, o item de menu, o sitemap e o `analises.json` não existem
  e o site segue com as páginas da base (hoje 2.431: 2.423 fichas + `/` + `/aparelhos/` + `/assistente/` + `/comparar/` + as três institucionais + o `404.html`). Com ≥ 1, o índice, o menu, o inventário
  `analises.json` (na raiz do site, com slug/url/aparelhoId/título/descrição/data),
  o JSON-LD aparecem automaticamente; a ficha ganha "Leia a análise",
  a Análise abre com o banner de transparência e ganha **3 cartões de CTA** sem
  Oferta (ficha técnica no topo, Assistente depois do corpo e "Continue a
  pesquisa" no fim, que levam à ficha, ao Assistente e à tabela); com Oferta, o
  topo e o fim viram cartões de Oferta da variante 2 e o corpo recebe o terceiro
  em `OfertaMeio`, no ponto marcado no MDX — três cartões de Oferta ao todo
  (topo, meio e fim), mantendo Assistente e "Continue a pesquisa". Com o
  Aparelho Ausente, os cartões de Oferta somem e os genéricos levam à tabela e ao
  índice de Análises — e a home mostra o
  **Aparelho em destaque** (`HomeDestaques`, montado no build — o cliente não
  baixa `analises.json` nem `ofertas.json`): só com Análise e Oferta, com a
  Análise como leitura e a Oferta como ação. A ilha da tabela recebe no build o
  mapa `aparelhoId → { titulo, url }`; as linhas analisadas ganham destaque
  (fundo e barra do Ticket 127, sem selo) e a tabela respeita a
  ordenação escolhida — sem promover analisados ao topo. Os analisados viram a
  vitrine **"Aparelhos em destaque"** **fora** da `<table>`: até quatro **Cartões
  de Aparelho** no formato `retangular` denso, sem foto (tickets 130 e revisão
  dos cartões), montados no build a partir da seleção site-only (`catalogo`) e já
  presentes no HTML antes de o `consulta.json` carregar. O cartão tem cabeçalho
  com marca e modelo e a mesma placa 2×2 dos demais formatos (Capacidade, IDRS,
  Classe na etiqueta colorida e Tipo, com "Split" quando o dado começa com
  "Split"), em escala densa — ações de 34 px, CTA de 32 px, fonts de
  0,625/0,75 rem e etiqueta de 0,625 rem —, em grade 4/2/1 com teto de 20 rem. Sem seleção, a ilha usa `montarVitrine` como rede de
  segurança no cliente — compatíveis, similares e recência, limitada a quatro
  cartões. A legenda num slot de altura reservada explica quando os cartões
  estão fora do recorte (nomeando a marca filtrada) ou que é uma seleção
  editorial; o bloco não entra na contagem, na ordenação nem no "Mostrar mais".
  O catálogo não baixa imagem de abertura: o cartão começa no cabeçalho. O
  `/assistente/`
  recebe no build o mapa capacidade → analisados e só consulta o valor
  recomendado, sem busca no cliente (ticket 42).
  Um `aparelhoId` ausente da base servida **não** falha o build: a página degrada
  com aviso, sem bloco de dados e sem CTA. Nada disso entra em `data/build/`, na
  API ou na consulta. Ver ADR-0015.

- **shell global** — `apps/site/src/layouts/Base.astro` (ticket 67) é a moldura de todas as rotas: `<html lang="pt-BR">`, skip link como primeiro focável, cabeçalho sticky de 64/72 px **sempre escuro** (`--profundo`, `#082F49`) em todas as rotas (Fase 16) — sem estado transparente, sem `data-capa` e sem script de rolagem — com a marca à esquerda (logotipo SVG inline e "Especialista do Ar" em Manrope 700 com "do Ar" em `--brisa`), e o H1 da home na grotesca, a mesma voz do resto da página, navegação com ícone de 18 px + rótulo (`aria-current="page"` com barra inferior azul-céu de 2 px, lavado azul-céu a 14% e ícone azul-céu; hover preenchido de azul-céu `--brisa` com tinta `--brisa-tinta`; ativo em hover `#164E63`; abaixo de 900 px, o menu sanduíche do ticket 112, com painel escuro em `--profundo`, `aria-expanded`, `Esc` e devolução de foco). O `main` de `/aparelhos/` usa a largura de shell como as demais rotas (ticket 160). O rodapé é **cor sólida** `--azul-frio-escuro` (`#082F49`), sem imagem de fundo (ticket 147), com proveniência reformulada (ticket 156: símbolo da marca com `id` únicos, "Especialista do Ar" em Manrope 700 com "do Ar" em `--brisa`, frase PBE/INMETRO/Portaria 269/2021, linha de fontes com cadeado de traço e link `gov.br/inmetro`, e o bloco "Informações da base de dados" com a linha `Versão: <hash> · Atualizada em <dd/mm/aaaa> · <n> registros` derivada do `manifest.json`), institucionais e o bloco único de Transparência (ticket 100), além de `theme-color`/Open Graph/Twitter completos (ticket 86). O favicon (`favicon.svg` e `favicon.ico`) é publicado em `public/` e linkado no `<head>` global de todas as rotas, incluindo o 404.: `og:type` (`website`, e `article` na Análise), `og:title`, `og:description` obrigatória, `og:site_name`, `og:locale`, `twitter:card`/`twitter:title`/`twitter:description`. A prop `largura` (`shell`, `leitura`, `capa`) define a coluna do `main`: shell de 90 rem no catálogo, na ficha, na comparação, no Assistente e na Análise (ticket 150, com o artigo em teto de 74 rem e duas colunas — leitura de 68 ch e lateral `sticky` de 15 rem, oculta abaixo de 900 px); 68 ch nas institucionais; e capa na home (ticket 113), que zera teto e padding do `main` para o campo do hero atravessar a viewport, com o conteúdo voltando à shell por dentro. Título, description, canonical e JSON-LD continuam vindo de cada página. `og:image` só é emitido pela Análise que tem imagem real de abertura (URL absoluta gerada com `getImage`, 1200 px, com `og:image:alt` e `twitter:image`); nenhuma rota inventa imagem. O `BreadcrumbList` vem do helper puro `src/lib/seo.ts` (`jsonLdDaTrilha`), alimentado pela mesma lista do primitivo `Trilha` na ficha e na Análise, em URL absoluta e com a URL canônica fechando a lista. A direção visual (instrumento de climatização, quatro vozes — grotesca (interface, H1 e títulos), serifa (leitura), mono (medida) e Manrope 700 (assinatura da marca, subset próprio ~3 KB, dentro do orçamento de 130 KB) —, paleta Brisa Azul (ticket 147): `#082F49` no cabeçalho, rodapé e campo do hero, `#0F3D5C` como ação, `#38BDF8` como acento com `#082F49` sobre ele, logotipo `#7DD3FC` → `#38BDF8` e seleção azul-gelo `#E0F2FE`/`#F0F9FF`/`#BAE6FD` com borda `#0284C7`, com chão claro e frio no conteúdo, sem tema escuro fora do cabeçalho, rodapé, dock e campo da capa, e sem biblioteca de animação) fica registrada em **ADR-0025** e atualizada em `DESIGN.md`, que é o contrato de tokens, componentes e medidas reais. Os tokens vivem em `src/styles/tokens.css` e as fontes em `src/styles/fontes.css` (Manrope em `src/styles/fonts/manrope-latin-700.woff2`).

- **cartão de Aparelho compartilhado** — `src/lib/cartao-aparelho.ts` (ticket 119) é o contrato puro do cartão que apresenta um Aparelho nas vitrines: `aparelhoId`, marca, modelo, capacidade exata, Classes, IDRS e, opcionalmente, a Análise (URL e título; `imagemAlt` e `imagemFoco` ficam no tipo só por compatibilidade com o contrato antigo e não são lidos, ticket 149) e as Ofertas exibidas, mais o `formato` (`compacto` | `retangular` | `slot`). Os três formatos compartilham a superfície mineral sobre o papel, o raio `--raio-lg`, a moldura de identidade (imagem padrão decorativa 4:3 de 84 px ao lado em `compacto`, cabeçalho acima em `retangular`/`slot`) e a mesma placa 2×2 (`Capacidade:`, `IDRS:`, `Classe:` na etiqueta colorida e `Tipo:`), com ações de 40 px (cta de 36 px) no padrão e 34/32 px no `retangular` denso, voltando a 44 px no celular. A imagem do cartão é a padrão decorativa compartilhada (`imagemPadraoDoCartao`, em `src/conteudo/imagens.ts`; tickets 148 e 149) — `alt=""`, `aria-hidden="true"`, sem `object-position` nem a foto de abertura da Análise; a abertura do artigo e o `og:image` continuam usando `imagemDaAnalise`. Uma folha de estilo só (o bloco `.cartao-aparelho*` de `global.css`) e duas implementações finas com o mesmo HTML: `components/cartao-aparelho/CartaoAparelho.astro` (build, com a imagem padrão resolvida por `astro:assets`) e `CartaoAparelhoIsla.tsx` (ilhas, com a imagem já otimizada em `src`/`srcSet`/`sizes`/dimensões e `children` para o conteúdo do formato `slot`). A home, o hero e o Assistente usam `compacto`; o catálogo usa `retangular`; a Comparação usa `slot`. A home usa a versão Astro e continua sem hidratação; o primitivo React é consumido dentro das ilhas existentes do catálogo, da Comparação e do Assistente, sem ilha nova. Os espelhos React `LogoMarcaIsla`, `LogoLojaIsla` e `EtiquetaClasseIsla` leem `lib/marcas.ts`, `lib/lojas.ts`, os mesmos SVGs oficiais e `lib/primitivos.ts`. Os testes são `test/cartao-aparelho-build.test.ts` (fixture `test/cartao-aparelho-fixture/`, os três formatos e a paridade Astro/React) e `test/cartao-aparelho-ilha.test.tsx`.

- **primitivos de interface** — `apps/site/src/components/primitivos/` (ticket 68) é o vocabulário compartilhado das páginas, todo em Astro estático e sem hidratação: `Botao`, `Campo`, `Selecao`, `ChipFiltro`, `ChipResumo`, `EtiquetaClasse`, `Leitura`, `ReguaSecao`, `Trilha`, `Aviso`, `EstadoVazio`, `Icone`, `LogoLoja`, `OfertaCartao` e `CabecalhoDeSecao` (ticket 102 — ícone de linha num tile hairline ao lado do `h2`, lead opcional e slot de ações, usado pelas seções da home). O CSS vive numa camada só (`src/styles/primitivos.css`, importada por `global.css` depois de `base.css`), com os tokens de `tokens.css` e os mesmos 44 px, raio de 2 px e foco ciano do resto do site. O contrato puro fica em `src/lib/primitivos.ts` (a etiqueta de Classe a partir das Classes das Variantes — faixa com a pior — e os ids de ajuda/erro do campo) e `src/lib/icones.ts` (36 ícones de linha em `d` de `<path>`, traço de 1,5 px, `currentColor`, `aria-hidden`; nome desconhecido falha o build — os ícones próprios do Assistente, `quarto`, `sala`, `escritorio`, `cozinha`, `comercio`, `integrado`, `sem-sol`, `manha`, `tarde`, `eletronicos` e `janela`, entraram no ticket 135). Nenhum primitivo cria ilha, `client:` ou `<script>`; o seam de renderização `apps/site/test/primitivos-build.test.ts` constrói o fixture `apps/site/test/primitivos-fixture/` com o Astro real e confere o HTML — labels, `aria-describedby`, `aria-invalid`, `aria-pressed`, `aria-current` e estados de erro, seleção e desabilitado.

- **assistente** — em `apps/site/src/lib/assistente.ts`, o motor puro do Assistente de dimensionamento (ticket 41): recebe as respostas dos três grupos do Assistente (`/assistente/`) e devolve a Recomendação do Assistente — capacidade comercial recomendada, fatores usados, nível de confiança, explicação curta e orientações. Coeficientes fixos e auditáveis: base por m² conforme incidência solar (600/650/750/800 BTU/h), +600 BTU/h por pessoa adicional (limite superior da faixa), +600 BTU/h por eletrônico, +100 BTU/h por lâmpada, +200 BTU/h por janela a partir da 3ª, arredondamento comercial para cima (9.000 a 60.000 BTU/h), teto de 60.000 com alternativa dividida (2 × metade da capacidade quando for comercial e ≥ 9.000). A ilha React `Assistente.tsx` apenas coleta respostas e renderiza; não calcula. Todo o estado vive na URL, então recarregar e compartilhar preservam o resultado. Desde o ticket 140 a página é única: os três grupos numerados (`01 Ambiente e sol` = ambiente + sol; `02 Tamanho e pessoas` = área + pessoas; `03 Equipamentos` = eletrônicos, lâmpadas e janelas) ficam sempre visíveis, sem barra de progresso, sem `Continuar`/`Voltar` e sem estado de etapa; o resultado aparece ao vivo (`role="status"`, `aria-live="polite"`) no painel lateral sticky no desktop (≥ 72 rem, duas colunas iguais) ou abaixo das perguntas em telas menores, com estado de espera até as respostas obrigatórias estarem completas (contadores ausentes contam como zero). `etapaInicial` saiu do motor por ficar sem uso; `respostasDe`, `calcularAssistente`, `lerEstadoAssistente` e `escreverEstadoAssistente` e o contrato de URL não mudam. No build, o mapa capacidade → analisados (ticket 42) é montado a partir das Análises publicadas e das `capacidadesBtu` do `consulta.json`, e só o valor recomendado é consultado — sem busca no cliente. Abaixo das duas colunas, em largura total do shell, ficam `O que assumimos` e `Como escolher e instalar` lado a lado, a nota de tipo, o aviso em largura total, a vitrine de Aparelhos e `Recomeçar`; a grade 1/2/4 e a largura dos cartões são idênticas às da home. A foto dos cartões do resultado é a imagem padrão decorativa otimizada no build (`getImage`, larguras 168/252/336 px, `sizes="84px"`), `alt=""` e `aria-hidden="true"`. ADR-0020 registra a decisão (heurística de mercado, sem LLM/Worker, Valor calculado nunca oficial, acima de 60.000 BTU/h indica mais de uma unidade e avaliação técnica).

- **calculadora de custo** — em `apps/site`, o motor puro `src/lib/custo.ts` (ADR-0022) e o insumo curado `src/lib/tarifas.ts` + `tarifas.json`. O motor não tem DOM nem Astro: recebe os consumos anuais das Variantes (`kWh/ano`, do INMETRO), a tarifa (R$/kWh), as horas por dia e os dias por mês e devolve consumo por hora, consumo mensal, custo mensal e custo anual, sempre com as **entradas** usadas. Fórmula sobre o ciclo de medição do INMETRO (**2.080 h/ano**): por hora = anual ÷ 2.080; mensal = por hora × horas × dias; custo mensal = consumo mensal × tarifa; custo anual = custo mensal × 12. Aparelho com mais de uma Variante devolve **faixa** (mínimo–máximo); entrada fora do contrato ou consumo ausente devolve `null` e a interface explica em vez de calcular. A formatação pt-BR (`Intl`: R$ com duas casas, kWh com duas casas) também vive aqui. As **Tarifas de referência** são um insumo **somente do site** — as 27 UFs, cada uma com `tarifa`, `referencia` (`AAAA-MM`) e `fonte` —, validadas no build pelo glue `src/conteudo/tarifas.ts` (UF faltando, repetida, tarifa não positiva/finita ou `referencia`/`fonte` em branco **falham o build**); nunca entram em `data/build/`, na API ou na consulta. O contrato de URL (`uf`, `tarifa`, `horas`, `dias`) vive no mesmo módulo: os padrões (São Paulo, 8 h/dia, 30 dias) não aparecem na URL (ADR-0019), `uf=` vazia é "Tarifa informada", a tarifa digitada tem precedência e valores inválidos caem no padrão em silêncio. É estado de interface, separado de `FiltrosConsulta`.

- **comparação** — em `apps/site`, a sessão de Comparação (tickets 49–52, 56): a página `/comparar/` (item "Comparar" no menu, entre Aparelhos e Assistente) e a ilha `Comparar.tsx`. Três campos de busca posicionais (`Modelo 1`, `Modelo 2`, `Modelo 3`) são comboboxes acessíveis sobre o mesmo `consulta.json` e motor MiniSearch da tabela (~8 sugestões com marca, modelo, capacidade e tipo); a escolha vira um cartão com "Trocar"/"Remover" e os campos aproximam ao remover o do meio. A seleção vive em `?ids=id1,id2,id3` — mesmo contrato da tabela, máximo de 3, ordem preservada, ids repetidos/desconhecidos descartados com aviso — separada de `FiltrosConsulta`, então nunca se mistura com filtros, busca ou ordenação. A página abre vazia (estado que explica a ferramenta), mostra um convite com 1 modelo e, com 1 a 3 modelos, cartões lado a lado — sem tabela/matriz desde a revisão de 2026-12-16: o Cartão de Aparelho no formato `slot` traz a placa 2×2 (Capacidade, IDRS, Classe, Tipo) e, entre a placa e as ações, o bloco `.comparar-cartao-dados` com Função, Tensão e Consumo anual, como faixa quando há mais de uma Variante; sem destaque de "melhor valor". Com 2 ou 3 modelos, um painel no topo repete os quatro campos da calculadora da ficha — UF, tarifa, horas e dias — e cada cartão ganha Consumo mensal, Custo mensal e Custo anual; uma frase abaixo dos cartões dá o menor e o maior custo anual e a diferença, sem apontar modelo nem eleger vencedor. Quando as capacidades diferem, um aviso explica que custo menor não implica maior eficiência e remete ao IDRS; o rodapé separa os Dados declarados do INMETRO das estimativas. Os quatro campos e a escrita na URL são compartilhados com a ficha pelo hook `useCusto.ts` e pelo componente `CamposCusto.tsx` (a aritmética continua só no módulo puro `src/lib/custo.ts`), e `src/lib/url.ts` (`mesclarChaves`, `caminhoComBusca`) junta as chaves da calculadora com `?ids=` para uma ilha não apagar o estado da outra — um link da ficha abre a comparação no mesmo cenário. O contrato puro vive em `apps/site/src/lib/comparacao.ts` (`lerIds`, `escreverIds`, `linhasDaComparacao`, `custosDaComparacao`, `linhasDeCustoComparacao`, `fraseDiferencaCustoAnual`, `capacidadesDiferem`, `MAXIMO_COMPARACAO`), sem DOM, e a página publica canonical sem `ids` (não indexada). Ver ADR-0021.
- **institucionais** — em `apps/site`, as três páginas estáticas do rodapé: `/contato/`, `/politica-de-privacidade/` e `/termos-de-uso/` (tickets 57 e 84). O módulo puro `src/lib/institucionais.ts` guarda o endereço único de contato (`EMAIL_CONTATO`), os três assuntos — chave estável (`duvida`, `correcao`, `parceria`), rótulo visível e assunto do e-mail —, os metadados (título, descrição, rótulo do rodapé) e o canonical de cada página; o rodapé de `Base.astro`, o sitemap e as opções do formulário saem da mesma lista. As páginas usam o layout de leitura (`largura="leitura"`) e descrevem só o que existe hoje: sem cadastro, login ou cookies próprios; o formulário de contato como único ponto que pede dados (nome, e-mail, assunto, mensagem), usado só para responder e entregue pelo Resend; Cloudflare Web Analytics sem cookies e hospedagem Cloudflare; Ofertas como links comerciais; calculadora e Assistente processados no navegador, com o digitado indo apenas para a URL; LGPD; e Valores oficiais × Valores calculados. Nenhuma delas promete preço, economia ou recomendação, e nada disso toca em `data/build/`.
- **página 404** — `apps/site/src/pages/404.astro` (ticket 85) sai como `404.html` na raiz do build, com a mesma moldura das outras rotas (`Base.astro`, `largura="leitura"`, skip link, cabeçalho e rodapé). O título é "Fora da escala", seguido de uma frase curta sem culpa e de quatro links — Aparelhos, Assistente, Comparar e Home — numa lista de uma coluna com alvos de 44 px; não há régua, gráfico ou humor forçado. A prop `noindex` do `Base.astro` publica `<meta name="robots" content="noindex">`, e o `@astrojs/sitemap` exclui a rota por padrão (`STATUS_CODE_PAGES`); o teste de build confere arquivo, moldura, links, `noindex`, ausência no sitemap e a contagem de páginas.

- **formulário de contato** — em `apps/site`, o único caminho com servidor (ticket 84, ADR-0024). O contrato puro `src/lib/contato.ts` normaliza e valida os quatro campos, lê a armadilha (honeypot) e monta o e-mail em texto puro com `reply_to` do visitante; a Pages Function `functions/api/contato.ts` só faz o transporte — recusa corpo inválido/grande, ignora robô com sucesso falso, exige validação e chama `POST https://api.resend.com/emails` com a chave do secret `RESEND_API_KEY`. Sem a chave a função responde `503` e não envia nada; falha do provedor vira `502`, e nenhuma mensagem de erro ecoa segredo. O destinatário é `EMAIL_CONTATO`, o remetente é o de teste do Resend (`onboarding@resend.dev`, exigência do plano gratuito sem domínio) e pode ser trocado por `CONTATO_REMETENTE` quando o domínio próprio for verificado — sem tocar no código. `public/_routes.json` limita a Function a `/api/*`: as páginas continuam estáticas e não gastam invocação. Nada disso aparece no HTML além de `/api/contato`; o destinatário e a chave ficam no servidor.
- **aparelho:buscar** — `apps/site/src/lib/buscar-aparelho.ts` (busca pura) + `apps/site/scripts/buscar-aparelho.ts` (CLI, `pnpm aparelho:buscar`): procura na base servida por marca ou modelo (trecho, sem caixa nem acento) ou por potência exata em BTU e imprime marca, modelo, potência e `id` — o valor do `aparelhoId` de uma Análise (ticket 16). Só leitura: não cria artefato nem toca no pipeline.

## Interfaces

- **Entrada:** um caminho para uma exportação CSV nova do INMETRO.
- **Saída:** `aparelhos.jsonl`, `aparelhos.json`, `consulta.json`, `schema.json`,
  `registros.jsonl`, `manifest.json`, `anomalias.jsonl`, `excecoes-manuais.jsonl`,
  `vinculos-confirmados.jsonl` e `marcas-catalogo.jsonl` (estes três últimos como
  cópias publicadas) e um Relatório de revisão (Markdown).

## Serviço (fase 2) — API estática

- **JSON estático** (sem servidor, sem quota): consulta por ID, listas e a Versão
  da tabela — servidos como arquivos puros ao lado do site. É a única superfície
  pública de dados.
- **Consulta:** filtros combináveis e busca textual rodam **no cliente** sobre
  `consulta.json` (ADR-0008); o módulo isomórfico de `packages/api` é a definição
  única da semântica.
- **Valor calculado:** não há endpoint. A fórmula (`consumoAnualKwh × tarifa`) e
  as entradas são **documentadas** em `docs/base-consumer-guide.md`; o Agente calcula a partir
  de Valores oficiais e sempre apresenta a fórmula, as entradas e o aviso de que
  **não** é um Valor oficial.
- **Acesso:** aberto e ilimitado — são arquivos estáticos no Cloudflare Pages.
- **Histórico:** o Worker dinâmico (`/api/v1`: busca, comparação e Valor
  calculado) existiu até o ticket 13 e foi **removido** (ADR-0011), revertendo a
  parte dinâmica do ADR-0003 e superando o ADR-0009. O portão da Fase 2
  (2026-10-17) aprovou 10/10, com 9 respostas só pelo estático — o que motivou a
  remoção. Ver `docs/aceitacao/portao-fase-2.md`.

Ver ADR-0003 e ADR-0011.

## Distribuição

- O **dataset embarcado** é canônico: os artefatos JSONL/JSON são a fonte de verdade
  e o site consome uma cópia em build-time — `aparelhos.json` para as páginas de
  detalhe e `consulta.json` para a ilha de consulta.
- **Publicação (fase 1):** o merge em `main` publica o **build do site**
  (`apps/site/dist`) no **Cloudflare Pages** — o `pnpm build:site` roda sobre
  `data/build` e copia a base servida para a raiz do site, então a API estática
  (sem servidor nem cota) continua servida ao lado das páginas. Quando há Análise
  publicada, o build também emite `/analises.json` na raiz do site (o inventário
  editorial, separado da base servida). Setup manual em `docs/agents/ci-cd-setup.md`;
  ver ADR-0004.
- **Unidade com servidor:** o `publish.yml` roda o `wrangler pages deploy` de
  dentro de `apps/site`, para a Pages achar `functions/` ao lado de `dist/`. A única
  Function é `POST /api/contato` (ADR-0024), que depende do secret de projeto
  `RESEND_API_KEY` (e, opcionalmente, da variable `CONTATO_REMETENTE`) configurados
  no dashboard — não há segredo novo no GitHub Actions. Sem o secret a página
  continua publicada e a Function responde `503`; nenhum outro caminho do site
  executa código no servidor.
- **Repositório público:** desde 2026-11-12, com licença dividida — **MIT** para o
  código (`LICENSE`) e **CC BY-NC 4.0** para o conteúdo editorial
  (`LICENSE-CONTENT`). Secret scanning e push protection ligados (§1.5 do runbook).
- **D1 (SQLite)** é só plano B, derivado do JSONL — nunca fonte de verdade.
- **R2** guarda blobs grandes se os assets estáticos passarem do bundle do site.
- **Caveats do free tier:** o plano gratuito do Cloudflare Pages tem limites de
  build/banda e termos de uso comercial a confirmar antes de monetizar.

## Stack

- **Runtime:** Node 24, **TypeScript**, ESM. Dev em **Windows (Git Bash)** e
  **Linux (bash)** — ordenação e line endings idênticos nos dois; LF forçado via
  `.gitattributes`.
- **Monorepo:** pnpm workspaces.
- **Contrato:** `@sinclair/typebox` → `schema.json`; validado com `ajv`.
- **CSV:** `csv-parse` (`bom: true`), nunca `split(",")`.
- **Testes:** Vitest, incluindo snapshots golden dos JSONL e do relatório.
- **Lint/format:** Biome.
- **Site:** Astro, **build estático**: páginas de detalhe pré-renderizadas para
  cada Aparelho + **quatro ilhas React** — `Consulta.tsx` (filtros combináveis e
  busca textual no cliente, estado na URL), `Assistente.tsx` (página única do
  Assistente, com três grupos numerados e resultado ao vivo, estado na URL, sem cálculo), `CalculadoraCusto.tsx` e
  `Comparar.tsx` (o mesmo cenário de custo na ficha e na comparação, campos
  compartilhados por `useCusto.ts`/`CamposCusto.tsx` e chaves na URL juntas por
  `src/lib/url.ts`). O
  MiniSearch roda dentro da ilha sobre `data/build/consulta.json`. A consulta é
  100% estática (ADR-0008). As Ofertas (links comerciais) são um insumo curado do
  site (`apps/site/ofertas.json`), validado no build e verificado sob demanda
  (ADR-0010 e ADR-0014); os componentes Astro `LogoLoja`/`OfertaCartao` e
  `OfertaFaixa` renderizam o CTA na ficha, na Análise e no cartão de Aparelho em
  destaque da home (via `OfertaCartao`),
  enquanto a ilha usa os espelhos React `components/cartao-aparelho/LogoLojaIsla.tsx`
  e `components/comparar/OfertaCartaoIsla.tsx` sobre o mesmo contrato puro de `lib/lojas.ts` e
  `lib/ofertas.ts` (ticket 106). `lib/lojas.ts` normaliza o nome da loja e
  devolve a chave e as medidas do SVG; os dois traçados oficiais vivem em
  `src/assets/lojas/{mercado-livre,amazon}.svg` e entram como badge colorido,
  com “Ver oferta” fora dele e o aviso no `title`/nome acessível. Na Análise, o
  cartão comercial da variante 2 vem de `OfertaCta` — no topo e no fim pelo
  template e no meio por `OfertaMeio` (tickets 47 e 151) —, e os cartões
  genéricos continuam vindo de `CtaCartao`.
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml` + `publish.yml`), matrix
  Linux + Windows. O Linux é a referência e o Windows é **não-bloqueante**,
  porque falhas específicas de plataforma não devem travar o merge (decisão do
  ticket #06). O CI roda lint, typecheck, build
  (validação Ajv + invariantes) e Vitest, e inclui um gate de reprodutibilidade
  que falha se `data/build`/`reports` divergirem de um `pnpm build` novo. O
  Relatório de revisão só é anexado ao PR quando ele **adiciona** uma nova Versão
  da tabela (`data/raw/*.csv`); PRs de código/site ficam silenciosos (ADR-0012). A
  publicação é via PR (merge = deploy do **site** — `apps/site/dist`, que embute a
  base servida — no Cloudflare Pages). O que
  precisa existir **fora do git** (secrets/variables, proteção de branch, projeto
  Pages) está em `docs/agents/ci-cd-setup.md`. Ver ADR-0002 e ADR-0004.

A verificação de links das Ofertas é **manual** (`pnpm verificar-links`), fora do
CI: imprime URL/loja/motivo dos quebrados e não falha por link quebrado (ADR-0014).

## Observabilidade (Fase 4)

- **Tráfego humano:** Cloudflare Web Analytics no projeto Pages (beacon sem cookies
  nem banner, injetado pela Cloudflare). Habilitado no dashboard; ver
  `docs/agents/ci-cd-setup.md` §2.7. Ver ADR-0013.
- **Links quebrados:** verificação **manual e sob demanda** por
  `pnpm verificar-links`; o relatório (URL/loja/motivo) sai no terminal (ADR-0014).
  Corrigir uma Oferta é um PR comum em `apps/site/ofertas.json`.
- **Acesso do Agente:** o fetch dos `.json` não é medido pelo beacon; exige
  **domínio próprio** + analytics de zona por caminho — adiado (ADR-0013).

## Validação da Fase 12 (ticket 89)

O fechamento da fase confirmou, em cinco larguras (390, 768, 1024, 1440 e 1920 px), as rotas `/`, `/aparelhos/`, uma ficha, `/comparar/?ids=…`, `/assistente/`, `/analises/`, o artigo, as três institucionais e o 404, com capturas arquivadas em `.scratch/especialista-do-ar/issues/screenshots/89/`. Checklist por página aprovado: hierarquia, densidade, estados, teclado, mobile, impressão da ficha, zero overflow de página, zero placeholder e zero promessa de preço/economia. A tabela de `/aparelhos/` permanece tabela em 390/768/1024 px, com rolagem horizontal contida no contêiner e nenhum cartão no lugar de linha. O prefetch seletivo (ticket 90) está ativo nos links de navegação e ausente da tabela e dos links de Oferta (`data-astro-prefetch="false"`); nenhuma requisição duplicada no console. As Cores de Classe são as únicas cores saturadas de dado; não há resquício da escala térmica removida no ticket 94.

## Fora de escopo (MVP)

- Admin (fase 4).
- Cobrança / API paga.
- Código de barras como chave de identidade (guardado no bruto, não usado por ora).
