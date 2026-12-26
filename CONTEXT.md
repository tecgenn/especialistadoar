# Especialista do Ar

Base estruturada de aparelhos de ar-condicionado construída a partir da exportação oficial de produtos do INMETRO. É consumida por agentes de IA e por um site, e existe para que ninguém precise interpretar a exportação bruta.

## Language

**Instrumento de climatização**:
A metáfora que norteia o redesign do site (Fase 12): um aparelho de ar-condicionado como referência de interface — denso, técnico, calmo e sem animação de enfeite. Quatro vozes (grotesca de interface, serifa de leitura, mono de medida e Manrope na assinatura da marca), paleta Brisa Azul desde o ticket 147 (azul profundo `#082F49` no cabeçalho e rodapé, azul-petróleo `#0F3D5C` como ação, azul-céu `#38BDF8` como acento e tinta `#082F49` sobre ele, com a família azul-gelo `#E0F2FE`/`#F0F9FF`/`#BAE6FD` e borda `#0284C7` na seleção e nos botões), chão claro e frio no conteúdo e as Classes A–F como as únicas cores saturadas de dado. Ver ADR-0025 e `DESIGN.md`.
_Avoid_: ferramenta genérica, dashboard de marketing, loja virtual

**Agente (consumidor)**:
Um leitor externo da base — uma ferramenta de IA, um programa ou uma pessoa — que consulta os Aparelhos e Registros. Não é parte do site: é quem consome a base, hoje os arquivos JSON estáticos publicados.
_Avoid_: Bot, robô (sugere que roda dentro do produto)

**Linha da tabela**:
Uma linha da exportação oficial do INMETRO (o CSV), preservada exatamente como foi publicada, junto com a Versão da tabela de onde veio.
_Avoid_: Registro, entrada, produto

**Linha excluída**:
Uma Linha da tabela cuja coluna Status do Modelo traz `Excluido`. Não entra na base publicada: ao montar a tabela, essas Linhas são descartadas para evitar duplicatas e versões antigas de um mesmo modelo. Não se confunde com **Situação**, que vem dos status do **Registro INMETRO** (Ativo, Cancelado ou Inativo), aparece na ficha quando o Aparelho está na base e não o remove da tabela; nem com **Ausente**, que descreve um Aparelho sumido entre Versões, sem causa presumida.
_Avoid_: Modelo cancelado, produto descontinuado (o campo não diz isso)

**Registro INMETRO**:
A inscrição oficial identificada pelo Número do Registro, com status próprio (Ativo, Cancelado ou Inativo), que abrange uma ou mais Linhas da tabela.
_Avoid_: Processo, inscrição

**Aparelho**:
Um kit de ar-condicionado identificado por marca, modelo da unidade interna e modelo da unidade externa — usando o campo Modelo quando as unidades não vêm separadas. Aponta para uma ou mais Linhas da tabela e Registros INMETRO. Cada marca é um Aparelho distinto, mesmo quando várias marcas compartilham o mesmo Registro. Tensão não faz parte da identidade: um Aparelho bivolt é um só, com mais de uma tensão.
_Avoid_: Produto, modelo (ambíguo: pode designar só a unidade interna)

**Datasheet**:
A página do Aparelho (`/aparelhos/[id]/`), apresentada como ficha técnica: trilha, H1 com marca e modelo, etiquetas de Classe e Situação/Registro, leituras (IDRS, consumo anual, capacidade), Resumo, Especificações, condições de ensaio por Variante, explicadores ("Entenda os números"), Proveniência, Aparelhos em destaque da mesma capacidade (seção `#ofertas`, não impressa) e a seção de consumo e custo. A estrutura usa a variante 3 aprovada no protótipo (abas com resumo fixo); a Oferta do Aparelho aparece só no cartão dele quando ele é um dos destaques. Nunca exibe preços nem promessas de economia; os dados técnicos são Valores oficiais do INMETRO e o custo é sempre um Valor calculado com fórmula e entradas expostas.
_Avoid_: ficha de produto comercial, catálogo de loja, página de venda

**Marca de catálogo**:
Agrupamento editorial de Marcas oficiais sob o nome que as pessoas procuram — por exemplo, MIDEA reúne MIDEA e SPRINGER MIDEA, e FUJITSU reúne FUJITSU/AIRSTAGE e AIRSTAGE. Vive na camada curada e só no dataset de consulta: a Marca oficial da base servida e da ficha não muda, e o `id` do Aparelho também não.
_Avoid_: Marca normalizada, marca corrigida (não é correção: é agrupamento)

