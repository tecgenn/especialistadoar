# ADR-0027 — Seleção de vitrines, Cartão de Aparelho e cartão do hero

## Status

Aceito (adendo de 2026-12-06 da Fase 13, fechado no ticket 123).

## Contexto

Até o fechamento da Fase 13, quais Aparelhos apareciam em cada vitrine era
decidido por regras automáticas: recência, capacidades mais compradas, similares
e recorte da tabela. Não havia um lugar único para o produto escolher os cartões,
conferir links quebrados e corrigir a URL de uma Oferta. O resultado era
imprevisível entre builds e impossível de revisar antes de publicar.

A linguagem dos cartões também tinha divergido. A home usava o cartão editorial
com foto, placa, ações e Oferta; o catálogo mostrava um carrossel de cartões de
Análise com imagem; o Assistente listava Análises sem foto; e a comparação falava
outra língua visual. O hero tinha espaço livre abaixo da prova de confiança e o
simulador já sabia a capacidade, mas nenhum produto concreto aparecia na primeira
tela. Por fim, criar uma Análise não garantia a Oferta correspondente, então um
cartão de vitrine podia apontar para uma leitura sem link comercial.

## Decisão

### 1. Vitrines editoriais com uma regra só

O site passa a ter quatro **vitrines editoriais** e uma exceção:

- **hero** — 1 Aparelho por capacidade monitorada, só no desktop;
- **home** e **resultado do Assistente** — até 3 por capacidade, a mesma lista;
- **catálogo** — até 3 Aparelhos globais, sem foto;
- **slots da comparação** — não são vitrine: são a seleção livre do visitante e
  aceitam qualquer Aparelho da base, degradando o que não existe.

Em toda vitrine curada, o **Aparelho em destaque** exige **Análise publicada com
imagem de abertura e ao menos uma Oferta**. Nem só Análise, nem só Oferta bastam.
O cartão é sempre o do **Aparelho**, não o da Análise: não repete imagem, título
nem selo da leitura, e "Ver análise" é uma ação entre outras.

### 2. `selecao.json`: insumo site-only, seleção soberana

`apps/site/selecao.json` escolhe os ids de cada posição e é editado por
`pnpm selecao`. Ele é insumo do site, como `ofertas.json` e `filtros.json`, e
nunca entra em `data/build/`, na API ou no `consulta.json`.

- Uma lista preenchida é **soberana**: uma Análise nova espera ser incluída.
- Capacidade sem lista usa a regra automática como **rede de segurança**.
- Limites: 1 no hero, 3 na home/Assistente, 3 no catálogo.
- O build falha com id inválido, Aparelho sem Análise com imagem ou sem Oferta,
  id repetido, lista acima do limite ou capacidade fora do contrato.
- O hero é **data-driven**: as chaves monitoradas são as de `selecao.hero`;
  chave `null` significa "monitorada sem card" e não é erro.

O script é o lugar único para listar elegíveis, ver links quebrados, editar URL e
loja de Oferta, criar uma **Nova Análise** e excluir uma Análise. Ele valida antes
de gravar, mostra o diff, não publica e não commita.

### 3. Um Cartão de Aparelho, três formatos

O contrato vive em `src/lib/cartao-aparelho.ts`, com uma folha de estilo e duas
implementações finas — Astro no build e React nas ilhas. Nenhuma cor, medida ou
rótulo é escrito duas vezes. Os blocos são sempre os mesmos: **identidade**
(marca e modelo), **foto** (só no formato `compacto`), **placa 2×2** de dados
oficiais (Capacidade, IDRS, Classe na etiqueta colorida da tabela e Tipo),
**ações** e **faixa da Oferta**. A superfície é mineral sobre o papel, com raio
`--raio-lg`; a placa e os botões ficam em giz.

- **`compacto`** — home, hero e Assistente, com foto quadrada de 84 px ao lado
  da marca e do modelo, teto de 20 rem.
- **`retangular`** — catálogo, sem foto e sem quadro reservado, em escala densa
  (ações de 34 px, CTA de 32 px, fonts e etiqueta menores; no celular os alvos
  voltam a 44 px). É **uma coluna em todas as larguras**: a divisão horizontal a
  partir de 768 px foi removida no ticket 123 porque, na grade de três colunas do
  catálogo, o cartão cai para ~292 px, o modelo quebrava letra a letra e a faixa
  da Oferta vazava do cartão. A antiga faixa de três dados + Tipo no pé saiu no
  #130 em favor da placa única.
- **`slot`** — comparação, sem foto, com cabeçalho de marca e modelo, a mesma
  placa 2×2, custo, "Trocar" e "Remover" da página.

O antigo formato `retrato` foi removido no #130; o cartão do hero e do Assistente
passou a ser o mesmo `compacto` da home. A Oferta mantém `rel="sponsored
nofollow noopener"`, `target="_blank"` e o aviso "link de afiliado" no nome
acessível e no `title` do logo; nenhum preço aparece.

### 4. Cartão do hero: prateleira, não segundo CTA

No desktop (≥ 1024 px), o espaço livre da coluna de texto mostra o Cartão de
Aparelho da capacidade lida no formato `compacto`, com largura máxima de 20 rem. O card não muda a
largura do console, fecha na mesma linha da borda inferior dele e a prova de
confiança desce para abaixo do card.

