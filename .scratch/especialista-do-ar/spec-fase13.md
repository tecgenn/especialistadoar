# Fase 13 — Home "Boletim de ar"

**Status:** ready-for-agent (revisado no grill de 2026-12-02; **Fase 13 reaberta em 2026-12-06** com o adendo dos tickets #117–#124)
**Escopo:** a home (`/`), o cabeçalho e o rodapé que ela usa, e — no adendo de 2026-12-06 — as vitrines do catálogo, da comparação e do Assistente. O resto do site continua no sistema da Fase 12.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase13.md`, tickets **#111–#124** (a Fase 12 fechou em #110).
**ADR:** `docs/adr/0026-home-editorial-com-atmosfera.md` e, no adendo de 2026-12-06, o ADR-0027 (a criar no #123).

---

## Contexto e auditoria

### O que foi inspecionado

- Código: `apps/site/src/pages/index.astro`, `layouts/Base.astro`, `components/{HomeDestaques,AnalisesDestaque,SimuladorHero}`, `primitivos/{CabecalhoDeSecao,Botao,Icone,OfertaCartao}`, `lib/{home,analises,icones}.ts`, `styles/{tokens,base,primitivos,global}.css` (5.876 linhas só em `global.css`).
- Contratos: `consulta.json`, `analises.json`, `ofertas.json`, `lib/analises.ts`, `lib/home.ts`, `conteudo/{analises,ofertas,imagens}.ts`.
- Documentos: `DESIGN.md`, `CONTEXT.md`, ADRs 0010–0025, `.scratch/especialista-do-ar/spec-fase12.md`, tickets 93–110.
- Skills de design instaladas no projeto: `impeccable`, `design-taste-frontend`, `ui-ux-pro-max`, `ui-styling`, `design-system`, `copywriting`.

### O que já funciona e é preservado

- A substância: base oficial do INMETRO inteira, Análises editoriais com fotografia real, Ofertas só onde há Análise, Assistente determinístico, `consulta.json`/`analises.json` gerados no build (a home não baixa JSON no cliente).
- O `SimuladorHero` como motor: `calcularAssistente` (ADR-0020), estado padrão no HTML, ilha que só acrescenta interação, contagem real por capacidade vinda do build.
- SEO e conteúdo crawlável: título, description, canonical, `WebSite`, `FAQPage`, oito perguntas e oito tópicos de metodologia.
- Acessibilidade de base: landmarks, skip link, foco visível, alvos de 44 px, `prefers-reduced-motion`.
- A regra comercial: afiliado apenas em Aparelho com Análise; `rel="sponsored nofollow noopener"`; aviso no `title`/nome acessível e a divulgação por extenso no rodapé e nos Termos.

### Fraquezas que esta fase resolve

1. **Sem atmosfera.** Hero claro, plano, do mesmo tom da página inteira; nenhum fundo, nenhuma profundidade, nenhuma assinatura visual própria da home.
2. **Cabeçalho anônimo.** Marca em texto, quatro links, nenhum ícone, nenhuma hierarquia; no celular uma faixa que rola na horizontal.
3. **CTA redundante.** "Encontrar meu ar ideal" ancora no simulador que já é a ação e já tem duas saídas próprias.
4. **Duas vitrines concorrentes.** "Aparelhos em destaque" e "Análises em destaque" mostram os mesmos modelos: uma sem a foto da leitura, a outra sem os dados e a Oferta no mesmo cartão. A home precisa de **uma** vitrine, com a leitura editorial e a Oferta juntas.
5. **Cartões sem prancha.** Imagem 16:10 cortando o aparelho, título e resumo com o mesmo peso, Oferta solta no rodapé, nada que pareça editorial.
6. **Página longa e monótona.** FAQ (8 `<details>`, duas colunas) + metodologia (8 `<details>`, duas colunas) em sequência, oito linhas cada, sem alternância e sem fim.
7. **Sem fecho.** A página termina no acordeão e cai no rodapé; não há um último convite para a base inteira.
8. **Rodapé sem marca.** Só três blocos de texto; nada assina a página.

### Restrições

- Não trocar o framework, não criar backend, não mover dados para o cliente, não adicionar biblioteca de UI ou de animação.
- Não alterar URLs, contratos de query, canonical, sitemap, JSON-LD existente, cálculos, regras de Oferta nem `data/build`/`reports` (derivados).
- Nenhuma fotografia inventada de produto. As imagens de Aparelho que existem são as das Análises publicadas; os demais Aparelhos não ganham foto gerada por IA.
- O resto do site continua com o sistema da Fase 12; a home é uma exceção declarada, não uma segunda linguagem para todas as rotas.
- Nenhuma marca registrada redesenhada em código; logotipos de loja continuam vindo de `assets/lojas/`.

---

## Decisões do grill

O produto autorizou seguir todas as recomendações. Cada decisão abaixo é normativa para os tickets.

> **Revisão de 2026-12-02 (grill da fase, depois do #111).** O produto revisou as decisões 1,
> 4–9, 12 e 16 e acrescentou 19–20: a vitrine única é de **Aparelhos em destaque** (Análise +
> Oferta), os cartões são iguais por capacidade com teto de 3 e link para a tabela, a paleta é
> **"brisa fria"** sem âmbar, o cartão tem foto/título → Análise, Oferta → afiliado e "Ver ficha
> técnica" → Aparelho, o H1/títulos falam a grotesca, e a home mantém a nota
> máxima de PageSpeed mobile. O #114 foi reescrito; os #113, #115 e #116 foram ajustados;
> `CONTEXT.md`, `architecture.md`, ADR-0026 e `project-state.md` acompanham.

1. **O hero vira campanha ou continua instrumento?**
   **Recomendação:** vira **campo atmosférico**, mas não vira landing page de marketing. Fundo full-bleed escuro, curvas de ar, manchete na mesma grotesca da interface; o console claro senta no meio do campo. A home ganha emoção sem perder a promessa de medição.
2. **O simulador continua sendo a peça central?**
   **Recomendação:** sim — e passa a ser o **único** CTA do hero. O botão "Encontrar meu ar ideal" sai. Nenhum segundo caminho para o mesmo lugar.
3. **Há uma ideia melhor que o simulador?**
   **Recomendação:** não para esta fase. Alternativas consideradas (diagrama de ambiente interativo, comparador rápido no hero, quiz de três passos) ou exigem dados que não temos (dimensões, planta) ou repetem o Assistente. O diferencial é sair da primeira tela com um número e dois caminhos reais; o simulador já faz isso. O que muda é a **forma**: console com régua de área, leitura grande e conta aberta.
4. **Quem fica com a vitrine única: Aparelhos ou Análises? (revisado em 2026-12-02)**
   **Recomendação:** **"Aparelhos em destaque"** — e a seção de Análises sai da home. A unidade da home é o **Aparelho em destaque**: um Aparelho com Análise publicada (com foto de abertura) **e** ao menos uma Oferta. O cartão usa a foto e a leitura da Análise, a prancha e os dados do Aparelho e a Oferta como ação; é a única entrada de produto e o único lugar com Oferta na home.
5. **Manter "Análises em destaque"?**
   **Recomendação:** **não.** A seção repetiria no mesmo cartão os Aparelhos que a vitrine já mostra; a leitura editorial continua em `/analises/`, no título de cada cartão e no menu. Com ela fora, a home deixa de ter duas fileiras dos mesmos modelos.
6. **O primeiro cartão de cada capacidade ocupa mais espaço?**
   **Recomendação:** **não.** Dentro de uma capacidade os cartões são equivalentes: mesma altura, foto 4:3 e mesmo peso, em fileira cheia. A hierarquia é a capacidade no seletor, não um modelo — nenhum cartão vira "o melhor". O teto é de **3 cartões por capacidade**, os três mais recentes em Análise, com o link "Ver todos de N BTU/h →" para a tabela.
7. **O que fazer com as imagens cortadas?**
   **Recomendação:** imagem **4:3** em todos os cartões (não há cartão destaque) e **ponto focal explícito** por Análise, via novo campo opcional `imagemFoco` no frontmatter (`"50% 60%"`, padrão `"50% 50%"`), validado no build e aplicado em `object-position`. Nada de `cover` no escuro: a foto inteira aparece. O índice `/analises/` herda o campo sem mudar de desenho.
8. **FAQ e metodologia em abas?**
   **Recomendação:** sim, **uma seção só**, título "Antes de decidir", controle segmentado com "Perguntas frequentes" (primeira aba, aberta) e "Metodologia", uma coluna de leitura (68ch), **uma lista por vez**. O texto publicado não muda, o índice `01`–`08` de cada lista se mantém e o `FAQPage` continua igual. Sem JS, as duas listas aparecem empilhadas (as abas são progressivas).
9. **A ordem final da home?**
   **Recomendação:** hero (campo + console) → **Aparelhos em destaque** → Antes de decidir (abas) → rodapé. Cinco blocos com ritmo escuro → claro → claro → escuro → profundo.
10. **Como resolver "sem vida" sem virar template de IA?**
    **Recomendação:** uma assinatura só, repetida com disciplina: o **campo de ar** (curvas de contorno + luz fria + grão). Nada de blobs, vidro, sombra difusa, ícones coloridos, três gradientes por seção ou ilustração decorativa. O resto do desenho é grade, hairline e tipografia.
11. **Tipografia: trocar ou acrescentar?**
    **Recomendação (revisada em 2026-12-02):** manter o H1 e os títulos na **Schibsted Grotesk**, a mesma voz da interface; o **Fraunces Variable** entra só como assinatura da marca, em `opsz` 16. Schibsted Grotesk opera e assina, Source Serif 4 lê, Azeret Mono mede. Quatro famílias, uma hierarquia sem fonte de display estranha ao resto da página.
12. **Cor: manter o azul-frio? (revisado em 2026-12-02)**
    **Recomendação:** manter o azul-frio como ação e o ciano como sinal, e acrescentar **um** acento de **brisa** (verde-água de mar, `--brisa`) no seletor de incidência, no marcador do console e em detalhes do campo escuro. O âmbar `--sol` **não entra**: a fase fica toda fria, como ar limpo, e o âmbar lia como calor/alerta. A brisa só vive no campo escuro (10,1:1 sobre `#082A45`) e em preenchimento de chip com tinta (11,7:1); nunca como texto sobre giz. Classe A–F continua sendo a única cor de dado.
13. **Menu no celular: sanduíche ou faixa?**
    **Recomendação:** **sanduíche** abaixo de 900 px. A faixa rolável some. Painel sólido abaixo do cabeçalho, itens de 56 px com ícone, link de busca, fechamento por `Esc` e pelo toque fora; foco vai ao primeiro item ao abrir e volta ao botão ao fechar. Zero rolagem horizontal em qualquer largura.
14. **Cabeçalho fixo?**
    **Recomendação:** sim, sticky. Sobre o hero ele é transparente com tinta clara; depois de ~24 px de rolagem vira barra sólida em giz com tinta escura. A troca é de cor, não de altura, e é desligada em `prefers-reduced-motion` apenas na transição.
15. **Faixa final: Assistente ou catálogo?**
    **Recomendação:** **catálogo** (com um link secundário para o comparador). O Assistente já é oferecido no resultado do console e dentro da metodologia; repetir seria o mesmo erro do CTA removido. A faixa fecha a página devolvendo a base inteira.
16. **Rodapé: mudar o que?**
    **Recomendação:** acrescentar uma **assinatura de marca** no topo do rodapé ("Especialista do Ar" em Fraunces + uma linha de propósito, sem símbolo), "Voltar ao topo" e um eco discreto do campo de ar. Os três blocos atuais — proveniência, institucional, transparência — permanecem, com o mesmo texto e a Versão da tabela uma única vez.
17. **Conteúdo novo: quanto?**
    **Recomendação:** só o necessário para a nova sequência: H1 e lead do hero, as três promessas do hero, leads das seções, rótulos das abas, a linha da marca no rodapé. Nenhum texto de metodologia, FAQ, transparência ou Oferta é reescrito.
18. **Escopo além da home?**
    **Recomendação:** nenhum layout novo em outras rotas. O que é global e melhora tudo entra: marca e ícones no cabeçalho e rodapé, `imagemFoco` no contrato das Análises e os tokens novos. Catálogo, ficha, comparação, Assistente e institucionais ficam como estão.
19. **O cartão de Aparelho em destaque (revisado em 2026-12-02).**
    **Recomendação:** foto e título levam à **Análise**; o selo da loja + "Ver oferta" no mesmo botão levam ao **link de afiliado**; o badge "Ver ficha técnica" leva ao **Aparelho**. O cartão mostra a prancha (marca · modelo · capacidade), a leitura da Análise como título e resumo, IDRS e consumo, e a Oferta. Não existe badge "Ver análise": o cartão já é a leitura.
20. **Desempenho: a nota máxima de PageSpeed é piso (2026-12-02).**
    **Recomendação:** a home publicada antes da fase tem PageSpeed Insights mobile **100/100** (linha de base declarada pelo produto; `https://especialista-do-ar.pages.dev/`, medida em 2026-12-02). A fase não pode cair: o #116 roda o PSI mobile antes e depois, registra score, LCP, CLS, TBT e bytes, e exige score 100 e métricas iguais ou melhores. Se o PSI estiver indisponível, o mesmo preset de Lighthouse mobile no build local, contra o commit de `main` anterior à fase.

---

## Problem Statement

O visitante que chega ao Especialista do Ar encontra a base oficial do INMETRO inteira, duas
Análises com fotografia real e um simulador que responde à primeira pergunta de qualquer
compra de ar-condicionado — quantos BTUs o ambiente precisa. Ainda assim, a home parece mais
simples do que o produto é: um cabeçalho sem identidade, um hero claro e estático, um botão que
repete a ação do simulador, duas vitrines que mostram os mesmos modelos e uma sequência de
dezesseis acordeões que termina sem fecho. E a página precisa manter a nota máxima de
desempenho que já tem no PageSpeed.

## Solution

Redesenhar a home como um **boletim de ar**: um campo atmosférico escuro abre a página, com a
manchete na mesma grotesca da interface e o console de ambiente em destaque; abaixo, uma prancha
clara apresenta os **Aparelhos em destaque** como cartões editoriais — foto real da Análise,
prancha do Aparelho, leitura editorial, Oferta e ficha técnica no mesmo cartão; em seguida, uma
única seção com abas reúne perguntas frequentes e metodologia na mesma coluna; uma faixa escura
devolve o caminho para a base inteira; e o rodapé assina a página. No celular, a navegação vira um
menu completo e cada bloco é desenhado para a largura da tela, sem rolagem horizontal. A home
mantém a nota máxima de PageSpeed mobile.

O resultado deve parecer um produto editorial de climatização — atmosfera, tipografia e dados
no mesmo lugar —, não um painel administrativo com um bom banco de dados atrás.

### Direção de arte: "Boletim de ar"

**Ideia:** o site mede o ar, então a home se comporta como a primeira página de um boletim
meteorológico bem impresso, cruzado com uma revista técnica. Campo profundo, curvas de nível,
manchete na grotesca da interface, anotações em mono, uma brisa verde-água. O dado não é
decoração: o console é a manchete.

- **Paleta:** campo `--profundo #082A45` (azul de ar, revisado em 2026-12-02), campo alto
  `--profundo-2 #0F3D5C`, marfim `--marfim #F4F1E9`, papel `--papel #F8F8F7`, giz
  `--giz #FDFDFB`, tinta `--tinta #0A1F22`, azul-frio `--azul-frio #0E6B8A` (ação), ciano
  `--foco #0F8FA8` (sinal; sobre claro, `--foco-texto #0B6F83`), **brisa** `--brisa #9FE3D8`
  (só campo escuro e preenchimento de chip) e `--brisa-lavado` (chip aceso no claro), Classes
  A–F intactas. Sem âmbar `--sol`.
- **Tipografia:** Schibsted Grotesk (interface, H1 e títulos), Source Serif 4 (leitura),
  Azeret Mono (medida e rótulo), Fraunces Variable (só assinatura da marca, `opsz` 16). Nada
  de caixa alta em manchete.
- **Material:** hairline, grade, grão SVG; raio 14 px em cartões e 8 px em controles; uma única
  sombra (a do console sobre o campo). Sem vidro, sem blur, sem blobs, sem ícone colorido.
- **Assinatura:** o campo de ar (curvas + luz + grão) no hero e um eco discreto.
- **Anti-referências:** dashboard SaaS, landing page genérica com cards flutuantes, "organic
  biophilic" verde, dark mode neon, revista com serifa decorativa sem função, carrossel.

### Princípios de experiência

1. **Uma pergunta por tela.** O hero faz uma pergunta e entrega um número; as seções seguintes
   aprofundam, não recomeçam.
2. **A ação está onde a resposta aparece.** Não existe CTA no topo que leve ao formulário logo
   abaixo.
3. **Uma assinatura só.** O campo de ar aparece onde deve aparecer e não vira recurso de
   página.
4. **Clareza comercial.** Oferta só dentro de Aparelho em destaque (que tem Análise), com o
   selo da loja e o aviso acessível; nenhum preço, nenhuma promessa de economia, nenhum selo de
   "melhor".
5. **Mobile é outro desenho, não o desktop espremido.** Ordem própria, alvos de 56 px, menu
   completo, imagens com ponto focal.
6. **Movimento curto e opcional.** A entrada do hero acontece uma vez; a atmosfera deriva devagar
   e para por completo em `prefers-reduced-motion`.
7. **Desempenho é piso.** A home já tem nota máxima no PageSpeed mobile e não pode cair; cada
   escolha visual paga o próprio peso (fonte, imagem, script) e o #116 mede antes e depois.

---

## User Stories

1. Como visitante no celular, quero abrir um menu completo a partir do cabeçalho, para chegar a qualquer seção sem rolar uma faixa na horizontal.
2. Como visitante no celular, quero que o menu feche com `Esc` ou com um toque fora, para não ficar preso nele.
3. Como visitante no celular, quero que o foco vá ao primeiro item quando o menu abre e volte ao botão quando fecha, para continuar pelo teclado.
4. Como visitante, quero o nome da marca em serifa de assinatura no cabeçalho, para reconhecer o site em qualquer página sem um símbolo provisório.
5. Como visitante, quero ícones nas seções da navegação, para distinguir Aparelhos, Comparar, Assistente e Análises de relance.
6. Como visitante, quero saber em qual seção estou, para não clicar no lugar onde já estou.
7. Como visitante, quero um cabeçalho que continue disponível ao rolar, para navegar sem voltar ao topo.
8. Como visitante na primeira tela, quero uma página com atmosfera — não um fundo branco —, para sentir que o site tem identidade e cuidado.
9. Como visitante, quero entender em uma frase o que a home oferece, para decidir se vale continuar.
10. Como visitante, quero informar a área do meu ambiente e a incidência de sol, para descobrir quantos BTUs preciso.
11. Como visitante, quero ver a conta aberta do cálculo, para confiar no número.
12. Como visitante, quero saber quantos aparelhos existem naquela capacidade e quantos têm Classe A, para dimensionar minhas opções.
13. Como visitante, quero continuar no Assistente com a área e o sol já preenchidos, para não repetir a informação.
14. Como visitante, quero ver no catálogo apenas os aparelhos da capacidade calculada, para não filtrar de novo.
15. Como visitante sem JavaScript, quero o console já preenchido com o estado padrão e as ações funcionando, para não encontrar um bloco vazio.
16. Como visitante, quero que o console seja a única ação do hero, para não ter dois caminhos para o mesmo lugar.
17. Como visitante, quero ver os Aparelhos em destaque em cartões com a foto real da Análise bem enquadrada, para reconhecer o modelo sem cortes estranhos.
18. Como visitante, quero que os cartões de uma capacidade tenham o mesmo peso, para comparar modelos sem que um pareça "o melhor".
19. Como visitante, quero ver marca, modelo, capacidade, IDRS e consumo no cartão, para ligar a leitura aos dados oficiais.
20. Como visitante, quero abrir a Análise pela foto ou pelo título do cartão, para ter um alvo de toque confortável.
21. Como visitante, quero ver a Oferta somente em Aparelho com Análise publicada, para saber que aquele link tem contexto editorial.
22. Como visitante, quero que a Oferta mostre o selo da loja e o aviso de afiliado de forma acessível, para entender a natureza comercial do link.
23. Como visitante, quero ir do cartão para a ficha técnica do Aparelho, para conferir os dados oficiais.
24. Como visitante, quero que a home tenha uma única vitrine de produto, para não comparar a mesma lista de modelos em duas seções.
25. Como visitante, quero alternar entre perguntas frequentes e metodologia num clique, para consultar o que preciso sem rolar dezesseis acordes.
26. Como visitante, quero que a alternância funcione pelo teclado com as setas, para navegar como em qualquer conjunto de abas.
27. Como visitante sem JavaScript, quero ver as duas listas na página, para não perder conteúdo.
28. Como visitante, quero que o FAQ e a metodologia continuem com o mesmo texto e a mesma numeração, para não perder o que já li.
29. Como visitante, quero uma seção final que me leve ao catálogo inteiro, para explorar além das duas Análises.
30. Como visitante, quero um caminho secundário para o comparador no fim da página, para comparar quando já tiver dois modelos.
31. Como visitante, quero que o rodapé assine o site com a marca e o propósito, para terminar a leitura com contexto.
32. Como visitante, quero a proveniência, a Versão da tabela e a transparência no mesmo lugar de sempre, para verificar a origem dos dados e a política de afiliado.
33. Como visitante, quero voltar ao topo com um clique no rodapé, para não rolar a página inteira.
34. Como visitante em qualquer largura a partir de 320 px, quero a home sem rolagem horizontal, para ler sem gestos laterais acidentais.
35. Como visitante que prefere menos movimento, quero que a atmosfera e as entradas fiquem paradas, para não ter desconforto.
36. Como visitante com leitor de tela, quero que a atmosfera e os ícones sejam decorativos e que os controles anunciem estado, para navegar sem ruído.
37. Como visitante com baixa visão, quero contraste AA no campo escuro e no claro, para ler a manchete, o console e as abas.
38. Como visitante de link compartilhado, quero o mesmo título, description e canonical de antes, para não quebrar o resultado de busca.
39. Como buscador, quero o H1, o `WebSite` e o `FAQPage` íntegros, para continuar indexando a home com as mesmas perguntas.
40. Como responsável pelo produto, quero a documentação (`DESIGN.md`, `CONTEXT.md`, arquitetura, ADR, spec e estado do projeto) sincronizada no mesmo commit, para a próxima fase não trabalhar com uma especificação velha.
41. Como responsável pelo produto, quero que a home mantenha a nota máxima de PageSpeed mobile, para não trocar atmosfera por lentidão.

---

## Implementation Decisions

### Superfícies e ordem

Home em cinco faixas: **hero** (campo escuro, manchete, lead, três promessas, console) →
**Aparelhos em destaque** (prancha clara, cartões editoriais por capacidade) → **Antes de
decidir** (abas FAQ/metodologia, uma coluna) → **rodapé** (tinta, marca, proveniência, institucional, transparência). Nenhuma
outra rota muda de ordem ou de desenho.

### Cabeçalho e navegação

- A marca é só o **nome** em Fraunces (`opsz` 16), sem símbolo: o losango desenhado no #111 foi
  retirado em 2026-12-02 e o logo definitivo entra em ticket próprio, sem placeholder. O link
  mantém "Especialista do Ar" como nome acessível.
- Navegação com **ícone de 18 px + rótulo** por item: Aparelhos (`ar-condicionado`), Comparar
  (`comparar`, novo), Assistente (`bussola`, novo), Análises (`analise`, condicional).
- Cabeçalho **sticky**. Sobre o hero (só na home) ele é transparente com marfim; a partir de
  24 px de rolagem vira `--giz` com tinta e hairline. A troca é feita por um estado no
  documento, com transição de cor; sem JavaScript o cabeçalho já nasce sólido.
- Uma prop no layout marca a home como página de capa; as demais rotas continuam com o
  cabeçalho sólido de sempre.
- Abaixo de **900 px**, os links somem e entra o botão de menu (44 px, `aria-expanded`,
  `aria-controls`). O painel abre abaixo do cabeçalho, sólido, com itens de 56 px (ícone +
  rótulo), link "Buscar aparelhos" e os institucionais. `Esc`, toque fora e clique em link
  fecham; ao abrir, o foco vai ao primeiro item; ao fechar, volta ao botão. O `body` não ganha
  `overflow: hidden` (o painel é curto e a página continua utilizável).

### Hero

- Fundo full-bleed decorativo (`aria-hidden`) com três camadas: lavagem radial fria no topo,
  **curvas de contorno** (SVG inline, ~6 traços de 1 px em `--ar-linha`), grão SVG sutil. Um
  eco de curvas atravessa o campo.
- Travessia full-bleed feita com margem negativa calculada e `overflow-x: clip` no documento
  (não `hidden`, para não quebrar o sticky); validada de 320 a 1920 px.
- Composição: duas colunas em ≥ 1024 px (texto 6/12, console 6/12, console alinhado ao topo do
  texto), empilhada abaixo, com o console **antes** das promessas no mobile.
- **H1 novo:** "O ar-condicionado certo, escolhido com dados." em Schibsted Grotesk, duas
  linhas no desktop, fluxo natural no celular. O `<title>`, a description e o JSON-LD continuam citando
  ar-condicionado, BTUs e INMETRO.
- **Lead novo:** uma frase curta sobre área, sol, BTUs e dados oficiais. Máximo de 52ch.
- Três promessas com ícone de check (16 px): dados oficiais do INMETRO; conta aberta, sem
  chute; oferta só onde há análise. Em linha no desktop, empilhadas no celular.
- **CTA "Encontrar meu ar ideal" removido**, junto do teste que o afirma. O âncora `#simulador`
  e o foco em `#hero-area` deixam de existir como contrato; o console é o primeiro elemento
  interativo do hero.
- Console: **única superfície clara** do campo, feita no primitivo de painel. Cabeçalho mono
  "SEU AMBIENTE", título em interface, controle de área com **régua de ticks** (8–60 m², marcas a
  cada 4 m² e rótulos nos extremos), chips de sol com ícone `sol` e a **brisa** no selecionado;
  leitura grande em mono (`clamp(3rem, 6vw, 4.25rem)`), unidade menor, a linha de contagem da
  base, a `<dl>` da conta aberta e as duas ações contextuais existentes.
- Estados do console: default 20 m² / tarde; foco visível; `aria-valuetext`; região viva só
  para a capacidade; hover/press só com ponteiro fino.
- Entrada: manchete sobe do mask por linha, console e promessas chegam depois; estado final no
  HTML; tudo desligado em `prefers-reduced-motion`.

### Aparelhos em destaque

- A seção é a **única vitrine de produto** da home; **"Análises em destaque" sai** (a leitura
  continua em `/analises/`, no título de cada cartão e no menu).
- **Aparelho em destaque** = Aparelho com Análise publicada (com imagem de abertura) **e** ao
  menos uma Oferta. Aparelho só com Análise ou só com Oferta não entra; sem Oferta não há cartão
  comercial, sem Análise não há leitura.
- Título "Aparelhos em destaque", lead "Modelos com análise publicada e oferta, por
  capacidade." e o seletor de capacidade no slot de ações; com uma capacidade só, ela é rótulo
  estático. O seletor, os chips, o script inline e os helpers de destaque por capacidade
  **permanecem**.
- Teto de **3 cartões por capacidade**, os três mais recentes em Análise; o painel fecha com
  "Ver todos de N BTU/h →" para `/aparelhos/?btu=N`. A capacidade sem Aparelho em destaque não
  aparece no seletor; a seção não repete a tabela, não conta aparelhos e não é ranking.
- Grade de cartões **iguais** (sem cartão destaque): até 3 colunas ≥ 1024 px, até 2 ≥ 640 px, 1
  abaixo; cada cartão ocupa **uma** coluna (máx. 26rem a partir de 640 px) e não estica; com 2
  ou 3 cartões a fileira fica cheia, com 1 ele fica à esquerda. Todos com imagem 4:3 e mesma
  altura. Padding 24/28/32 px (celular/tablet/desktop), raio 14, borda hairline e fundo giz.
- Cartão: imagem da Análise com `astro:assets`, `widths` 360/540/720, `sizes` coerente com a
  coluna, `loading="lazy"`, `decoding="async"`, `alt` real e `object-position` de
  `imagemFoco`; foto e título levam à **Análise** (o link do título cobre o cartão). Abaixo, a
  prancha em mono (marca · modelo · capacidade), o título em Schibsted Grotesk, o resumo da
  Análise em 2–3 linhas com `line-clamp` (≤ 46ch), IDRS e consumo anual em faixa (como na
  ficha).
- Rodapé do cartão: o **badge de Oferta** (selo oficial da loja + "Ver oferta →" no mesmo
  controle, `rel="sponsored nofollow noopener"`, `target="_blank"`, aviso no nome acessível) e o
  **badge "Ver ficha técnica"** para `/aparelhos/<id>/`. Não existe badge "Ver análise": o
  cartão já é a leitura. Uma linha por loja; sem preço, sem selo de "melhor".
- A **prancha** usa o **logotipo SVG oficial da marca** no lugar do nome em texto
  (`src/assets/marcas/<marca>-codigo.svg`, `alt` com o nome da marca, `width`/`height`
  intrínsecos); sem SVG para a marca do Aparelho, o nome em texto permanece. Os **CTAs de
  produto da Análise** (oferta e ficha) exibem o mesmo logotipo no topo do cartão. A tabela,
  a ficha e o índice de Análises continuam com a marca em texto.
- Hover: borda mais escura, título sublinhado e imagem com `scale(1.03)` em 240 ms (parado em
  `prefers-reduced-motion`); **sem levantar o cartão** (a prancha é apoiada, não flutua), sem
  sombra e sem overlay sobre a foto.
- Sem imagem não há cartão: todo Aparelho em destaque tem Análise com foto de abertura; nunca
  foto inventada.
- O CSS de `.analises-destaque` sai com a seção; `.analises-cartao` fica só se o índice
  `/analises/` o usar (o índice usa `.indice-prancha`, então o bloco pode sair). Os helpers
  `destaquesDaHome`, `DestaqueAnalise` e `ofertasDoDestaque` saem ou viram o novo
  `destaquesDeAparelhosPorCapacidade`.

### Antes de decidir

- Uma seção só, título em Schibsted Grotesk, lead curto, controle segmentado com duas abas:
  "Perguntas frequentes" e "Metodologia".
- **Uma coluna** de leitura (máx. 68ch), com o índice `01`–`08` de cada lista preservado e o
  mesmo texto de hoje, incluindo os oito tópicos de metodologia.
- Semântica de abas: `role="tablist"`, `role="tab"` com `aria-selected`, `aria-controls`,
  `roving tabindex`; setas, Home e End; painel `role="tabpanel"` com `aria-labelledby`.
  Sem JS, os dois painéis ficam visíveis e os botões são estáticos.
- O controle não vai para a URL e não anima altura.
- O `FAQPage` continua com as oito perguntas e a mesma ordem.

### Faixa final e rodapé

- Faixa escura com eco do campo de ar, rótulo mono "A BASE INTEIRA", manchete em Schibsted
  Grotesk ("Todos os modelos da tabela, com os mesmos números."), ação primária "Explorar
  aparelhos" e link "Comparar modelos".
- Rodapé: faixa de assinatura ("Especialista do Ar" em Fraunces + uma linha de propósito, sem
  símbolo), hairline, depois os três blocos atuais com o mesmo texto, a Versão da tabela uma
  única vez e "Voltar ao topo". Nenhum texto de transparência é reescrito.

### Tokens e tipografia

- Tokens novos: `--profundo #082A45`, `--profundo-2 #0F3D5C`, `--marfim`, `--brisa #9FE3D8`,
  `--brisa-lavado`, `--ar-linha`, `--ar-linha-forte`, `--veu-frio`, `--raio-lg` (14 px) e
  `--mov-atmosfera` (24 s); **sem `--sol`**. Atualizar `tokens.css` **e** o
  frontmatter/seções do `DESIGN.md` no mesmo commit (o `tokens.test.ts` compara os dois).
- Fraunces Variable entra self-hosted via Fontsource, subconjunto latin, com fallback
  calibrado; **só a Schibsted é pré-carregada**. Orçamento de fontes revisado no
  `DESIGN.md` (de 130 KB para ~190 KB) e medido no build.
- Nenhuma família removida; o H1 e os títulos usam a Schibsted, o Fraunces só assina o nome
  da marca.

### Movimento

- Entrada do hero (uma vez), deriva das curvas (24 s, alternada), respiração da luz (18 s) e
  micro-interações de 120–240 ms. Nada de scroll-jacking, parallax ou revelação por rolagem.
- `prefers-reduced-motion: reduce` e `forced-colors: active` param tudo; o estado final já está
  no HTML.

### Acessibilidade e contraste

- Marfim sobre `--profundo` ≥ 12:1; o ciano `--foco` sobre `--profundo` é usado só como
  contorno/barra (≥ 3:1) — texto sobre o campo é marfim; **brisa** só como preenchimento/borda
  no campo e em chip com tinta, nunca texto pequeno; azul-frio sobre giz 5,5:1.
- Foco de 2 px com offset 2 px: ciano sobre claro, marfim sobre o campo.
- O console é um `<section>` rotulado; os chips de sol usam `aria-pressed`; a régua usa
  `aria-valuetext`.
- Ícones decorativos `aria-hidden`; o botão de menu anuncia "Abrir menu de navegação" /
  "Fechar menu de navegação".

### Conteúdo

- H1 e lead novos, aprovados nesta spec; promessas do hero; leads de seção; rótulos das abas;
  frase do fecho; linha da marca no rodapé. Nenhum outro texto é reescrito.
- Nenhuma contagem da base volta ao corpo da home; os números aparecem apenas no resultado do
  console e na description.

### Dados e comércio

- Nenhum campo novo em `consulta.json`, `analises.json` ou `ofertas.json`. `imagemFoco` é campo
  editorial opcional do frontmatter da Análise (`"50% 60%"`, padrão `"50% 50%"`), validado no
  build e aplicado em `object-position`.
- **Aparelho em destaque** é derivado no build: a Análise publicada (com imagem) + a Oferta do
  Aparelho. Nada novo é persistido; a home não baixa `analises.json` nem `ofertas.json`.
- Oferta continua site-only, só em Aparelho com Análise, com `rel="sponsored nofollow noopener"`
  e aviso acessível; nenhuma Oferta nova é criada nesta fase. A home mostra a Oferta só no
  cartão do Aparelho em destaque, uma linha por loja.
- `data/build/` e `reports/` intocados.

### Desempenho

- Linha de base declarada: PageSpeed Insights mobile **100/100** na home publicada antes da
  fase (`https://especialista-do-ar.pages.dev/`, 2026-12-02). A fase não fecha com score menor
  nem com LCP, CLS, TBT/INP ou bytes piores; o #116 registra os valores antes e depois.
- Hoje, com dois cartões, são as duas fotos reais que a home já carregava nas Análises; com
  mais capacidades, o teto de 3 por capacidade mantém a home numa fileira de 3 e as imagens
  seguem `loading="lazy"`, `decoding="async"`, `widths` 360/540/720, `width`/`height` e
  `sizes`, sem `fetchpriority="high"` abaixo da dobra. O #116 mede o estado real; nenhum asset
  externo ou inventado.
- O orçamento de fontes sobe de 130 KB para **190 KB** (quatro arquivos, ~187 KB medidos),
  com **um** arquivo pré-carregado (Schibsted, o LCP textual); Fraunces, Source Serif e Azeret
  entram depois.
- Nenhuma biblioteca de UI, ícone, animação ou aba; nenhuma imagem externa; nenhum JSON novo
  no cliente. O script dos chips já existe; o script das abas é inline e pequeno; nada é
  hidratado além do console.
- O `pnpm build:site` mede as páginas e o #116 roda o PSI/Lighthouse mobile; o piso é a nota
  100 e as métricas da linha de base, não o `LCP ≤ 2,5 s` genérico do ticket antigo. O
  orçamento local do #88 continua.

---

## Testing Decisions

**O que faz um bom teste aqui:** afirma comportamento observável no HTML servido e no estado da
interface — ordem das seções, presença/ausência de um bloco, rótulos acessíveis, texto e
destino de um link, posição focal da imagem, teclado das abas. Nada de snapshot de CSS nem de
classe interna.

- **Seam principal (existente):** o build do site em diretório temporário, usado hoje por
  `apps/site/test/analises-build.test.ts` (home com fixture e no estado zero). Estender esse
  arquivo para afirmar: cabeçalho com ícones, **seção "Aparelhos em destaque" presente e
  "Análises em destaque" ausente**, o seletor de capacidade, H1 novo, ausência do CTA do hero,
  console com duas ações, ordem hero → Aparelhos em destaque → Antes de decidir,
  cartões de Aparelho em destaque com foto/título → Análise, selo da loja + "Ver oferta" →
  afiliado, "Ver ficha técnica" → Aparelho, `imagemFoco` aplicado, teto de 3 por capacidade e
  link "Ver todos de N BTU/h", abas com os dois painéis no HTML.
- **Seam de tokens (existente):** `apps/site/test/tokens.test.ts` para os tokens novos
  (`--profundo #082A45`, `--profundo-2 #0F3D5C`, `--brisa #9FE3D8`) e a sincronia com o
  `DESIGN.md`; nenhum `--sol`.
- **Seam novo, o menor possível:** um módulo puro de estado das abas (`lib/abas.ts`) para a
  navegação por teclado (próxima/anterior/Home/End, sem envolver o DOM). Testado direto em
  Vitest, no padrão de `lib/estado.ts`. A função pura dos cartões
  (`destaquesDeAparelhosPorCapacidade`) testa a regra Análise **e** Oferta, a ordem de recência
  e o teto de 3.
- **Ilha:** manter `test/simulador-hero.test.tsx`; ajustar o caso do âncora removido e conferir
  o estado padrão, o `aria-pressed` do sol e os dois links contextuais.
- **Documentação como teste:** `tokens.test.ts` e `docs/agents/project-state.md` não podem
  contradizer o `DESIGN.md`; o ticket de fechamento confere termo a termo.
- **Verificação manual no navegador** (prior art: ticket 110): 320, 390, 768, 1024, 1440 e
  1920 px sem overflow (`scrollWidth === innerWidth`); menu e abas por teclado; foco; contraste;
  `axe`; `impeccable detect`; screenshots antes/depois em 1440 e 390. **PageSpeed Insights
  mobile na URL publicada antes e depois (100/100 declarado em 2026-12-02), com LCP, CLS, TBT/INP
  e bytes registrados; se o PSI estiver fora, Lighthouse mobile no build local com o mesmo preset
  e o commit de `main` anterior como linha de base.**

---

## Tickets

| # | Título | Bloqueado por |
| --- | --- | --- |
| 111 | Cabeçalho: marca, ícones e barra sticky | — |
| 112 | Navegação no celular: menu sanduíche | 111 |
| 113 | Hero: campo de ar e console do ambiente | 111 |
| 114 | Aparelhos em destaque: cartões editoriais e saída das Análises em destaque | 111 |
| 115 | Antes de decidir: abas de FAQ e metodologia | 111 |
| 116 | QA visual, documentação e fechamento da Fase 13 | 112–115 |
| 117 | Título da marca volta ao topo na home | — |
| 118 | Seleção de vitrines: modelo, validação e script de gerenciamento | — |
| 119 | Cartão de Aparelho compartilhado: extração e variantes | — |
| 120 | Hero: cartão da capacidade em destaque | 118, 119 |
| 121 | Catálogo: vitrine curada com o cartão compartilhado (sem foto) | 118, 119 |
| 122 | Comparação e Assistente: cartão compartilhado nas ilhas | 118, 119 |
| 123 | QA, documentação e fechamento do adendo da Fase 13 | 117, 120–122, 124 |
| 124 | Nova Análise pelo script: dossiê, imagens e link | 118 |

---

## Out of Scope

- Redesenho de catálogo, ficha, comparação, Assistente, índice e página de Análise, institucionais,
  404 e contato. Herdam apenas marca, ícones, tokens e `imagemFoco`.
- Dark mode global ou seletor de tema. O campo escuro é da home, não um tema.
- Fotos novas de produto, banco de imagens, ilustrações, vídeo, 3D ou imagem gerada por IA.
- Novos dados, novos cálculos, novas Ofertas, novos campos em `consulta.json`/`analises.json`.
- Preço, desconto, ranking, nota, estrelas, "melhor modelo" ou qualquer promessa comercial.
- Biblioteca de UI, de ícones, de animação, CMS ou backend.
- Tradução, internacionalização, PWA e service worker.

---

## Further Notes

- O `DESIGN.md` é o contrato normativo consumido pelas skills e pelo `tokens.test.ts`; cada
  ticket atualiza a seção correspondente **no mesmo commit** e faz `grep` dos termos antigos
  ("Análises em destaque", "Encontrar meu ar ideal", "--sol", "duas colunas" no FAQ) para
  nenhuma frase sobreviver ao que saiu. "Aparelhos em destaque" é a seção real; "Aparelhos com
  análise" é a vitrine da tabela, não a da home.
- A linha de base de PageSpeed mobile 100/100 é declarada pelo produto (2026-12-02) e não foi
  medida neste ambiente; o #116 é o portão que a confirma na URL publicada. O orçamento local do
  #88 continua valendo.
- A Fase 12 continua sendo o sistema do resto do site; a home é uma exceção declarada no ADR-0026.
  O `DESIGN.md` deve deixar isso explícito no Overview para uma pessoa nova não aplicar o campo
  escuro em todas as rotas.
- O texto de transparência, a Versão da tabela, as Ofertas e o `FAQPage` são intocáveis nesta
  fase; qualquer mudança neles exige ticket próprio.
- Antes de push: `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`,
  com os artefatos derivados conferidos (`data/build` e `reports` intocados).

## Nota de fechamento (ticket 116)

> **Nota histórica:** o adendo de 2026-12-06 reabre a fase com os tickets #117–#124 (abaixo). Esta nota registra o fechamento original, em 2026-12-05.

Fase 13 encerrada em 2026-12-05. Resultado real:

**QA visual (navegador real, seis larguras: 320/390/414/768/1024/1440/1920 px):**
- Sem overflow horizontal (`scrollWidth === innerWidth`) em todas as larguras.
- Ordem da home confirmada: hero (campo + console) → Aparelhos em destaque → Antes de decidir (abas) → rodapé.
- Menu mobile: abre/fecha por `Esc`, clique fora e link; foco entra no primeiro item e volta ao botão; `aria-expanded` correto.
- Console: default 16 m²/tarde → 12.000 BTU/h; 20 m²/tarde → 18.000 BTU/h; ação primária abre o Assistente com `area` e `sol`; secundária abre `?btu=N`; funciona sem JavaScript (estado no HTML).
- Abas: "Perguntas frequentes" ativa por padrão; setas/Home/End movem o foco; `aria-selected` correto; sem JS as duas listas aparecem empilhadas.
- Aparelhos em destaque: dois cartões reais (LG 9.000 BTU/h Amazon, Samsung 12.000 BTU/h Mercado Livre), foto 4:3, prancha, título/resumo da Análise, IDRS/consumo, selo da loja + "Ver oferta" → afiliado, "Ver ficha técnica" → Aparelho; não existe badge "Ver análise"; só com Análise + Oferta; teto de 3 por capacidade; link "Ver todos de N BTU/h" → `/aparelhos/?btu=N`; "Análises em destaque" ausente.
- Cartões iguais, até 3/2/1 colunas, sem esticar; hover borda + sublinhado + zoom 1.03, sem levantar; contraste AA; imagem lazy sem `fetchpriority` abaixo da dobra; `imagemFoco` respeitado.
- Cabeçalho transparente sobre o hero e sólido após ~24 px de rolagem; legível nos dois estados; sem símbolo provisório.
- `prefers-reduced-motion`: animações desligadas, estado final no HTML.

**Acessibilidade e desempenho:**
- `axe` (WCAG2A/WCAG2AA): 0 violações a 1440 px e a 390 px (itens "incomplete" são falsos positivos de camada; contraste real do título ≈13:1 e do apoio ≈7,7:1 sobre --profundo, acima de AA).
- `impeccable detect`: sem categoria nova (kicker acima do título e halo radial do hero removidos; radial → lavagem linear).
- PageSpeed Insights indisponível (cota 429). Lighthouse mobile local no build: CLS 0,0, FCP 132 ms, LCP 132 ms, TTFB 2,8 ms, hidratação 33 ms. Linha de base declarada pelo produto (100/100, 2026-12-02) mantida; verificação em URL publicada fica para o humano no merge.

**Código:**
- `pnpm test` 862/862, `pnpm typecheck` OK, `pnpm lint` 0 erros, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` reproduzidos byte a byte e intocados.
- Nenhum pacote novo de UI/ícone/animação, nenhuma imagem externa, nenhum JSON novo no cliente, nenhuma ilha nova.

**Documentação sincronizada neste commit:** DESIGN.md (hero lavagem linear), architecture.md (`imagemFoco`, `lib/abas.ts`), CONTEXT.md (regra Aparelho em destaque = Análise + Oferta; "Análise em destaque" ausente), ADR-0026, spec-fase13.md (esta nota), project-state.md (Fase 13 encerrada, tickets done).

**Ticket 116:** `Status: done`.

---

# Adendo 2026-12-06 — vitrines curadas, cartão do hero e cartões compartilhados

**Status:** concluído (fechado no ticket 123, 2026-12-10; tickets **#117–#124** `done`).
**Escopo:** o espaço livre do hero, a vitrine da home, a vitrine do catálogo, os slots da comparação, o resultado do Assistente, o insumo de seleção e o clique na marca. O resto do site não muda.
**ADR:** ADR-0027 novo; notas datadas no ADR-0026 (home) e no ADR-0010 (Ofertas e links).
**Skills de design:** `impeccable`, `ui-ux-pro-max` e `design-taste-frontend`; os tickets declaram os arquivos e as buscas exatas.

## Problem Statement

O hero tem um espaço livre abaixo da frase de proveniência e o simulador já sabe a capacidade, mas o visitante não vê nenhum produto concreto na primeira tela. A vitrine da home é a única com o cartão editorial completo; o catálogo e o Assistente mostram cartões mais pobres, e a comparação fala outra linguagem visual. Além disso, **quais Aparelhos aparecem em cada lugar é decidido por regras automáticas**: o produto não tem um lugar único para escolher os cartões, conferir links quebrados e corrigir a URL de uma Oferta. Por fim, clicar no nome "Especialista do Ar" na home não devolve o visitante ao topo.

## Solution

Um **cartão do Aparelho em destaque** no espaço livre do hero (desktop), que troca com a capacidade do simulador por um crossfade curto e só reage às capacidades configuradas. Um **Cartão de Aparelho compartilhado** que leva a mesma placa de dados oficiais, as mesmas duas ações de leitura e a mesma faixa de Oferta para a home, o hero, o catálogo, a comparação e o Assistente — **com foto** na home, no hero e no Assistente, e **sem foto** no catálogo e na comparação. Um insumo `selecao.json` e um script `pnpm selecao` que escolhem 1 Aparelho por capacidade no hero, até 3 por capacidade na home/Assistente e até 3 no catálogo, mostram os links quebrados, editam as Ofertas e criam uma **Nova Análise** a partir de uma pasta de dossiê + imagens WebP + link de afiliado. O build recusa seleção inválida. O nome da marca volta ao topo na home, sem quebrar a navegação nas outras rotas nem o funcionamento sem JavaScript.

## User Stories

1. Como visitante no desktop, quero ver um Aparelho em destaque no espaço livre do hero, para ligar a capacidade calculada a um modelo concreto.
2. Como visitante, quero que o card mude quando a capacidade muda, para ver o que existe em cada faixa sem sair da primeira tela.
3. Como visitante, quero que a troca seja um crossfade curto, para não perder a leitura nem ver a página saltar.
4. Como visitante no mobile, quero que o hero continue leve e com o console primeiro, para não baixar imagens que não vou ver.
5. Como visitante, quero que o card fique esmaecido quando a capacidade não for uma das monitoradas, para saber que ele não espelha a leitura atual.
6. Como visitante com baixa visão, quero que o esmaecimento não reduza o contraste do texto, para continuar lendo a placa e os botões.
7. Como visitante sem JavaScript, quero ver o card inicial e o console com o estado padrão, para não encontrar um espaço vazio.
8. Como visitante que prefere menos movimento, quero a troca instantânea, para não ter desconforto.
9. Como visitante, quero abrir a Análise e a ficha técnica pelo card, para aprofundar a partir do destaque.
10. Como visitante, quero ver a Oferta com o aviso de afiliado no nome acessível, para entender a natureza comercial do link.
11. Como visitante, quero que o card do hero seja um pouco menor que o da vitrine, para caber no espaço sem competir com o console.
12. Como visitante, quero o mesmo Cartão de Aparelho na home, no hero e no Assistente, para reconhecer o mesmo dado em qualquer tela.
13. Como visitante do catálogo, quero os cartões de Aparelhos em destaque com a placa e as ações do cartão da home, sem foto e no formato retangular atual, para ler os dados oficiais antes da tabela.
14. Como visitante do catálogo, quero que a legenda explique quando os cartões estão fora do filtro, sem a seção mudar de altura ao filtrar.
15. Como visitante da comparação, quero que os slots usem a placa e as ações do cartão, sem perder custo, troca e remoção.
16. Como visitante do Assistente, quero ver até 3 Aparelhos com Análise e foto ao final, para sair do resultado com um modelo concreto.
17. Como visitante, quero que os cartões do Assistente usem a mesma seleção da home, para não ver conjuntos contraditórios.
18. Como visitante, quero que os cartões do catálogo e da comparação não baixem imagens, para a página continuar rápida.
19. Como visitante, quero que todos os cartões tenham alvos de 44 px e foco visível, para navegar pelo teclado.
20. Como responsável pelo produto, quero um script único para ver links quebrados e escolher os Aparelhos de cada vitrine, para não editar JSON à mão.
21. Como responsável pelo produto, quero que o script mostre só Aparelhos com Análise e Oferta, para não escolher um cartão que não pode existir.
22. Como responsável pelo produto, quero que o script acuse uma Análise sem Oferta (estado que não deve existir) e mostre onde corrigir, para não publicar um cartão quebrado.
23. Como responsável pelo produto, quero editar a URL de uma Oferta no script, para corrigir um link quebrado sem abrir o arquivo.
24. Como responsável pelo produto, quero criar uma Análise **pelo script** a partir de uma pasta com dossiê e imagens WebP e um link de afiliado, já com a Oferta, para o Aparelho ficar elegível num passo só.
25. Como responsável pelo produto, quero escolher 1 Aparelho por capacidade no hero, até 3 por capacidade na home/Assistente e até 3 no catálogo, para controlar cada vitrine.
26. Como responsável pelo produto, quero que uma lista curada seja soberana e que uma capacidade nunca configurada monte sozinha, para não perder conteúdo novo nem perder o controle.
27. Como responsável pelo produto, quero que o build falhe se a seleção apontar para um Aparelho sem Análise ou sem Oferta, para não publicar um cartão quebrado.
28. Como responsável pelo produto, quero que o script não publique nem commite, para revisar e rodar os checks antes.
29. Como responsável pelo produto, quero que a home mantenha a nota máxima de PageSpeed mobile e não piore o LCP/CLS desktop, para não trocar controle por lentidão.
30. Como responsável pelo produto, quero clicar no nome "Especialista do Ar" na home e voltar ao topo, para não rolar a página inteira.
31. Como responsável pelo produto, quero que a marca continue funcionando como link para a home nas outras rotas e sem JavaScript, para não quebrar a navegação.
32. Como buscador, quero que os cartões continuem no HTML e que canonical, JSON-LD e sitemap não mudem, para não perder indexação.
33. Como responsável pelo produto, quero ADR, `DESIGN.md`, `CONTEXT.md`, arquitetura, README, spec e estado sincronizados, para a próxima fase não trabalhar com uma especificação velha.

## Implementation Decisions

### Estado atual e o que muda

O que o projeto já decidiu e que este adendo altera:

- **Home — Aparelhos em destaque:** hoje a seção deriva até 3 Aparelhos por capacidade, na ordem de recência, a partir das capacidades de `filtros.json` e da regra Análise + Oferta (`destaquesPorCapacidade` / `capacidadesComDestaque`). **Muda:** uma lista curada, quando existir, é soberana; a regra derivada vira a rede de segurança de capacidade nunca configurada.
- **Catálogo — “Aparelhos com análise”:** hoje `montarVitrine` mostra até 6 cartões, com imagem de 160 px, priorizando os analisados que passam no recorte e completando com similares por capacidade, marca, atributos e recência. **Muda:** até 3 cartões fixos da seleção, **sem foto**, no **formato retangular atual** (placa, ações e faixa da Oferta), e a seção passa a se chamar **“Aparelhos em destaque”**; o cartão não repete imagem, título nem selo de Análise, mas mantém o botão “Ver análise”. A legenda fica num slot de altura reservada; o filtro não esconde os cartões; a regra derivada vira fallback de seleção.
- **Assistente — resultado:** hoje `agruparAnalisadosPorCapacidade` mostra **todas** as Análises da capacidade recomendada, em ordem de recência, com título, marca e modelo, sem foto. **Muda:** até 3 cartões com foto, na mesma lista curada por capacidade da home; a regra derivada vira fallback.
- **Comparação — slots:** hoje são a seleção do visitante (até 3), com marca, modelo, capacidade · tipo, custo quando há 2+ modelos, CTA de Oferta, “Trocar” e “Remover”, além do selo “Análise”. **Muda:** o slot ganha a placa e as ações do Cartão de Aparelho, **sem foto**, e mantém custo, “Trocar” e “Remover”; a seleção continua do visitante, sem curadoria, e o slot aceita Aparelho sem Análise/Oferta (mostra a placa e a ficha, omite o que não existe).
- **Hero:** hoje não há produto na primeira tela. **Muda:** o card do Aparelho em destaque no espaço livre, só no desktop, 1 por capacidade monitorada, com crossfade e esmaecido fora das capacidades monitoradas.
- **Comercial:** a regra “Oferta só onde há Análise”, o `rel="sponsored nofollow noopener"`, o aviso acessível e a ausência de preço continuam intactos; a Oferta é obrigatória em **toda vitrine curada** (home, hero, catálogo, Assistente). O **slot da comparação** é a exceção declarada: é a seleção livre do visitante e mostra o que existir.
- **Documentos que serão atualizados:** ADR-0027 (novo), ADR-0026 (revisão datada), ADR-0010 (revisão datada), `DESIGN.md`, `CONTEXT.md`, `docs/agents/architecture.md`, `README.md`, `docs/agents/project-state.md` e esta spec.
- **Decisões preservadas:** sem carrossel/flip/autoplay; sem preço, ranking ou “melhor”; sem novo campo em `data/build`; URLs, canonical, sitemap e JSON-LD intactos; PageSpeed mobile 100/100 como piso.

### Modelo

- **Aparelho em destaque** continua sendo a regra de elegibilidade: Análise publicada **com imagem de abertura** e ao menos uma **Oferta**. O cartão é o mesmo; o que muda é a posição.
- **Posições** (vitrines editoriais):
  - **hero** — 1 Aparelho por capacidade, só no desktop, apenas para as capacidades com chave em `selecao.hero`.
  - **vitrine da home** — até 3 Aparelhos por capacidade.
  - **resultado do Assistente** — a **mesma** lista de até 3 por capacidade da vitrine da home.
  - **vitrine do catálogo** — até 3 Aparelhos globais, sem foto, no formato **retangular** atual; o cartão é o de Aparelho, não o de Análise.
  - **slots da comparação** — **não são curados**: são a seleção do visitante e aceitam qualquer Aparelho da base. Recebem o desenho do cartão, sem foto, e mantêm custo, "Trocar" e "Remover"; "Ver análise" e a faixa da Oferta só aparecem quando existirem.
- **Seleção preenchida é soberana.** Se a lista de uma posição/capacidade existe, só ela aparece; uma Análise nova espera ser incluída. Se a lista não existe, a regra automática atual monta a vitrine (recência, recorte, similares), então nada nasce vazio.
- **Hero:** o conjunto de capacidades monitoradas é **data-driven**: são as chaves de `selecao.hero`. O arquivo começa com 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000; incluir ou remover uma capacidade é editar o arquivo, não o código. Fora dessas chaves **ou quando a chave é `null`**, o card não troca: fica no último estado e recebe o esmaecimento.
- **Limites:** 1 no hero; 3 na home/Assistente; 3 no catálogo. Listas acima do limite falham o build.

### Insumo e validação

O insumo é site-only, versionado, fora de `data/build/`:

```json
{
  "hero": { "9000": "ap-…", "12000": "ap-…", "18000": null, "24000": null, "30000": null, "36000": null },
  "destaques": { "9000": ["ap-…"], "12000": ["ap-…"] },
  "catalogo": ["ap-…", "ap-…", "ap-…"]
}
```

- `hero`: chave = capacidade em BTU/h; valor = `id` ou `null`. `null` significa "capacidade monitorada, sem card agora" — não é erro.
- `destaques`: chave = capacidade; lista de até 3 ids. Alimenta a vitrine da home e o Assistente. As chaves são as capacidades da curadoria de filtros (`filtros.json`), as mesmas dos chips da home.
- `catalogo`: lista de até 3 ids, global.
- `hero` aceita qualquer capacidade **comercial** (o hero é data-driven); `destaques` aceita as capacidades da curadoria de filtros.
- **Falham o build** (mensagem em pt-BR com posição, capacidade e id): id mal formado ou inexistente na base; Aparelho sem Análise com imagem ou sem Oferta; id repetido na mesma lista; lista acima do limite; capacidade desconhecida, não comercial ou, em `destaques`, fora de `filtros.json`; `null` no lugar de id fora do `hero`.
- **Avisam, sem falhar:** capacidade monitorada sem card elegível; a capacidade inicial do hero (12.000) sem escolha; capacidade de `destaques` que não existe na base; **Análise sem Oferta** (estado inválido, fora de card).
- A seleção **não** muda `data/build`, `reports`, a API nem `consulta.json`; é insumo do site, como `filtros.json`, `ofertas.json` e `tarifas.json`.

### Script de gerenciamento

- `pnpm selecao` abre um **menu por teclas**: links quebrados; hero; Aparelhos em destaque; catálogo; Ofertas; sair. Setas navegam, Enter escolhe, Esc/b volta (no menu principal, sai); o limite de cada tela (1 no hero, até 3 nos destaques e no catálogo) aparece no enunciado e é barrado na hora. O **Assistente não tem menu próprio**: ele reusa a lista de Aparelhos em destaque por capacidade.
- Os menus de posição listam **só Aparelhos elegíveis** (Análise + Oferta), por capacidade, com marca, modelo e capacidade. **Não há seção de "Análises sem Oferta":** a criação de uma Análise já inclui a Oferta; se uma Análise antiga estiver sem Oferta, o script a aponta como **estado inválido** (fora de card) e não oferece um cadastro separado.
- **Ofertas:** listar, escolher por Aparelho e **editar URL e loja**. O link nasce com a Análise (no `ofertas.json`, site-only) e o menu serve para corrigir um link quebrado; não adiciona nem remove Ofertas.
- **Nova Análise (no script):** a opção `Nova Análise` recebe uma pasta de dossiê (com o corpo da Análise e as imagens WebP) e o link de afiliado; o script lê e valida, copia as imagens, gera o MDX e acrescenta a Oferta no `ofertas.json` no mesmo passo. O texto editorial é um insumo do dossiê (escrito pelo agente a partir dos dados); o script não chama LLM/API. Depois de gravar, oferece colocar o Aparelho numa vitrine pelo mesmo módulo de seleção. Não existe Análise sem Oferta no fluxo.
- **Links quebrados:** reaproveita o verificador e o relatório de links existentes; ao escolher um link quebrado, oferece editar a URL daquela Oferta.
- **Subcomandos não interativos** para automação e teste: listar, verificar links, definir hero/destaques/catálogo, editar Oferta. Todos usam o mesmo módulo puro; nenhum publica ou commita.
- O script **valida antes de gravar**; em erro, nada é gravado. Ao terminar, imprime o resumo e lembra `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`.
- `pnpm verificar-links` continua existindo e chama o mesmo módulo; a verificação segue manual, sem workflow agendado (ADR-0014).

### Nova Análise (dossiê + imagens + link)

- A pasta de dossiê é um **insumo de trabalho**, não publicada; o script recebe o caminho e não a copia para o site.
- Formato: `dossie.json` com `aparelhoId`, `slug`, `titulo`, `descricao`, `data`, `imagem`/`imagemAlt` e a lista `imagens` (arquivo, alt, foco, legenda, abertura); `corpo.md` com a prosa e os placeholders de imagem; os arquivos `.webp` na mesma pasta.
- O script valida: Aparelho existente; slug único; nenhuma Análise/Oferta anterior para o mesmo Aparelho; imagens `.webp` existentes; link `https` de Mercado Livre ou Amazon; campos obrigatórios. Em erro, nada é gravado.
- O script copia as imagens para `src/assets/analises/<slug>/`, gera `src/content/analises/<slug>.mdx` (frontmatter, imports e figuras) e acrescenta a Oferta ao `ofertas.json`; mostra o diff e só grava após confirmação.
- O script não publica nem commita; ao terminar, imprime o resumo e lembra os checks. A prosa **não** é gerada pelo script.

### Cartão de Aparelho compartilhado

- Um só desenho: **foto (quando houver) → placa de dados → dois botões → faixa da Oferta**. A placa mantém marca (logotipo), modelo, capacidade, IDRS e Classe; os botões são "Ver análise" (Análise) e "Ver ficha técnica" (Aparelho), iguais e de 44 px; a faixa da Oferta mantém badge da loja + "Ver oferta", `rel="sponsored nofollow noopener"`, `target="_blank"` e o aviso no nome acessível.
- **CSS compartilhado; duas implementações finas:** Astro para o build (home e hero) e React para as ilhas (catálogo, comparação, Assistente). A home **não** vira ilha. Não há duplicação de cores, medidas ou rótulos.
- **Formatos e variantes:** `retrato` com foto (home, hero, Assistente), `retangular` sem foto (catálogo, no formato atual da vitrine) e `slot` sem foto (comparação). O cartão não repete a imagem, o título nem o selo da Análise; “Ver análise” é uma ação, não a identidade do cartão. Sem foto, o cartão começa na placa e não reserva quadro.
- **Catálogo:** 3 cartões fixos, no formato `retangular` sem foto, com a mesma placa, as mesmas ações e a mesma faixa da Oferta do cartão da home. A seção passa a se chamar **“Aparelhos em destaque”** e a legenda explica a seleção editorial. A legenda ocupa um **slot de altura reservada** (1 linha no desktop, 2 no mobile) e muda de texto sem mudar a altura: quando nenhum dos 3 passa no recorte, diz que são alternativas fora do recorte; quando passam, diz que é uma seleção editorial e que a tabela abaixo reflete o filtro. A seção não entra na contagem, ordenação ou paginação.
- **Comparação:** o slot mantém o custo, "Trocar" e "Remover" (função da página) e ganha a placa e as ações do cartão, sem foto. A Oferta fica na faixa do cartão, nunca na matriz. Como a seleção é livre, o slot **não exige** Análise nem Oferta: mostra sempre a placa e "Ver ficha técnica", e acrescenta "Ver análise" e a faixa da Oferta só quando existirem.
- **Assistente:** até 3 cartões da capacidade recomendada, no formato `retrato` com foto, com a mesma lista da home e **todas as informações do cartão** — placa, ações e faixa da Oferta. Foto otimizada no build (`widths` ~360, `sizes`, `width`/`height`, `lazy`, `decoding="async"`, `imagemFoco`), sem chamada de rede nova. A capacidade sem seleção usa a regra automática.
- Nas **vitrines selecionadas** (home, hero, catálogo, Assistente), nenhum cartão sem Análise + Oferta; a validação do build é a garantia. O **slot da comparação** é a exceção declarada: é a seleção do visitante, não uma vitrine.

### Hero

- **Só no desktop** (≥ 1024 px). No mobile o card não aparece e as imagens não são baixadas; o console e a frase de proveniência continuam na ordem atual.
- No desktop, o card senta na coluna do texto, dentro do espaço livre ao lado do console, e **a frase de proveniência desce para abaixo dele**; largura máxima de ~22 rem, foto menor que o quadro da vitrine, placa e botões nas mesmas proporções.
- **Alinhamento (correção de 2026-12-08):** a borda inferior do card fecha **na mesma linha da borda inferior do console** em qualquer largura desktop (1024–1920 px), com o card esticando na linha da sobra e a foto como única peça elástica; a altura da linha é do console, não do conteúdo do card.
- **Crossfade do conteúdo interno** (foto, placa, botões e faixa), 180 ms, só `opacity`; o quadro fica parado. Sem carrossel, setas, arraste, autoplay ou flip. `prefers-reduced-motion`: troca instantânea.
- Todos os cards monitorados vão no HTML (até 6 hoje). O card da capacidade inicial (12.000) fica visível; os outros ficam `hidden`, com imagem `lazy`. A imagem do card inicial é `eager` + `fetchpriority="low"` + `decoding="async"`; as demais são `lazy`.
- **Contrato:** o console emite um `CustomEvent` (`capacidade-hero`, com `capacidadeBtu`) a cada mudança, inclusive no primeiro render; um script inline escuta e mostra o card daquela capacidade. Sem JS, o primeiro card do arquivo fica visível e o console mantém o estado padrão.
- **Fora das capacidades monitoradas ou com chave `null` (monitorada sem card):** o card não troca e recebe o estado esmaecido. O esmaecimento é do **material** (foto, quadro e faixa), nunca do texto: a placa e os botões mantêm contraste AA e continuam operáveis.
- O card do hero é o mesmo Aparelho em destaque: sem preço, sem ranking, sem selo de "melhor"; a Oferta é a única ação comercial.

### Título

- A marca continua sendo `href="/"` com o nome acessível "Especialista do Ar".
- **Só na home**, um script inline intercepta o clique, previne a navegação, rola ao topo (suave; instantâneo em `prefers-reduced-motion`) e devolve o foco ao H1 (`tabindex="-1"`).
- Sem JS, o link navega para `/` como hoje; a URL não ganha `#`; nas outras rotas nada muda.

### Desempenho

- **Mobile:** nenhum card novo (hero desktop-only), nenhuma imagem nova, nenhum JSON novo, nenhuma ilha nova. A nota máxima de PageSpeed mobile é piso.
- **Desktop:** até 6 cards no HTML, uma imagem inicial eager de baixo peso e as demais lazy; quadro de altura fixa (sem CLS); crossfade só de opacidade. O catálogo perde as imagens de 160 px; a comparação não ganha imagem; o Assistente ganha até 3 imagens lazy abaixo da dobra.
- Nenhuma biblioteca, fonte ou token novo; `tokens.test.ts` continua válido.
- O fechamento mede PSI/Lighthouse mobile e desktop, LCP, CLS, TBT/INP e bytes antes/depois; a nota mobile 100/100 não pode cair.

### Documentação e ADRs

- **ADR-0027** novo: vitrines curadas, Cartão de Aparelho compartilhado, card do hero e a invariante **Análise + Oferta criadas juntas**; o catálogo usa o cartão de Aparelho, não o de Análise.
- **ADR-0026** (home): revisão datada de 2026-12-06 — o hero ganha o card desktop-only e a vitrine passa a ser curada; o "sem carrossel" continua e o crossfade é explicitamente permitido.
- **ADR-0010** (Ofertas/links): revisão datada — a verificação de links passa a viver no script de gerenciamento; as Ofertas continuam site-only.
- **`DESIGN.md`:** Cartão de Aparelho compartilhado em três formatos (`retrato`, `retangular`, `slot`); hero com o card; vitrine do catálogo **retangular sem foto, sob “Aparelhos em destaque”**; comparação; Assistente; movimento (crossfade 180 ms); marca → topo; `Don'ts` (sem carrossel; o card do hero é crossfade, não carrossel; o catálogo não é um cartão de Análise).
- **`CONTEXT.md`:** verbetes **Vitrine editorial**, **Seleção de vitrines**, **Cartão de Aparelho** e **Dossiê de Análise**; **Análise** sempre com **Oferta** no fluxo de conteúdo; revisar "Aparelho em destaque" para apontar as posições.
- **`docs/agents/architecture.md`:** `selecao.json`, módulo puro de seleção, script, o módulo de `Nova Análise`, o evento do console e o cartão Astro/React.
- **`README.md`:** `pnpm selecao`, o formato do dossiê e o fluxo `Nova Análise` (dossiê + imagens WebP + link → Análise + Oferta), as 6 capacidades iniciais do hero, o formato retangular do catálogo, a regra de fallback e a verificação de links.
- **`docs/agents/project-state.md`:** Fase 13 reaberta, Frontier e log por ticket.
- **`spec-fase13.md`:** este adendo.

## Testing Decisions

**O que faz um bom teste aqui:** afirma comportamento observável — o card certo para a capacidade, o link certo, o atributo de Oferta, a legenda que não muda a altura, o evento do console, a falha de build com a seleção inválida. Nada de snapshot de CSS nem de classe interna.

- **Módulo puro de seleção** (novo, sem I/O): schema, elegibilidade (Análise + Oferta), limites, duplicatas, capacidade desconhecida, fallback (seleção vence; sem lista, automático) e "hero só reage às chaves". Testado em Vitest, no padrão de `lib/home.ts`.
- **Seam de build (existente):** estender `apps/site/test/analises-build.test.ts` com uma fixture de Análises fictícias em 18.000/24.000/30.000/36.000 e Ofertas. Afirmar: os 6 cards do hero, o de 12.000 visível e os outros `hidden`; o esmaecido fora das chaves e nas chaves sem card; a vitrine da home curada; o catálogo com 3 fixos no formato retangular, sem foto e com a placa/a Oferta, sob o título “Aparelhos em destaque”; o Assistente com 3 cartões com foto; a comparação sem foto; os links e atributos de Oferta. Um build com seleção inválida falha com a mensagem certa.
- **Ilhas (existentes):** `simulador-hero.test.tsx` (evento no mount e na mudança), `consulta.test.tsx` (3 fixos no formato retangular, sem foto, sem título/selo de Análise, com placa/ações/Oferta, sob “Aparelhos em destaque”, + legenda), `comparar-ilha.test.tsx` (placa + custo + Trocar/Remover + Oferta; um Aparelho **sem** Análise/Oferta mantém a placa e a ficha e omite os blocos ausentes), `assistente-ilha.test.tsx` (3 cartões com foto, placa, ações e Oferta).
- **Nova Análise (novo módulo, sem rede):** parse do dossiê, validação (Aparelho, slug, duplicata, imagens, link), cópia para um diretório temporário, geração do MDX e append da Oferta; erro não grava nada; o MDX gerado passa no schema da coleção e a Oferta no `validarOfertas`; nenhuma chamada de rede.
- **Tokens:** `tokens.test.ts` não muda; o `DESIGN.md` novo é sincronizado no mesmo commit.
- **Navegador real:** 320/390/768/1024/1440/1920 sem overflow; hero só no desktop; crossfade e reduced motion; teclado; foco; contraste do esmaecido; legenda do catálogo sem CLS; comparação e Assistente; `axe`; `impeccable detect`; PSI/Lighthouse mobile e desktop.
- **Fixtures fictícias** só em teste/dev, nunca no conteúdo publicado. Se o produto quiser vê-las no navegador, o dev sobe com a fixture e ela não é commitada.

## Out of Scope

- Carrossel, flip, arraste, setas, autoplay ou biblioteca de animação.
- Curadoria dos slots da comparação (a seleção é do visitante).
- O script não gera a prosa: o dossiê traz o corpo da Análise (escrito pelo agente a partir dos dados) e o script monta o MDX, as imagens e a Oferta; não chama LLM/API, não publica e não commita.
- Preço, desconto, ranking, "melhor" ou promessa de economia.
- Card do hero no mobile.
- Novos campos em `consulta.json`, `analises.json` ou `data/build`; backend; monitoramento agendado de links.
- Mudanças nas outras seções da home, nas Análises, na ficha ou nos institucionais.
- Publicar as Análises fictícias.

## Further Notes

- O "sem carrossel" do `DESIGN.md` continua: o card do hero é uma **troca de conteúdo**, não um carrossel.
- A seleção é site-only e versionada; o script não publica. Se um id escolhido perder a Análise ou a Oferta, o build falha e o script mostra a pendência.
- O card do hero não é um segundo CTA do hero; é uma prateleira editorial e não compete com o console.
- O fallback automático é a rede de segurança, não a regra principal: ele só age em capacidade nunca configurada.
- A ordem dos tickets: 117, 118 e 119 são independentes; 120–122 dependem de 118 e 119; 124 depende de 118; 123 fecha (117, 120–122, 124). A tabela de tickets da fase (acima) já inclui os oito.
- **Invariante do conteúdo:** a Análise e a Oferta nascem juntas (dossiê + imagens WebP + link de afiliado → Análise no MDX + Oferta no `ofertas.json`); não existe Análise sem Oferta no fluxo e nenhum card de vitrine curada sem Oferta. O catálogo usa o cartão de Aparelho, não o cartão de Análise.

---

## Fechamento do adendo (2026-12-10)

**Status:** concluído. Tickets **#117–#124** `done`; ADR-0027 aceito, com notas
datadas nos ADR-0026 e ADR-0010.

**Resultado do QA em navegador real (build local, `agent-browser`):**

- **320/390/414/768/1024/1440/1920 px** sem overflow horizontal
  (`scrollWidth === innerWidth`) na home, no catálogo, na comparação e no
  Assistente — os quatro deram 0 px em todas as sete larguras.
- **Hero:** o cartão só existe a partir de 1024 px (`display: none` abaixo); os
  dois cards monitorados (9.000 e 12.000) vão no HTML, o de 12.000 nasce ativo e
  a troca de capacidade cruza `opacity` (0,853 medido a 72 ms do crossfade de
  180 ms). Fora das chaves monitoradas (18.000/22.000/24.000) o card não troca e
  recebe o esmaecido; com `prefers-reduced-motion` a transição cai para ~0 s. A
  borda inferior do cartão fecha na borda inferior do console (delta 0) em
  1024/1280/1440/1920 px depois da entrada. No mobile a foto real não é baixada.
- **Cartão do hero:** placa completa (marca, modelo, capacidade, IDRS e Classe),
  "Ver análise"/"Ver ficha técnica" com 44 px e a Oferta com 56 px, `target`,
  `rel="sponsored nofollow noopener"` e aviso no nome acessível; anel de foco
  ciano de 2 px. O esmaecido mexe só no material: o CTA fica `#0a1f22` sobre
  `#ececeb` (AA folgado) e a placa/ações seguem em opacidade 1.
- **Catálogo:** "Aparelhos em destaque" com os cartões `retangular` da seleção
  (hoje 2), sem foto (`0` quadros de foto), sem título/selo de Análise, com
  placa, duas ações e Oferta. A legenda muda de texto sem mudar de altura (14 px
  no desktop; 29/43 px no celular) e a tabela não desloca.
- **Correção do ticket 123:** o `retangular` era horizontal a partir de 768 px.
  Na grade de três colunas do catálogo o cartão cai para ~292 px, o modelo
  quebrava letra a letra e a faixa da Oferta vazava do cartão (em 768 px a página
  chegava a `scrollWidth` 795). O formato passou a ser **uma coluna em todas as
  larguras**: 0 px de overflow em 320–1920, CTA sempre dentro do cartão
  (em 1024, borda direita do cartão 358 e do CTA 336) e o visual conferido em
  390/768/1024/1440.
- **Comparação:** slots com placa, custo, "Trocar" e "Remover", sem foto de
  produto (só o logo da loja); a matriz não tem CTA nem elemento comercial.
- **Assistente:** a leitura (topo 322) antecede os cartões (topo 1262 em 1440);
  os cartões `retrato` têm foto `lazy` com `alt` e `width`/`height`; hoje a
  seleção rende 1 cartão em 9.000/12.000.
- **Marca:** na home o clique volta a `scrollY = 0` e foca `#home-titulo`, sem
  `#` na URL; nas outras rotas navega para `/`; sem JS o `href="/"` navega.
- **`axe` (WCAG2A/WCAG2AA):** 0 violações em 1440 e 390 px nas quatro rotas. A
  única captura intermitente foi o H1 da home **durante** a animação de entrada
  (cor intermediária abaixo de AA por ~700 ms); no estado final o texto é
  `rgb(244,241,233)` sobre `rgb(8,42,69)` e a auditoria com movimento reduzido
  passa sem violação. Foi removido o `aria-label` proibido do parágrafo
  `.home-confianca` (o texto visível já nomeia a proveniência).
- **`impeccable detect`:** nenhuma categoria nova. O `radial-halo` apontado na
  home é a atmosfera do #113, documentada e mantida (lavagem radial fria e grão,
  sem as curvas removidas no fix de 2026-12-05); o `side-tab` é o marcador de
  linha analisada, anterior a este adendo.