**Variante**:
Uma combinação de tensão e Dados declarados de um Aparelho, com as Linhas da tabela que a produziram. Como a tensão não faz parte da identidade, um Aparelho bivolt tem mais de uma Variante. Capacidades divergentes sob a mesma tensão viram Variantes distintas — nada é descartado em silêncio.
_Avoid_: Versão (colide com Versão da tabela), configuração

**Aparelho sem dados declarados**:
Um Aparelho presente na tabela que não traz Dados declarados. É um estado, não um tipo distinto de Aparelho: a base servida só descarta o que não tem Dados declarados, mas o Aparelho continua existindo para o histórico.
_Avoid_: Produto incompleto, registro vazio

**Oferta**:
Um link comercial de afiliado para um Aparelho, exibido apenas no site e nunca misturado aos dados técnicos. Aparece com o rótulo **"Ver oferta"** — o site não exibe preços, então o link não promete nenhum — fora do badge com o logotipo oficial da loja (Mercado Livre e Amazon), que substitui o nome da loja em texto. O aviso **"link de afiliado"** fica no `title` do logo (o tooltip ao parar o ponteiro) e no nome acessível do link, nunca como texto visível do cartão (tickets 106 e 108). A divulgação tem **dois níveis**: junto do link, por esse aviso no tooltip e no nome acessível; e institucional, com a divulgação por extenso no bloco "Transparência com o Leitor" do rodapé de todas as páginas, nos Termos de Uso e no banner do topo de cada Análise. O CTA fica na ficha, na Análise, nos cartões de **Aparelho em destaque** da home e no cartão do modelo na Comparação — nunca na matriz de atributos. Ver ADR-0010 e ADR-0023.
_Avoid_: Link de compra, anúncio, "Ver preço e comprar" (promete um preço que o site não mostra)

**Análise**:
Texto editorial sobre um Aparelho, publicado no site numa seção própria e separado dos dados técnicos. Pode trazer números próprios, que não são Valores oficiais; a ficha do Aparelho continua sendo a fonte oficial. Uma Análise pode **comparar** o Aparelho principal com outros (`aparelhosComparados`): a comparação é editorial e aparece no texto; o cartão de **Aparelho em destaque** é do Aparelho principal e usa as Ofertas **do principal** (o comparado continua na leitura). Só o principal vira Aparelho analisado e ganha ficha ligada à Análise. No fluxo de publicação, uma Análise nasce **sempre com a Oferta** do Aparelho: o `pnpm selecao` → Nova Análise grava o MDX, as imagens e a Oferta no mesmo passo, e uma Análise sem Oferta é estado inválido — a seleção avisa e o Aparelho fica fora dos cartões de vitrine. No site, o índice `/analises/` usa cartões minerais em grade de duas colunas (uma no celular) com a imagem padrão decorativa; a página individual usa a variante B, com cabeçalho na largura toda, artigo em duas colunas no desktop (leitura de 68 ch e lateral `sticky` com "Neste artigo" e "Dados do aparelho", oculta no celular), aviso de transparência discreto e três cartões de Oferta na variante 2 (topo, meio pelo marcador `{{oferta}}` e fim). Os cartões das vitrines usam a imagem padrão decorativa; a foto de abertura fica no artigo e no `og:image`.
_Avoid_: Artigo, review, resenha