- Todos os cards monitorados vão no HTML; o da capacidade inicial nasce visível,
  os demais `hidden` e com imagem `lazy`.
- O console emite `capacidade-hero`; um script inline troca o card por
  **crossfade de 180 ms, só de `opacity`**, com o quadro parado.
- Fora das chaves monitoradas ou com chave `null`, o card não troca e recebe o
  esmaecido **no material** — foto e faixa —, nunca no texto: placa e botões
  continuam com AA e operáveis.
- `prefers-reduced-motion` torna a troca instantânea. Não há carrossel, setas,
  arraste, autoplay ou flip; o crossfade não é um carrossel.
- No mobile o card não existe e a foto real nem é baixada.

### 5. Catálogo: cartão de Aparelho, não de Análise

A vitrine do catálogo passa a se chamar **"Aparelhos em destaque"** e mostra até
três cartões fixos da seleção, no formato `retangular`, sem foto. A legenda vive
num **slot de altura reservada**: mudar o filtro troca o texto, nunca a altura da
seção nem a posição da tabela. Os cartões não são recortados pelo filtro; quando
nenhum passa no recorte, a legenda os declara alternativas fora dele.

### 6. Invariante de conteúdo: Análise e Oferta nascem juntas

O fluxo de conteúdo passa a ser um só: uma pasta de **dossiê** (`dossie.json` +
`corpo.md`), as imagens WebP e um link de afiliado entram em **Nova Análise**; o
script grava o MDX, copia as imagens e acrescenta a Oferta em `ofertas.json` no
mesmo passo. **Não existe Análise sem Oferta no fluxo**, e nenhum cartão de
vitrine curada é publicado sem as duas. Excluir uma Análise remove também a
Oferta e as posições da seleção.

### 7. Marca e navegação

Na home, o clique em "Especialista do Ar" rola ao topo e devolve o foco ao H1;
nas outras rotas o link navega para `/`. Sem JavaScript o link continua navegando
para `/`, sem ganhar `#`.

### 8. Guarda de desempenho

A home continua sem ilha nova; o catálogo e a comparação não baixam foto de
produto; o Assistente usa a mesma lista e imagens lazy. O card do hero é a única
imagem nova acima da dobra, `eager` + `fetchpriority="low"`, e as demais são
`lazy`. Nenhuma biblioteca, fonte, token ou JSON novo entra no cliente. O quadro
do cartão tem altura fixa e o crossfade só anima `opacity`, sem CLS.

## Alternativas consideradas

- **Manter tudo automático** (recusada) — não dava controle editorial, não havia
  onde revisar links e o conjunto mudava sem intenção.
- **Um cartão por superfície** (recusada) — foi o que produziu a divergência
  entre home, catálogo, Assistente e comparação; duplicaria cores, medidas e
  rótulos e multiplicaria os testes.
- **Manter o carrossel de Análises no catálogo** (recusada) — repetia a imagem, o
  título e o selo da leitura, baixava fotos e usava o cartão errado para a
  tabela de Aparelhos.
- **Carrossel ou autoplay no hero** (recusada) — o card é uma prateleira
  editorial; a troca é reativa à capacidade, não uma navegação concorrente com o
  console.
- **Permitir Análise sem Oferta e completar depois** (recusada) — publicaria um
  cartão de vitrine quebrado e transformaria a exceção em regra.
- **Seleção editada à mão no JSON** (recusada) — erra id, esquece limite e não
  mostra links quebrados; o script usa o mesmo módulo puro do build.

## Consequências

- O produto ganha um lugar único de curadoria, com validação no build e no
  script; uma Análise nova só aparece quando for incluída, e a rede automática
  cobre capacidade nunca configurada.
- O mesmo Cartão de Aparelho aparece em cinco posições sem duplicação de
  markup; a home continua estática e sem hidratação.
- O catálogo perde as fotos de 160 px e o custo de baixar imagens; a comparação
  não baixa foto de produto. O Assistente ganha até 3 imagens lazy abaixo da
  dobra.
- O cartão `retangular` no formato denso cabe em qualquer coluna da grade e não
  vaza, com a mesa placa 2×2 e a Classe colorida dos demais formatos. A legenda reserva altura para a
  seção não saltar ao filtrar.
- O fluxo de conteúdo fica mais rígido: criar uma Análise exige dossiê, imagens
  WebP e link de afiliado. É o custo de garantir que todo cartão curado tenha
  Análise e Oferta.
- A home mantém o piso de PageSpeed mobile; o fechamento registra a medição
  local quando o PSI está fora de cota, sem chamar de "verificado" o que não foi
  medido na URL publicada.

## Relações

- ADR-0026 (home editorial, com a nota do adendo de 2026-12-06), ADR-0010
  (Ofertas site-only e verificação de links), ADR-0023 (divulgação de Oferta),
  ADR-0015 (Análises separadas da ficha), ADR-0020 (Assistente determinístico),
  ADR-0021 (comparação).
- `DESIGN.md` (contrato visual), `CONTEXT.md` ("Vitrine editorial", "Seleção de
  vitrines", "Cartão de Aparelho", "Dossiê de Análise"), `docs/agents/architecture.md`,
  `README.md` e `.scratch/especialista-do-ar/spec-fase13.md`.