**Desempenho (PSI fora de cota — 429):** Lighthouse local no mesmo preset,
comparando o commit anterior ao adendo (`66eae0d`) com o fechamento:

- **Mobile (3 execuções):** 96/96 no mediano; LCP 2.510 → 2.636 ms; CLS 0; TBT
  0–29,5 ms; bytes 274.382 → 317.965 (+43,6 KB, dos quais ~42 KB são a imagem
  AVIF do rodapé, `lazy`, pedida pelo produto em 2026-12-09) e 18 → 20
  requisições. A nota não caiu; o LCP móvel já era a imagem do hero antes do
  adendo.
- **Desktop (3 execuções):** 100/100; LCP 619 → 642 ms (faixa 619–627 antes e
  635–652 depois); CLS 0; TBT 0; bytes 313.413 → 373.272 (+59,9 KB: rodapé,
  foto do card do hero e logotipos da loja) e 18 → 23 requisições. Não há
  regressão de CLS; o custo novo é conteúdo visível e a imagem do rodapé.
- Nenhuma biblioteca, fonte, token ou JSON novo no cliente; nenhuma ilha nova;
  o catálogo e a comparação não baixam foto de produto.

**Checks:** `pnpm test` **931/931 (62 arquivos)**, `pnpm typecheck` OK,
`pnpm lint` 0 erros (72 warnings legados), `pnpm build` reproduz `data/build` e
`reports` byte a byte e `pnpm build:site` gera **2.434 páginas**.

**Documentação sincronizada neste commit:** `docs/adr/0027-selecao-de-vitrines-e-cartao-do-hero.md`
(novo), nota de 2026-12-06 no ADR-0026 (vitrine curada e carrossel ainda
proibido) e no ADR-0010 (verificação no script, Ofertas site-only), `DESIGN.md`
(`retangular` em uma coluna, catálogo e Don'ts), `CONTEXT.md`
(formato `retangular`), `docs/agents/architecture.md` (imagem de fundo do
rodapé), `README.md` (já sincronizado nos tickets anteriores), esta spec e
`docs/agents/project-state.md`. Tickets **#117–#124** com `Status: done`.