**Dossiê de Análise**:
A pasta de trabalho que reúne o que entra numa Análise antes de ela existir no site: `local/` na raiz do repositório (fora do git, exceto o versionado `local/.gitkeep`) ou um caminho explícito, com `briefing.md` (links, data e orientação ao agente, gravado pelo wizard), `dossie.json` (metadados e a lista de imagens), `corpo.md` (a prosa, com `{{imagem:arquivo.webp}}` sozinho na linha sob o H2 declarado e exatamente um `{{oferta}}` entre a primeira e a última seção) e as imagens WebP na mesma pasta. Cada item de `imagens` declara `{ arquivo, secao, alt, legenda?, prompt }` (abertura com `secao: "Abertura"`, sem `foco`); o `prompt` é o pedido completo de geração fiel ao aparelho (mínimo 80 caracteres, resolução ou proporção ideal, ângulo, composição, iluminação, fundo, estilo e restrições sem texto/logotipo inventado ou marca-d'água). É um insumo **não publicado** e descartável: não é copiado para o site e não entra em `data/build/`. O `pnpm selecao` → Nova Análise pausa com Enter para o agente gerar `dossie.json`+`corpo.md` (sem LLM/API/rede), valida o contrato e recusa frases de instrução do template, avisa sobre estrutura pobre do corpo (H2/parágrafo repetido, menos de 5 seções, falta de Veredito/`Fontes:`), roda a checklist de imagens uma por vez (`p` pula figura do corpo sem resíduo), bloqueia título com terminação repetida de Análise publicada, grava MDX em `src/content/analises/<slug>.mdx`, imagens em `src/assets/analises/<slug>/` e a Oferta em `ofertas.json`, e oferece limpar `local/` com `s` preservando `.gitkeep` — sem chamar LLM/API, sem rede e sem inventar texto, preço, dado nem imagem. Modelos completos em `docs/templates/`.
_Avoid_: rascunho, matéria (é o insumo, não o artigo publicado), dossiê de dados

**Aparelho analisado**:
Aparelho que tem uma Análise publicada. Na tabela de Aparelhos, a linha do analisado é marcada só pelo fundo lavado a 7% e pela barra ciano de 3 px à esquerda — sem selo, ícone ou coluna — e fica **na posição que a ordenação escolhida lhe der**: a tabela não promove os analisados para o topo. A marcação existe só para aparelhos com Análise publicada. É derivado da Análise, no build do site: a base servida e o dataset de consulta nunca carregam essa marca. Acima da tabela, fora dela e com cartões próprios, a vitrine **"Aparelhos em destaque"** é **editorial**: mostra até **4** cartões fixos da seleção (`catalogo`), no **Cartão de Aparelho** no formato `retangular` em escala densa, sem foto. O cartão é o do Aparelho, não o da Análise: traz o cabeçalho de marca e modelo, a placa 2×2 (capacidade, IDRS, Classe colorida e Tipo, exibido como "Split" quando o dado começa com "Split"), "Ver análise", "Ver ficha técnica" e a faixa da Oferta, sem repetir a imagem, o título nem o selo da Análise. Os cartões **não são recortados pelos filtros**: continuam visíveis quando o recorte não os inclui, e a legenda num slot de altura reservada explica a exceção — nomeando a marca filtrada quando houver — ou afirma que é uma seleção editorial e que a tabela abaixo reflete o filtro. Sem lista curada, a regra automática (Análise + Oferta, capacidades mais compradas, similares e recência, limitada a 4) monta a rede de segurança. O bloco não altera contagem, ordenação nem paginação. A tabela não exibe aviso de afiliado: o aviso de transparência fica no topo da Análise e em cada Oferta.
_Avoid_: Recomendado, indicado, patrocinado (prometem uma garantia de qualidade ou escondem a relação comercial); selo "Analisado" (nome antigo). "Destaque" é reservado para o **Aparelho em destaque** da home, que exige Análise e Oferta.

**Aparelho similar**:
Aparelho analisado que **não** passa no recorte ativo da tabela, mas é oferecido na vitrine "Aparelhos em destaque" como alternativa quando **não há seleção curada**: a regra automática preenche as vagas que os analisados compatíveis deixaram. A ordem é: capacidade — correspondência exata com o BTU do recorte, depois capacidade presente no conjunto filtrado, depois a menor distância relativa —; Marca de catálogo conhecida; atributos em comum com o recorte (Tipo, Função, Classe, Tensão); e recência da Análise. Num recorte vazio (nada passa nos filtros) não há alvo de capacidade e esse critério é pulado. Não é uma recomendação de compra nem um cartão de Análise.
_Avoid_: Recomendado, melhor opção, substituto

**Comparação**:
A seleção de até **3** Aparelhos lado a lado nos seus cartões, sem tabela/matriz: cada cartão traz Tipo, Capacidade, IDRS e Classe na placa e Função, Tensão e Consumo anual no bloco de dados, como faixa quando o Aparelho tem mais de uma Variante, mais o custo estimado do cenário. Vive em `/comparar/` e é endereçável por `?ids=id1,id2,id3`, com a ordem escolhida, no **mesmo contrato** da tabela; a chave é estado de interface, separada de `FiltrosConsulta`, e a página publica canonical sem ela. Nenhum valor é destacado como melhor: a leitura editorial fica nas Análises (ADR-0021).
_Avoid_: Ranking, ranking de aparelhos, cesta (sugerem ordem ou recomendação)

**Assistente**:
O configurador determinístico do site (`/assistente/`) que traduz três etapas sobre o ambiente — ambiente e sol, tamanho e pessoas, equipamentos/lâmpadas/janelas — numa capacidade comercial de ar-condicionado. Não usa IA em runtime, LLM nem Worker: a inteligência está na árvore de perguntas e nos coeficientes fixos e auditáveis. O estado inteiro vive na URL, então o resultado é compartilhável. A página é única: os três grupos numerados ficam sempre visíveis e cada resposta atualiza o resultado na hora, sem barra de progresso nem navegação por telas. Cada grupo mostra o status de preenchimento (`Faltam N respostas`, `Completo` ou `Opcional`) e os controles selecionados usam fundo azul-gelo `#E0F2FE`, texto `#082F49` e borda de 2 px `#0284C7`. No desktop (≥ 72 rem), duas colunas iguais — perguntas à esquerda e o painel `Sua capacidade recomendada` sticky à direita, com a leitura ou o estado de espera; abaixo, em largura total, suposições e orientações lado a lado, aviso, a vitrine de **Aparelhos em destaque** e `Recomeçar`. O resultado fecha com até **4 Aparelhos em destaque** da capacidade no **Cartão de Aparelho** no formato `compacto` — a mesma lista e o mesmo cartão da home, com imagem padrão decorativa 4:3 de 84 px (`alt=""`, `aria-hidden="true"`), placa 2×2 com Classe colorida, ações e faixa da Oferta, em grade 1/2/4 — e o CTA para a tabela filtrada; sem Análise + Oferta, só o CTA aparece. No celular, uma coluna e o painel de resultado abaixo das perguntas.
_Avoid_: Chat, robô, calculadora de carga térmica (não é cálculo de engenharia)

**Etapa**:
Um dos três grupos numerados da página única do Assistente (`01 Ambiente e sol`, `02 Tamanho e pessoas`, `03 Equipamentos`), sempre visível, cada um com seu `h2`, cabeçalho com status de preenchimento (`Faltam N respostas`/`Completo`/`Opcional`) e sem navegação por telas; o grupo 03 é opcional e o resultado aparece ao vivo no painel lateral (desktop) ou abaixo das perguntas (telas menores).
_Avoid_: Pergunta, tela, passo, wizard

**Painel de resultado**:
O painel `Sua capacidade recomendada` do Assistente: no desktop (≥ 72 rem) fica sticky à direita das perguntas e mostra a leitura ao vivo (`role="status"`, `aria-live="polite"`) ou o estado de espera (`—`, `Capacidade comercial estimada`, `Complete as respostas para ver a recomendação.`); em telas menores vem abaixo das perguntas, sem sticky.
_Avoid_: Trilho, barra de progresso, stepper

**Segmentado de pessoas**:
O controle da faixa de pessoas no grupo Tamanho e pessoas do Assistente: cinco segmentos `1 · 2 · 3–4 · 5–6 · 7+` em linha, altura de 44 px, `aria-pressed` e fonte mono, no lugar de cartões.
_Avoid_: Cartões de pessoas, select de pessoas, slider de pessoas

**Recomendação do Assistente**:
O resultado do Assistente: uma capacidade comercial (9.000 a 60.000 BTU/h), os fatores usados, o nível de confiança e orientações. É sempre um **Valor calculado** por uma heurística de mercado, nunca um Valor oficial do INMETRO nem promessa de economia; acima de 60.000 BTU/h indica mais de uma unidade e avaliação técnica.
_Avoid_: Resultado oficial, dimensionamento definitivo, recomendação de compra

**Simulador do hero**:
O bloco de decisão da primeira tela da home: área do ambiente e incidência de sol viram uma capacidade comercial de ar-condicionado pelo motor puro do Assistente, com a conta aberta e a contagem de aparelhos daquela capacidade (e quantos são Classe A) calculada no build a partir do `consulta.json`. É a única leitura de escala da home (a régua de capacidade foi removida no ticket 94) e leva ao Assistente completo ou à tabela filtrada por BTU/h. Sempre acompanhado do aviso de que é uma estimativa, nunca um Valor oficial.
_Avoid_: calculadora de carga térmica, formulário técnico, recomendação de compra

**Atmosfera**:
A camada decorativa da primeira tela da home (Fase 13): uma lavagem radial fria e um grão sutil sobre o campo escuro, com respiração lenta. Não carrega dado, não é tema e não aparece em outra rota — existe para dar identidade e profundidade à home sem competir com a leitura. É `aria-hidden` e para por completo em `prefers-reduced-motion`.
_Avoid_: tema escuro, gradiente de fundo, hero animada, cenário

**Vitrine editorial**:
Um dos lugares em que o site apresenta Aparelhos escolhidos pela seleção: o **hero** (1 Aparelho por capacidade monitorada), a vitrine da **home** e o resultado do **Assistente** (até 4 por capacidade, a mesma lista) e a vitrine do **catálogo** (até 4 Aparelhos globais, no formato retangular sem foto). Só entra Aparelho com **Análise publicada com imagem de abertura** e ao menos uma **Oferta**; o cartão exibe a imagem padrão decorativa (`alt=""`, `aria-hidden="true"`), não a imagem de abertura da Análise. Os slots da comparação **não** são vitrine editorial: são a seleção livre do visitante e aceitam qualquer Aparelho da base.
_Avoid_: carrossel (a troca do hero é crossfade, não carrossel), ranking, recomendação

**Seleção de vitrines**:
O insumo **site-only** `apps/site/selecao.json` que escolhe os Aparelhos de cada vitrine editorial, editado pelo script `pnpm selecao`. Tem `hero` (capacidade → id ou `null` para "monitorada sem card"), `destaques` (capacidade → até 4 ids, alimenta home e Assistente) e `catalogo` (até 4 ids). Uma lista preenchida é **soberana**; capacidade sem lista usa a regra automática (recência, até 4). Id sem Análise com imagem ou sem Oferta, id repetido, lista acima do limite e capacidade não comercial falham o build; a seleção nunca entra em `data/build/`, na API ou no `consulta.json`.
_Avoid_: configuração de campanha, destaque pago, recomendação automática

**Aparelho em destaque**:
O Aparelho que o site apresenta num cartão editorial de vitrine. Precisa de uma **Análise publicada com imagem de abertura** e de ao menos uma **Oferta**: só Análise não basta, só Oferta não basta. O cartão de vitrine é o **Cartão de Aparelho** compartilhado, sempre no formato `compacto` na home, no hero e no Assistente: superfície mineral sobre o papel, imagem padrão decorativa 4:3 de 84 px (`alt=""`, `aria-hidden="true"`, sem `object-position`) ao lado da marca e do modelo, placa 2×2 com capacidade, IDRS, Classe (na etiqueta colorida da tabela) e Tipo — exibido como "Split" quando o dado começa com "Split" —, dois botões lado a lado, "Ver análise" e "Ver ficha técnica", e a Oferta na faixa do pé com badge da loja à esquerda e "Ver oferta" à direita. O resumo e o **título da Análise não aparecem no cartão**; a leitura é o botão "Ver análise". A placa, o quadro 4:3 da imagem e a faixa têm medidas fixas: dois cartões lado a lado ficam com a mesma altura, mesmo com modelos de tamanhos diferentes. As posições são: **hero** (1 por capacidade monitorada), **home**, **Assistente** e **ficha técnica** (até 4 por capacidade, a mesma lista) e **catálogo** (até 4 globais, sem foto). A home mostra até **4 por capacidade**, na ordem da seleção ou, sem lista, os quatro mais recentes em Análise, e o link "Ver todos de N BTU/h" para a tabela; não é ranking. É a única vitrine de produto da home e o único lugar com Oferta nela (Fase 13).
_Avoid_: Análise em destaque, recomendado, melhor modelo, aparelho patrocinado

**Destaque do hero**:
O Cartão de Aparelho que ocupa o espaço livre do hero no desktop, um por capacidade monitorada da seleção (`hero` do `selecao.json`): hoje 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h. Só existe a partir de 1024 px e usa o formato `compacto` do Cartão de Aparelho — o mesmo da vitrine da home, com teto de 20 rem —; no desktop ele fecha na mesma linha da borda inferior do console e a frase de proveniência fica logo abaixo dele. O console emite `capacidade-hero` no primeiro render e a cada mudança, e o card troca por crossfade de 180 ms — instantâneo com movimento reduzido —, sem carrossel, setas, arraste ou autoplay. A capacidade inicial (12.000) fica visível sem JavaScript e as demais nascem `hidden`, com a imagem padrão decorativa inicial `eager` + `fetchpriority="low"` e as outras `lazy`; abaixo de 64 rem o `<picture>` cai no GIF transparente e o celular não baixa a imagem. Capacidade fora das chaves monitoradas ou com chave `null` não troca o card: ele permanece e recebe o esmaecido no material (imagem e faixa), mantendo a placa e os botões legíveis e operáveis.
_Avoid_: carrossel, estado vazio, segundo CTA do hero, card fora das capacidades monitoradas

**Cartão de Aparelho**:
A leitura editorial compartilhada que apresenta um Aparelho nas vitrines e no slot da Comparação: a superfície mineral com a identidade (marca no logotipo ou em texto, modelo), a imagem padrão decorativa (só no formato `compacto` e quando há Análise e imagem; `alt=""`, `aria-hidden="true"`, sem `object-position` nem a foto de abertura da Análise), a **placa 2×2 de dados** oficiais (Capacidade, IDRS, Classe na etiqueta colorida da tabela e Tipo — exibido como "Split" quando o dado começa com "Split"), as ações "Ver análise" (quando há Análise) e "Ver ficha técnica" (sempre) e a faixa da Oferta (quando há Oferta), com badge da loja e botão "Ver oferta" como links próprios para o mesmo destino. Um só contrato e **uma só folha de estilo**, com duas implementações finas — Astro no build e React nas ilhas —, então a home não vira ilha por causa dele. Tem três formatos: **`compacto`** (home, hero e Assistente, imagem padrão decorativa 4:3 de 84 px ao lado da marca e do modelo, placa 2×2, ações e faixa da Oferta no pé, teto de 20 rem), **`retangular`** (catálogo, o mesmo cartão em escala densa, sem foto e sem quadro reservado, sempre em uma coluna — a divisão horizontal a partir de 768 px saiu no ticket 123 e a faixa de três dados saiu no #130) e **`slot`** (Comparação, sem foto, com o cabeçalho de marca e modelo, a placa, as ações e o custo, "Trocar" e "Remover" da própria página). Análise e Oferta são **opcionais no contrato**: as vitrines curadas sempre passam as duas, mas o slot da Comparação aceita qualquer Aparelho da base e degrada o que não existe. A Análise no contrato traz URL e título; `imagemAlt` e `imagemFoco` são campos legados aceitos só por compatibilidade e não são lidos. O cartão do catálogo é o do **Aparelho**, não um cartão de Análise: não repete a imagem, o título nem o selo da Análise.
_Avoid_: card de produto, cartão de Análise (é o cartão do Aparelho), componente duplicado

**Área óptica do logo**:
A regra que iguala o peso visual dos logotipos oficiais das Marcas no Cartão de Aparelho (ticket 128): `largura = √(A·r)` e `altura = √(A/r)`, com `r` = proporção do `viewBox` e `A` a área-alvo em px² (1120 no cartão com foto e 760 nos formatos sem foto), arredondadas. O wordmark largo fica mais baixo e o estreito mais alto, com a mesma área; nenhuma altura fixa e nenhuma marca escolhe tamanho à mão. A função pura é `tamanhoOpticoDoLogo`, junto do mapa de marcas.
_Avoid_: caixa de logo, altura óptica fixa, tamanho manual do logo

**Guia**:
Texto editorial sobre uma escolha que envolve vários Aparelhos — uma potência, um perfil de uso —, apontando para as Análises e fichas de cada um.
_Ainda não implementado: nenhum Guia existe no site; o formato entra numa fase futura._
_Avoid_: Artigo, ranking, lista

**Filtros padrão (ticket 38, revisto no 44)**:
O recorte aplicado implicitamente quando `/aparelhos/` é aberto sem querystring — só a Tensão `220` V. É o `FILTROS_PADRAO` de `apps/site/src/lib/estado.ts`: aplicado na leitura (`lerEstado`) mas nunca escrito na URL, a menos que o estado diferente do padrão já contenha esse valor. Um link com qualquer chave de filtro é respeitado e não recebe o padrão por cima; desligar o padrão grava a chave vazia (`tensao=`). "Limpar filtros" volta ao padrão preservando a ordenação.
_Avoid_: Filtros iniciais, recorte fixo (o padrão é implícito e compartilhável, não um parâmetro da URL)

**Faixa de capacidade**:
Intervalo de BTU/h usado como filtro na tabela — até 9.000, 9.001–12.000, 12.001–18.000, 18.001–24.000, 24.001–30.000 e acima de 30.000 —, com limites fixos e comerciais, mas **derivado dos dados**: uma faixa sem nenhum Aparelho na base não é renderizada. Vive nas chaves `btuMin`/`btuMax` do contrato de consulta (teto ausente = sem teto) e casa qualquer Variante no intervalo, limites incluídos. Não é uma capacidade exata e não substitui `btu`: quando `?btu=` está presente, as chaves da faixa são ignoradas. **Desde o ticket 126 nenhum controle da interface produz faixa**: os chips são capacidades exatas curadas e o `<select>` guarda todas as capacidades da base; o contrato de URL continua vivo só para os links antigos, que filtram como antes sem acender chip.
_Avoid_: Capacidade aproximada, categoria de BTU

**IDRS**:
Índice de Desempenho de Refrigeração Sazonal: a razão entre o calor removido e a energia elétrica consumida (Wh/Wh) que o INMETRO declara para uma Variante. É sempre o Valor oficial e nunca é recalculado a partir da Classe. A exportação às vezes perde a vírgula decimal; a regra de formato a recoloca após o primeiro dígito (`55` → `5,5`) — é formato, não Exceção manual.
_Avoid_: Eficiência, COP, nota (são conceitos diferentes)

**Classe**:
Faixa de classificação de eficiência (A a F) que o INMETRO declara para uma Linha da tabela, lida da coluna oficial "Faixa de Classificação". É sempre o valor oficial: nunca é recalculada a partir do IDRS, porque classe e IDRS não andam juntos entre tipos de aparelho.
_Avoid_: Nota, faixa, selo

**Situação**:
Estado de um Aparelho: **Ativo** quando ao menos um dos seus Registros INMETRO está Ativo; caso contrário, não está ativo. É derivada dos status dos Registros, não um dado novo; desde o ticket 31 não é publicada como campo — quem precisa dela deriva dos `registros` do Aparelho.
_Avoid_: Status (é o nome da coluna do Registro, não do Aparelho)

**Anomalia**:
Sinal de que uma Linha da tabela traz um valor suspeito ou fora do padrão — por exemplo, um campo que deveria ser numérico e vem com texto, ou um número válido mas implausível para a coluna (capacidade nominal abaixo de 6.000 BTU/h, consumo fora de 10–120 kWh por 1.000 BTU/h, IDRS acima de 10 Wh/Wh). O valor original é preservado e a Anomalia fica visível junto ao Aparelho, para quem consulta decidir como tratá-la.
_Avoid_: Erro, defeito (não temos como saber se o dado está de fato errado)

**Exceção manual**:
Correção de conteúdo feita à mão sobre um dado de uma Linha da tabela, sempre com motivo e fonte registrados. É a única forma de alterar conteúdo; diferenças apenas de formato são padronizadas por regra, não por exceção.
_Avoid_: Ajuste, correção

**Ausente**:
Estado de um Aparelho que constava em uma versão anterior da tabela e não aparece em nenhuma Linha da versão atual. Não cobre o caso de um Aparelho que continua na tabela mas perdeu os Dados declarados — esse segue sendo um Aparelho sem dados declarados, e o histórico registra que ele já teve dados. A causa da ausência não é presumida: a tabela não diz se o modelo foi descontinuado, cancelado ou omitido por engano. Não se confunde com **Linha excluída**, que nunca entra na base em nenhuma Versão.
_Avoid_: Removido, cancelado, descontinuado

**Versão da tabela**:
Uma exportação da lista oficial de produtos do INMETRO (o CSV), identificada pelo seu próprio conteúdo e pela data em que foi obtida. O carimbo de data escrito no cabeçalho é apenas um rótulo, não a identidade. Cada exportação nova é uma Versão da tabela.
_Avoid_: Edição, atualização

**Vínculo sugerido**:
Indicação de que um Aparelho novo pode ser, na verdade, um Aparelho Ausente com o texto do modelo corrigido — mesma marca, mesmo Registro INMETRO e os mesmos Dados declarados e tensão. Nunca é aplicado automaticamente: precisa de confirmação de uma pessoa.
_Avoid_: Fusão, correspondência automática

**Vínculo confirmado**:
Um Vínculo sugerido que uma pessoa aprovou. Passa a valer como identidade do Aparelho, guardando o par sugerido e quem confirmou.
_Avoid_: Fusão aplicada, merge

**Valor oficial**:
Dado que veio da tabela do INMETRO, depois apenas das regras de padronização de formato. É o que se pode citar como dado do INMETRO.
_Avoid_: Valor original (o original é o que o Registro INMETRO guarda, sem padronização)

**Valor calculado**:
Dado derivado por conta determinística a partir de Valores oficiais e de entradas informadas por quem consulta, como o custo anual estimado com uma tarifa dada na consulta. Sempre acompanha a fórmula e as entradas usadas, para nunca ser confundido com um Valor oficial.
_Avoid_: Estimativa, recomendação

**Custo estimado**:
O resultado da calculadora de energia: um **Valor calculado** a partir do consumo anual declarado pelo INMETRO e das entradas de quem consulta — tarifa em R$/kWh, horas por dia e dias por mês. Segue o ciclo de medição do INMETRO (**2.080 h/ano**): consumo por hora = consumo anual ÷ 2.080; consumo mensal = consumo por hora × horas × dias; custo mensal = consumo mensal × tarifa; custo anual = custo mensal × 12. Um Aparelho com Variantes de consumo divergente devolve **faixa** (mínimo–máximo). Nunca é um Valor oficial, promessa de economia nem critério de "melhor aparelho": anda sempre com a conta aberta, as entradas e o aviso de estimativa. Ver ADR-0022.
_Avoid_: Conta de luz, economia estimada (prometem um resultado que o site não garante)

**Tarifa de referência**:
O valor em R$/kWh curado por UF em `apps/site/tarifas.json`, com mês de referência e fonte — insumo do site, não dado do INMETRO, que nunca entra em `data/build/`, na API ou na consulta. Serve de ponto de partida da calculadora e pode ser trocada pela tarifa da própria conta, que tem precedência e não se associa a nenhum estado ("Tarifa informada"). Ver ADR-0022.
_Avoid_: Tarifa oficial, preço da energia (não é tarifa homologada nem preço)

**Dados declarados**:
Valores de capacidade e consumo informados para quatro condições (carga total e
parcial, a 35 °C e a 29 °C), a partir dos quais o IDRS é calculado. É a camada mais
detalhada de cada Linha da tabela. A **Classe** é guardada junto deles, por
Linha/Variante, embora não seja capacidade nem consumo (ADR-0018).
_Avoid_: Dados de ensaio, dados medidos (a própria tabela os chama de declarados)
**Relatório de revisão**:
Resumo gerado a cada nova Versão da tabela, antes de qualquer publicação: Aparelhos novos, alterados e Ausentes, Anomalias novas e Vínculos sugeridos. A nova versão só vai ao ar depois que uma pessoa o revisa e aprova.
_Avoid_: Log de importação, diff

**Relatório de links quebrados**:
O resultado da verificação **manual** das Ofertas (`pnpm verificar-links`), impresso no terminal, com URL, loja e motivo de cada link que deixou de responder. É onde se vê qual link quebrou; não há job agendado, e-mail, PR nem issue.
_Avoid_: Alerta de link, monitor de links

**Mensagem de contato**:
O que o formulário de `/contato/` envia — nome, e-mail, assunto e mensagem — para o endereço único do site, sem cadastro. Sai da página por uma Pages Function e chega à caixa de entrada pelo provedor de e-mail; não é publicada, não entra na base e não vira Análise. Os assuntos são as três opções do site (dúvida, correção de dado do INMETRO e parceria). Ver ADR-0024.
_Avoid_: Ticket, solicitação, "e-mail de contato" (o endereço é o destino, não a mensagem)
