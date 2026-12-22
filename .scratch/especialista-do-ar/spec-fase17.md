# Fase 17 — Análises editoriais, cartões e fluxo de criação

**Status:** ready-for-agent (variantes escolhidas em 2026-12-22; protótipo descartável em `.scratch/prototipo-fase17/`; a Fase 17 permanece aberta — o ticket de fechamento fica para o futuro)
**Escopo:** a página `/analises/`, o cartão de Análise na variante D, a imagem padrão dos cartões em todas as páginas, a página da Análise na variante B (duas colunas com índice lateral e dados do aparelho), o aviso de transparência discreto, o cartão de Oferta na variante 2 (mineral com modelo em mono), as três Ofertas por Análise (início, meio e fim), o fluxo `pnpm selecao` → Nova Análise em `local/` (briefing, pausa, checklist de imagens, limpeza) e os guias/templates de escrita de Análise.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase17.md`, tickets numerados a partir de **#148** (a Fase 16 e a extensão Brisa Azul fecharam em #147).
**ADR:** nenhum novo. A divulgação de Oferta segue a ADR-0023 (rótulo `Ver oferta`, divulgação em tooltip/nome acessível e bloco institucional); a Análise segue a ADR-0015.
**Protótipo:** descartável em `.scratch/prototipo-fase17/` (fora do build). As escolhas aprovadas em 2026-12-22: página de análises **D** (mistura B + C refinada), análise individual **B** (duas colunas + índice), cartão de oferta **2** (mineral com modelo em mono), frase atual mantida no cartão do fim.
**Fechamento:** não há ticket de fechamento da Fase 17 nesta rodada; a fase permanece aberta e o fechamento será decidido depois. Os tickets desta spec entregam as partes, sem declarar a fase fechada.

---

## Problem Statement

Depois de rever o protótipo com o usuário, a experiência editorial das Análises e o processo de criá-las ainda têm problemas claros:

1. **A página `/analises/`** usa pranchas de uma coluna de leitura com foto grande da abertura, numeração `01/02` e legenda de prancha. Ela não aproveita a largura da página, não deixa comparar duas Análises lado a lado e ainda depende da foto real de abertura para o cartão, mesmo quando o visitante só quer ler o título, o modelo e o resumo.
2. **A imagem dos cartões** varia por Análise e aparece em contextos diferentes (home, hero, Assistente, índice e Cartão de Aparelho) com recortes e alt que repetem a foto da abertura. A imagem do produto dentro da Análise deve servir à leitura; o cartão precisa de uma imagem padrão única, decorativa e coerente em todo o site.
3. **A página da Análise** é uma coluna de leitura sem orientação de navegação interna, com um aviso de transparência que chama mais atenção do que devia e apenas dois cartões de Oferta (topo e fim). O leitor não vê os dados principais do aparelho enquanto lê e não tem um cartão de Oferta no meio do artigo.
4. **O cartão de Oferta** tem cabeçalho de CTA genérico, logo de marca e link de Oferta em uma única faixa; falta a composição de três linhas aprovada (modelo + marca; frase; selo da loja à esquerda com o botão `Ver oferta` à direita), com selo e botão levando ao mesmo destino.
5. **Criar uma Análise pelo script** exige uma pasta montada à mão com `dossie.json` pronto, não oferece um fluxo guiado em uma pasta fixa do repositório, não prepara o briefing para o agente gerar o dossiê e o corpo, não conduz uma checklist de imagens com prompt e não pergunta se os arquivos de trabalho podem ser apagados. O guia e os templates ainda ensinam a fórmula "vale a pena?" no título e no H2 de abertura, e as duas Análises publicadas repetem essa terminação; novas Análises precisam de variedade e personalidade.
6. **O guia de criação** (`docs/agents/como-escrever-uma-analise.md`) e os templates pedem uma sequência fixa de seções e não deixam claro o núcleo obrigatório (resposta direta no lead, dados oficiais do INMETRO, veredito, fontes) versus as 3–6 seções variáveis conforme o aparelho, nem o uso do marcador da Oferta no meio do corpo.

## Solution

### 1. Página `/analises/` — variante D (mistura B + C)

- A lista vira uma grade de **duas colunas** no desktop e **uma coluna** no celular, em largura maior que a coluna de leitura (conteúdo com teto de 74 rem).
- Cada cartão é um cartão mineral (`--mineral`, hairline de 1 px, raio `--raio-lg`) com a imagem padrão decorativa em um bloco 4:3 de 128 px à esquerda; à direita ficam a linha de marca + capacidade em mono, o modelo em mono e o título ao lado da imagem. Abaixo, o resumo ocupa a largura total (até 3 linhas no desktop; sem corte no celular).
- As ações ficam alinhadas ao pé, separadas por hairline, com dois botões do sistema dividindo a largura: `Ler análise →` no primário e `Ficha técnica` no secundário, com alvo de 44 px. A legenda `indice-prancha-legenda` e a numeração ordinal saem.
- O cartão usa a imagem padrão, com `alt=""` e `aria-hidden="true"` (decorativa), e não a foto de abertura da Análise.
- Estados: hover muda a borda para `--azul-frio`; foco de teclado usa `--foco`; o título sublinha no hover/foco do cartão.

### 2. Imagem padrão única dos cartões

- Um único arquivo `.webp` de imagem padrão (split branco genérico, frontal) entra nos assets do site. É o mesmo em todos os cartões de todas as páginas: `/analises/`, Aparelhos em destaque da home, cartão do hero, Assistente e Cartão de Aparelho com foto.
- A imagem do cartão é decorativa (`alt=""`, `aria-hidden="true"`), sem texto alternativo da Análise e sem ponto focal. As dimensões, recortes e posições dos cartões das outras páginas ficam preservados.
- A foto de abertura de cada Análise continua existindo e sendo usada **só dentro da Análise** (abertura do artigo e `og:image`). `imagem` e `imagemAlt` do frontmatter continuam válidos e obrigatórios no fluxo de criação.
- A regra de elegibilidade de destaque na home não muda: continua exigindo Análise publicada com imagem de abertura e Oferta.
- `foco` e `imagemFoco` saem do fluxo novo, dos templates e do MDX gerado; o contrato do build continua aceitando o campo nas Análises antigas. O campo não é mais usado para enquadrar o cartão.

### 3. Análise individual — variante B

- O artigo usa largura de shell com teto de 74 rem. O cabeçalho (trilha, H1, data e tempo de leitura) ocupa a largura toda.
- No desktop, o conteúdo vira **duas colunas**: a coluna principal de leitura (68 ch) e uma coluna lateral fixa (`position: sticky`) com:
  - **Neste artigo**: links para os H2 do corpo na ordem do documento;
  - **Dados do aparelho**: marca, modelo, capacidade, Classe e tensão, lidos da base publicada (`aparelhos.json` e `consulta.json`), com travessão quando o dado não existe.
- No celular e abaixo do ponto de corte de duas colunas, a lateral some e o artigo fica em coluna única de leitura, como hoje.
- O **aviso de transparência** continua com o mesmo texto e `role="note"`, mas fica discreto: fonte menor (`0.78rem`), cor `--mudo`, sem fundo, sem borda lateral e sem caixa; o termo "Aviso de transparência" mantém peso discreto.
- A ordem do conteúdo na coluna principal é: aviso de transparência → cartão de Oferta do topo → corpo do artigo (com o cartão de Oferta do meio no marcador) → CTA do Assistente → seção de dados oficiais do INMETRO → cartão de Oferta do fim com a frase atual → CTA "Continue a pesquisa".
- Em estado degradado (Aparelho fora da tabela atual), o artigo mantém o aviso e o CTA de tabela que já existem; a lateral mostra só "Neste artigo" e os cartões de Oferta não aparecem.

### 4. Cartão de Oferta — variante 2 (mineral com modelo em mono)

- O cartão tem a superfície `--mineral`, hairline de 1 px e raio de 14 px, organizado em três linhas:
  1. modelo do Aparelho em fonte mono com peso 600, seguido do nome da marca em fonte de interface;
  2. a frase da posição (topo e meio com "Onde encontrar este modelo — a compra acontece na loja."; fim com a frase atual "Confira a tensão e a instalação antes de comprar na loja.");
  3. barra de ação em `--giz` com o selo oficial da loja à esquerda e o botão primário `Ver oferta →` à direita.
- O selo da loja e o botão levam ao mesmo destino, com `rel="sponsored nofollow noopener"`, `target="_blank"` e `data-astro-prefetch="false"`, sem link aninhado. O selo tem nome acessível próprio com a loja e "link de afiliado"; o botão mantém o nome acessível com a loja e o marcador. O rótulo visível é o canônico **`Ver oferta`** (ADR-0023); nada de preço, desconto ou urgência.
- Cada Análise com Oferta passa a ter **três cartões de Oferta**: topo, meio e fim.
- O cartão do meio é colocado pelo marcador `{{oferta}}` numa linha do `corpo.md`. O script exige **um só** marcador, entre a primeira e a última seção (nem começo nem fim); se faltar, insere no ponto médio dos H2 com aviso; mais de um ou fora do meio é erro. No MDX, o marcador vira um componente que resolve as Ofertas do `aparelhoId` no build e renderiza o mesmo cartão; sem Oferta, o componente não renderiza nada.
- As duas Análises já publicadas recebem o cartão do meio uma única vez, na edição da implementação (sem reescrever o corpo).
- Os cartões genéricos (Assistente, ficha técnica, "Continue a pesquisa") continuam usando o cartão de CTA atual.

### 5. Fluxo `pnpm selecao` → Nova Análise em `local/`

- **Pasta fixa:** o fluxo padrão usa `local/` na raiz do repositório. `local/` fica fora do git; só `local/.gitkeep` é versionado. O caminho explícito continua opcional (`pnpm selecao nova-analise <pasta>`), com o mesmo fluxo.
- **Fluxo linear** (Opção A, aprovada):
  1. o script garante a pasta de trabalho e verifica se `dossie.json` + `corpo.md` já existem; se existirem, pula o briefing e segue para validação;
  2. pergunta os **links do produto** (um ou mais, separados por vírgula ou linha; inclui o link de afiliado do Mercado Livre ou da Amazon) e grava `local/briefing.md` com os links, a data e a orientação para o agente;
  3. mostra no terminal o que o agente deve fazer e **pausa com Enter** enquanto o usuário pede ao agente no chat que leia o briefing, identifique o Aparelho e o `id`, busque a ficha técnica, e gere `local/dossie.json` e `local/corpo.md` conforme os templates e o guia;
  4. valida os arquivos: contrato atual + novas regras de imagens, estrutura, título, marcador de Oferta e links;
  5. conduz a **checklist de imagens**: uma imagem por vez, com nome do arquivo, seção, descrição e o prompt para gerar a imagem; se o arquivo já está na pasta, segue; se falta, espera o arquivo + Enter; `p` pula e remove a figura (e o seu marcador/import) do pacote; a abertura é obrigatória e não pode ser pulada; arquivo fora da lista é ignorado;
  6. confere que cada marcador `{{imagem:...}}` está sob o H2 declarado em `secao`; imagem declarada e não usada gera aviso e não é copiada;
  7. mostra o resumo, confirma a gravação, grava MDX + imagens + Oferta (como hoje), valida e pergunta se quer **apagar os arquivos de `local/`** (padrão **não**; só quando a pasta é a `local/` do repositório; o `.gitkeep` fica).
- O script **não chama LLM/API** e não faz rede: a leitura dos links e a redação são do agente no chat; o script só valida, guia, copia e grava.
- **Link e loja:** o script reconhece links de afiliado do Mercado Livre e da Amazon entre os links informados; se não houver nenhum reconhecido, pergunta o link de afiliado e a loja como hoje. `--url`, `--loja` e `--sim` continuam aceitos para o caminho explícito com a pasta já pronta (sem terminal), sem quebrar o modo não interativo.
- **Novo `dossie.json`:** mantém `aparelhoId`, `slug`, `titulo`, `descricao`, `data`, `imagem`, `imagemAlt` e `imagens`; cada item de `imagens` passa a declarar `arquivo`, `secao` (H2 onde a figura deve aparecer; para a abertura, `"Abertura"`), `alt`, `legenda` (opcional) e `prompt` (texto para gerar a imagem). A lista é uma instrução de produção de imagens; o agente a monta, não o usuário. `foco` não faz parte do novo esquema.
- **Checklist e validação de imagens:** todos os arquivos são `.webp`; a abertura (`imagem`/`imagemAlt`) precisa existir e ser coerente com `imagens`; o placeholder precisa ficar sozinho na linha e sob o H2 declarado em `secao`; uma imagem declarada sem uso gera aviso; arquivos extras na pasta são ignorados.
- **Título:** o guia e os templates deixam de ensinar "vale a pena?" e passam a mostrar exemplos variados, com personalidade e ligados ao aparelho. O script **bloqueia** um título novo cuja terminação de 2 ou mais palavras (normalizadas, sem caixa/acentos/pontuação) coincida com a de outra Análise publicada, e nomeia a Análise conflitante; a regra vale só para a criação nova, não invalida as duas Análises já publicadas.
- **Estrutura editorial:** o guia define o núcleo fixo — resposta direta no lead, dados oficiais do INMETRO, veredito e fontes — mais **3 a 6 seções variáveis** conforme o aparelho, sem repetir a sequência de H2 de outra Análise. O template de `corpo.md` inclui `{{oferta}}` no meio e seções variáveis de exemplo.
- **Documentação:** o README ganha o fluxo completo (passo a passo, estrutura de `local/`, contrato do `dossie.json`, briefing, checklist, limpeza, `{{oferta}}` e título); o guia `docs/agents/como-escrever-uma-analise.md` e os dois templates são atualizados no mesmo conjunto. `DESIGN.md` registra as mudanças visuais no mesmo commit dos tickets de UI.

## User Stories

1. Como visitante em `/analises/`, quero ver os cartões em duas colunas no desktop, para comparar duas Análises lado a lado sem rolar uma prancha enorme.
2. Como visitante em `/analises/`, quero cartões compactos com imagem média à esquerda, marca/capacidade e modelo na mesma faixa e o título ao lado da imagem, para identificar o aparelho sem espaço vazio.
3. Como visitante em `/analises/`, quero o resumo na largura toda e os botões alinhados ao pé do cartão, para a grade ficar regular e o próximo passo ficar claro.
4. Como visitante em `/analises/`, quero `Ler análise` como ação primária e `Ficha técnica` como ação secundária nos padrões do site, com alvo de toque de 44 px, para usar mouse, toque ou teclado com a mesma clareza.
5. Como visitante em `/analises/`, quero que o cartão use a imagem padrão decorativa com `alt=""`, para a imagem não competir com o título e não ser anunciada como informação.
6. Como visitante no celular, quero a grade em uma coluna, com o modelo completo mesmo em 320 px e o resumo sem corte, para não perder informação.
7. Como visitante, quero a mesma imagem padrão nos cartões da home, do hero, do Assistente e do Cartão de Aparelho, para os cartões falarem a mesma língua visual em todo o site.
8. Como visitante das outras páginas, quero que os cartões mantenham tamanho, recorte e posição atuais, para a troca da imagem não desmontar a home, o hero, o Assistente ou o cartão de Aparelho.
9. Como visitante, quero que a foto de abertura continue dentro da Análise e como `og:image`, para o artigo e o compartilhamento preservarem a foto real do produto.
10. Como mantenedor, quero que a elegibilidade de destaque continue exigindo Análise com imagem de abertura e Oferta, para não mudar a regra editorial da home.
11. Como visitante de uma Análise no desktop, quero uma coluna lateral fixa com "Neste artigo" e os dados do aparelho, para saber onde estou e consultar marca, modelo, capacidade, Classe e tensão enquanto leio.
12. Como visitante da Análise no celular, quero que a lateral suma e o artigo fique em coluna única de leitura, para o texto usar a tela sem espremer.
13. Como visitante da Análise, quero o aviso de transparência menor, discreto e sem caixa, para ele informar sem competir com o artigo.
14. Como visitante da Análise, quero três cartões de Oferta (topo, meio e fim), para a possibilidade de compra aparecer ao longo da leitura sem interromper o texto.
15. Como visitante da Análise, quero o cartão de Oferta na superfície mineral, com modelo em mono e marca, a frase da posição e o selo da loja à esquerda com o botão `Ver oferta` à direita, para reconhecer o produto e a ação de forma objetiva.
16. Como visitante da Análise, quero que selo da loja e botão levem ao mesmo link de afiliado, com atributos de segurança e divulgação no nome acessível, para a ação ser única e transparente.
17. Como visitante da Análise, quero que o cartão do fim mantenha a frase atual "Confira a tensão e a instalação antes de comprar na loja.", para a orientação antes da compra não desaparecer.
18. Como visitante da Análise, quero que um marcador no corpo decida onde entra o cartão do meio, para o cartão aparecer em um ponto editorialmente escolhido, e não em um lugar fixo.
19. Como visitante de uma Análise sem Oferta ou fora da tabela, quero os estados degradados atuais preservados, para nenhuma página quebrar.
20. Como redator, quero criar uma nova Análise com um único `pnpm selecao`, numa pasta `local/` já preparada, para não montar pastas à mão.
21. Como redator, quero colar os links do produto e receber `local/briefing.md`, para pedir ao agente no chat que gere `dossie.json` e `corpo.md` sem eu precisar montar a estrutura.
22. Como redator, quero que o script pause com Enter enquanto o agente gera os arquivos, para eu conduzir o trabalho no meu ritmo, sem o script fingir chamar IA.
23. Como redator, quero uma checklist de imagens uma por vez com nome, seção, descrição e prompt para gerar a imagem, para eu procurar ou criar cada arquivo e apertar Enter ao colocar na pasta.
24. Como redator, quero poder pular uma imagem do corpo com `p`, removendo a figura e o marcador daquele ponto, e não poder pular a abertura, para o pacote não ficar com referência quebrada nem perder a abertura obrigatória.
25. Como redator, quero que o script valide que cada `{{imagem:...}}` está sob o H2 declarado em `secao`, avise sobre imagem declarada e não usada e ignore arquivos fora da lista, para o corpo e a pasta ficarem coerentes.
26. Como redator, quero que o título novo não repita a terminação de 2 ou mais palavras de outra Análise publicada, para os títulos terem variedade e personalidade, com mensagem apontando o conflito.
27. Como redator, quero que o guia e os templates tragam exemplos variados de título, sem a fórmula "vale a pena?", e um núcleo fixo (lead com resposta direta, dados oficiais do INMETRO, veredito, fontes) mais 3–6 seções variáveis, para cada Análise ter a cara do aparelho.
28. Como redator, quero o marcador `{{oferta}}` reconhecido e validado no `corpo.md`, e o script inserindo no ponto médio dos H2 com aviso quando ele faltar, para o cartão do meio nunca depender de acerto manual.
29. Como redator, quero que o script me pergunte ao final se pode apagar os arquivos de `local/`, com "não" como padrão, para eu decidir o que preservar; o `.gitkeep` versionado fica.
30. Como redator, quero continuar podendo passar uma pasta explícita em `pnpm selecao nova-analise <pasta>`, com o mesmo fluxo, para trabalhar fora de `local/` quando eu quiser.
31. Como mantenedor, quero que `local/` esteja no `.gitignore` exceto pelo `.gitkeep`, para nenhum dossiê de trabalho entrar no git por acidente.
32. Como mantenedor, quero o README com o fluxo completo de criação e o guia normativo atualizado, para um agente ou uma pessoa reproduzir a criação sem depender do histórico do chat.
33. Como mantenedor, quero que o script continue sem LLM/API/rede, para o fluxo ser determinístico e auditável.
34. Como mantenedor, quero os testes de contrato, de build, do script e de QA em navegador real cobrindo as novas regras e telas, para as mudanças não regredirem.
35. Como mantenedor, quero `DESIGN.md` atualizado no mesmo commit de cada mudança visual e a Fase 17 sem ticket de fechamento por enquanto, para o contrato visual ficar honesto e a fase continuar aberta.
36. Como visitante de teclado, quero foco visível nos botões e links dos cartões e da lateral, para navegar sem mouse.
37. Como visitante com leitor de tela, quero a imagem decorativa ignorada, o selo da loja com nome acessível próprio e os links internos da lateral com rótulo claro, para a informação não depender só de visual.
38. Como visitante, quero que a página `/analises/` e a Análise não tenham rolagem horizontal em 320, 390, 768, 1024, 1440 e 1920 px, para ler em qualquer tela.

## Implementation Decisions

- **Página de análises (D):** grade de 2 colunas (`minmax(0, 1fr)`) com 16 px de vão; 1 coluna abaixo de 760 px. O cartão D usa grade interna com imagem 4:3 de 128 px à esquerda em `grid-area` que ocupa a linha de identificação e o título; meta (`marca` + capacidade) em mono `0.6875rem` com `letter-spacing: 0.06em`, modelo em mono `0.76rem` peso 500, título `1.3rem` com `text-wrap: balance`, resumo `0.86rem` com até 3 linhas no desktop (`line-clamp`) e sem corte no celular. O cartão inteiro usa `--mineral`, borda 1 px `--linha`, raio `--raio-lg`; hover/foco na borda; ações em grade 1fr 1fr com hairline superior, botões `botao-primario` e `botao-secundario` do sistema com `min-height: 44px`. A página sai de `largura="leitura"` para a largura de shell com teto de 74 rem no conteúdo; o cabeçalho e o rodapé continuam os mesmos.
- **Dados do cartão D:** marca e capacidades vêm de `aparelhos.json`/`consulta.json` (como a prancha já fazia, com o `aparelhoId`); modelo vem do Aparelho; título e descrição vêm da Análise. O `ordinal` (`01`/`02`) e a legenda de prancha saem. Aparelho ausente: meta mostra "Fora da tabela atual" e o botão `Ficha técnica` não aparece, como hoje.
- **Imagem padrão:** asset `.webp` de 1184×880, split branco genérico frontal, derivado de `.scratch/prototipo-fase17/assets/ar-condicionado-padrao.webp`, copiado para os assets do site no ticket de implementação. Um helper/constante do site resolve o metadado para os cartões; `imagemDaAnalise` continua existindo para a abertura e o `og:image`. O `alt` dos cartões passa a ser vazio e o elemento decorativo; tipos de Cartão de Aparelho que carregam `imagemAlt`/`imagemFoco` param de usar esses campos para a foto (o contrato de build pode mantê-los por compatibilidade). HomeDestaques, HomeHeroCartao, Assistente, Cartão de Aparelho (Astro e ilha) e o índice de Análises passam a usar a imagem padrão; as dimensões/recortes externos atuais são preservados. A regra de elegibilidade (`destaques`/`analisados`) não muda. As imagens de abertura das duas Análises atuais continuam versionadas e usadas dentro da Análise e no `og:image`.
- **Análise (B):** página com largura de shell, artigo em grade de duas colunas (`minmax(0, 1fr) 15rem`, vão de 48 px, teto de 74 rem); cabeçalho na largura toda; coluna principal com 68 ch; lateral `position: sticky` com `top` abaixo do cabeçalho. "Neste artigo" usa os `headings` H2 já produzidos pela renderização do MDX (âncoras para os títulos reais); a lateral é um `nav`/`aside` com rótulo acessível. "Dados do aparelho" usa marca/modelo do Aparelho e capacidade/Classe/tensão do `consulta.json`, com travessão para dado ausente; some quando não há aparelho na base. Abaixo do ponto de corte (≤ 56.25 rem ou equivalente ao protótipo), a lateral fica oculta e o artigo volta à coluna única com teto de 68 ch. A seção de dados oficiais e os CTAs existentes permanecem na ordem atual; o aviso de transparência passa a `font-size: 0.78rem`, cor `--mudo`, sem fundo/borda/box e mantém `role="note"` e o texto.
- **Cartão de Oferta (2):** componente de Oferta da Análise (topo/meio/fim) com as três linhas aprovadas. A linha 1 usa o modelo do Aparelho da Análise e o nome da marca; a linha 2 usa a frase recebida; a linha 3 é uma barra `--giz` com o selo oficial da loja à esquerda (link `aria-label` próprio, `title` de afiliado, logo oficial SVG) e o botão primário `Ver oferta →` à direita (link com `aria-label` próprio), ambos para a mesma URL, com `ATRIBUTOS_OFERTA` (`rel="sponsored nofollow noopener"`, `target="_blank"`) e `data-astro-prefetch="false"`. O selo e o botão não são aninhados. O cartão do topo/meio usa "Onde encontrar este modelo — a compra acontece na loja."; o do fim usa a frase atual "Confira a tensão e a instalação antes de comprar na loja.". Quando há mais de uma Oferta para o mesmo Aparelho, cada uma mantém seu par selo+botão no cartão, na ordem do arquivo. Em impressão, o selo vira nome da loja em texto, como hoje (ticket 78). O cartão não usa preço, urgência ou cor de promoção; o rótulo visível é `Ver oferta` (constante `ROTULO_OFERTA_PADRAO`, ADR-0023). O `CtaCartao` genérico e seus usos (Assistente, ficha, continuar) não mudam.
- **Oferta do meio:** o script troca a linha `{{oferta}}` do `corpo.md` por uma chamada a um componente de MDX que resolve as Ofertas do `aparelhoId` no build (via `ofertasDoAparelho`/`indexarOfertas`) e renderiza o cartão de Oferta; o componente recebe o `aparelhoId` (e, se necessário, a marca) e devolve nada quando não há Oferta. O script valida exatamente um marcador no meio do corpo (com pelo menos uma seção antes e uma depois); se faltar, insere no ponto médio dos H2 e avisa; se houver mais de um ou fora do meio, erra antes de gravar. As duas Análises publicadas recebem o componente no meio do corpo, sem alterar o texto, uma vez.
- **Fluxo de criação:** mantém os módulos puros de criação (contrato, montagem do pacote, resumo) e a separação do script (I/O + wizard). A pasta padrão é `local/` na raiz, com `.gitignore` ignorando o conteúdo e versionando `.gitkeep`; o caminho explícito continua aceito. O briefing é um arquivo Markdown gerado pelo script com links, data e instruções; a pausa é um Enter explícito. O novo esquema de `dossie.json` adiciona `secao` e `prompt` por imagem e remove `foco` do fluxo novo; o contrato do build (`AnaliseFrontmatter`/`validarAnalises`) continua aceitando `imagemFoco` em Análises antigas. A validação de título compara tokens normalizados (minúsculas, sem acentos nem pontuação) e bloqueia quando o sufixo de 2+ palavras coincide com o de outra Análise publicada; não bloqueia as duas já publicadas. O script continua sem LLM/API/rede; a extração de links de afiliado reconhece hosts oficiais de Mercado Livre e Amazon e reusa `validarLink`/`lojaPorUrl`. Ao final, a pergunta de limpeza só aparece quando a pasta de trabalho é a `local/` do repositório e o padrão é não apagar; o `.gitkeep` nunca sai. `--url`, `--loja`, `--sim` continuam suportados no caminho explícito.
- **Checklist de imagens:** percorre as imagens declaradas em `dossie.json` na ordem da lista (abertura primeiro); mostra nome, `secao`, `alt`/descrição e `prompt`; difere arquivo presente/ausente; espera Enter após o arquivo; `p` só para figuras do corpo e remove a figura, o marcador e o item do pacote; a abertura é obrigatória. O script confere que cada marcador `{{imagem:...}}` do corpo está sob o H2 declarado em `secao` (comparação pelo texto do H2, sem markup), avisa imagem declarada e não usada e ignora arquivo na pasta que não esteja em `dossie.json`.
- **Guias e templates:** `docs/agents/como-escrever-uma-analise.md`, `docs/templates/dossie.json.template`, `docs/templates/corpo.md.template` e o README são atualizados junto do fluxo; o guia deixa de dizer "comece com vale a pena?" e passa a orientar títulos variados (exemplos sem a fórmula) e estrutura de núcleo fixo + 3–6 seções variáveis; o template de corpo mostra `{{oferta}}` e uma estrutura variável de exemplo; os templates não incluem `foco`; o README descreve o fluxo linear completo e `local/`.
- **Documentação visual:** `DESIGN.md` registra a grade e o cartão D, a imagem padrão e os cartões das outras páginas, a página B (grade, lateral, dados do aparelho, aviso discreto), o cartão de Oferta 2 (três linhas, mineral, modelo mono, ação) e a remoção da legenda/ordinal das pranchas, no mesmo commit dos tickets de UI. `project-state.md`/`architecture.md` são sincronizados quando os tickets forem entregues; nenhum ticket de fechamento é criado agora.

## Testing Decisions

- **O que um bom teste verifica:** comportamento externo — HTML/CSS publicado, contrato puro, saída do script com um diário simulado e o navegador real —, nunca a forma de escrever o CSS ou a estrutura interna dos componentes.
- **Seams existentes (preferidos):**
  - módulos puros de Análise (`validarAnalises`, `montarAnalises`, `focoDaImagem`, listas) e de criação de Análise (`construirPacote`, `validarLink`, helpers de pasta/escrita/exclusão);
  - script de seleção (`prepararNovaAnalise`, `executar`/menu com `DiarioWizard` simulado, sem tocar em pastas reais);
  - testes de build que leem `dist/` (HTML/CSS das rotas) para `/analises/`, Análise, home, Assistente e cartões;
  - testes de tokens/contraste e QA visual com `agent-browser` nas larguras 320/390/768/1024/1440/1920.
- **Testes a atualizar/adicionar:**
  - `analises`/build: duas colunas e cartão D no índice; ausência de `indice-prancha-legenda`/ordinal; imagem padrão com `alt=""` no índice, na home, no hero, no Assistente e no Cartão de Aparelho; dimensões/estrutura dos cartões das outras páginas preservadas; `og:image` e abertura ainda usando a imagem da Análise; imagem padrão não usa `imagemDaAnalise`; layout B com "Neste artigo" e "Dados do aparelho", aside oculto no celular; aviso de transparência discreto; 3 cartões de Oferta (topo, meio e componente no corpo) nos dois MDX publicados; Oferta 2 com modelo em mono, marca, frase, selo e botão `Ver oferta` para a mesma URL, atributos de afiliado e nomes acessíveis; frase do fim preservada; estado degradado sem Oferta/Aparelho.
  - criação/script: pasta padrão `local/` e `local/.gitkeep`; briefing com links e orientação; pausa; `dossie.json` com `secao`/`prompt`; validação de marcador sob o H2; imagem declarada e não usada; arquivo fora da lista ignorado; checklist com imagem presente/ausente, `p` removendo figura/import e abertura obrigatória; `{{oferta}}` único no meio, fallback pelo ponto médio com aviso, mais de um/fora do meio erro; bloqueio de título com terminação repetida (2+ palavras) apontando a Análise em conflito; ausência de `foco` no MDX novo e aceitação de `imagemFoco` em frontmatter antigo; pergunta de limpeza com padrão não; `--url/--loja/--sim` no caminho explícito.
  - QA em navegador real: sem overflow horizontal nas seis larguras; `/analises/` D em 2/1 colunas; Análise B com lateral sticky no desktop e oculta no celular; foco visível; hover dos cartões; checklist e prompt aparecendo no terminal; README/guia/templates coerentes; `DESIGN.md` atualizado.
- **Prior art:** os testes puros de `analises.test.ts` e `criacao-analise.test.ts`, os testes de wizard em `selecao-script.test.ts`, os testes de build que leem `dist/` (`analises-build.test.ts`, `cartao-aparelho-build.test.tsx`, `selecao.test.ts`) e o roteiro de QA das fases anteriores.

## Out of Scope

- Reescrever os títulos, H2 ou o texto das duas Análises já publicadas (elas só recebem o componente da Oferta do meio e o novo layout; os títulos atuais continuam com "vale a pena?" e a regra de bloqueio vale para Análises novas).
- Revisar a origem editorial dos títulos antigos além de corrigir guia/templates e bloquear a repetição em criações novas.
- Mudar a regra de elegibilidade de destaque da home, a curadoria (`selecao.json`), a base INMETRO, a consulta, a API ou o pipeline de dados.
- Novos recursos de Oferta (preço, desconto, cupom, urgência, novas lojas) ou mudança dos cartões de Aparelho fora da troca da imagem do cartão.
- Reescrever os demais cartões genéricos (`CtaCartao` de Assistente, ficha, "Continue a pesquisa").
- Implementar chamada de LLM/API no script ou gerar imagens automaticamente pelo script.
- Mexer no protótipo descartável `.scratch/prototipo-fase17/` depois da aprovação (ele fica como registro fora do build).
- O ticket de fechamento da Fase 17 (fica pendente para uma rodada futura, por decisão do usuário).

## Pendência — ticket de fechamento da Fase 17 (não criar agora)

O fechamento da Fase 17 exige um ticket próprio, **bloqueado por todos os tickets desta spec (#148–#153)**, a ser criado numa rodada futura com o próximo número disponível do tracker (previsivelmente #154, se a numeração não tiver outro ticket no meio). Ele não deve ser criado agora; a Fase 17 permanece aberta até que este ticket exista e seja entregue. Quando for criado, ele deve conter:

- **What to build:** declarar a Fase 17 fechada depois de validar que `/analises/` (variante D), a Análise individual (variante B com três cartões de Oferta e aviso discreto), a imagem padrão em todos os cartões, a Oferta 2, o fluxo `local/`/checklist e o guia/templates funcionam juntos no build publicado, sem rota nem arquivo de protótipo servido.
- **Critérios de aceite:** QA visual em navegador real nas seis larguras (320/390/768/1024/1440/1920 px) em `/analises/`, nas duas Análises publicadas, na home, no hero, no Assistente e nos cartões de Aparelho, sem overflow horizontal; conferir grade D 2/1, lateral da Análise B sticky no desktop e oculta no celular, os três cartões de Oferta (topo, meio e fim) com as frases corretas, imagem padrão decorativa em todos os cartões e abertura/`og:image` preservados nas Análises; rodar o fluxo `pnpm selecao` completo em `local/` (briefing, pausa, checklist, validação de título e de marcador, gravação e pergunta de limpeza); confirmar que `.scratch/prototipo-fase17/` fica fora do build e que `local/` não tem arquivos de trabalho versionados; rodar `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`; regenerar e commitar artefatos derivados se mudarem; rodar `/impeccable doctor` e confirmar que não sobrou achado pendente (ou registrar o que restar e por quê); rodar `/impeccable critique` em `/analises/` e em uma Análise publicada depois da implementação, corrigindo os achados de prioridade alta antes de fechar; sincronizar `DESIGN.md`, `CONTEXT.md`, `docs/agents/architecture.md`, `docs/agents/project-state.md`, `README.md` e o status desta spec para `done`, sem deixar contradições; referenciar `Ticket: NN` na última linha do commit.
- **Fora do fechamento:** reabrir decisões visuais ou editoriais, reescrever o texto/títulos das duas Análises antigas ou criar funcionalidades novas.

## Further Notes

- O protótipo aprovado está em `.scratch/prototipo-fase17/`; para ver: `cd .scratch/prototipo-fase17 && python3 -m http.server 4400` e abrir `http://127.0.0.1:4400/analises.html` (D), `analise.html` (B + Oferta 2) e `oferta.html` (card 2 marcado como escolhido). O README do protótipo registra as variantes e as decisões.
- A imagem padrão está em `.scratch/prototipo-fase17/assets/ar-condicionado-padrao.webp` (1184×880, WebP, 7,8 KB, split branco genérico frontal) e será copiada para os assets do site no ticket de UI.
- As duas Análises atuais: `lg-dual-inverter-ai-voice-9000-analise` (LG S3-Q09AA31F, `ap-03be1a749866`) e `samsung-windfree-ai-pro-12000-analise` (Samsung F-AR60H12D1AW, `ap-adc70ca55429`). Ambas têm `imagem`/`imagemAlt` de abertura e uma Oferta cada.
- O rótulo canônico é `Ver oferta` (ADR-0023); a grafia "Ver Oferta" não é usada em texto visível.
- Contraste e tokens seguem a paleta Brisa Azul da Fase 16/Unificado 3; nenhuma cor nova é criada. O cartão de Oferta usa `--mineral`, `--giz`, `--linha`, `--tinta`, `--grafite`, `--azul-frio` e o selo oficial da loja; o cartão D usa `--mineral`, `--linha`, `--giz`, `--papel`.
- A Fase 17 fica **aberta** após os tickets desta spec: não há ticket de fechamento nesta rodada; o fechamento (QA final de fase, documentação consolidada e `project-state`) está descrito na seção "Pendência — ticket de fechamento da Fase 17 (não criar agora)" e será tratado em uma rodada futura.
