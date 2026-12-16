# Fase 14 — Cartões, catálogo e slider

**Status:** ready-for-agent (grill e protótipo fechados em 2026-12-14)
**Escopo:** os cartões de Aparelho (home, hero, catálogo, comparação e Assistente), a vitrine e a tabela de `/aparelhos/`, a pesquisa avançada, a paleta da Classe e o slider do hero. O resto do site continua como a Fase 13 entregou.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase14.md`, tickets **#125–#133** (a Fase 13 fechou em #124).
**ADR:** nenhum novo. As decisões mudam apresentação, não arquitetura; ficam neste documento.
**Protótipo:** descartável. A rota `/prototipo-fase14` saiu do site no fechamento do grill; o arquivo da última rodada fica em `.scratch/prototipo-fase14/rodada4.astro`, fora do build.

---

## Decisões do grill

As cinco escolhas de superfície vieram do usuário em 2026-12-14, depois de duas rodadas de protótipo.

### Aparelhos em destaque (home)

- **Formato C compacto com o fundo cinza da opção A:** foto quadrada de 84 px à esquerda, marca e modelo ao lado, placa de quatro dados em 2×2, dois botões secundários e a faixa de oferta no pé.
- **4 cartões por linha a partir de 1024 px**, 2 entre 640 e 1023 px, 1 abaixo disso. Para isso a seleção passa a aceitar **até 4** ids por capacidade.
- Cartão com **teto de 20 rem**, centralizado na célula da grade: em 1920 px o cartão não estica. O cartão do hero continua com 22 rem e não muda de tamanho.

### Catálogo `/aparelhos/`

- **Formato B:** cabeçalho com marca e modelo, faixa de três dados separada por hairline e o tipo no pé. **Sem foto.**
- **4 cartões por linha a partir de 1024 px**, 2 entre 640 e 1023 px, 1 abaixo disso; seleção com **até 4** ids. Teto de 20 rem, como na home.

### Tabela da pesquisa

- **Opção A, hairline densa**, com **cabeçalho cinza** (`--mineral` a 60% sobre `--giz`).
- A **coluna "Análise" sai**: nem `<col>`, nem `<th>`, nem célula, nem `SeloAnalise`, nem `temAnalises`.
- O Aparelho analisado continua marcado **só pela linha**: fundo `--foco` a 7% e barra de 3 px à esquerda. Nada muda na largura das outras colunas.

### Marca e modelo no cartão

- **Com o logo da marca** (a preferência do usuário), com um ajuste: o SVG não pode pesar mais que o outro. O tamanho é **normalizado por área**, não por altura — o alvo é o peso óptico do logo da Midea e da Elgin.
- **Sem o logo**, a marca aparece em texto com mais peso que o modelo: 0,86–0,92 rem, peso 700, `letter-spacing` de 0,06 em, caixa alta, `--tinta`; o modelo fica em 0,8–0,86 rem, peso 500, `--grafite`.
- O item **Tipo** mostra **"Split"**, não "Split Hi-Wall". O dado bruto não muda: é regra de exibição do cartão.

### Faixa de oferta (escolha V1)

- **A loja sai de dentro do botão** e fica no canto esquerdo da faixa; o **"Ver oferta" fica no canto oposto**. Isso resolve o problema do badge preto da Amazon sobre fundo escuro.
- O badge da loja é **clicável** e leva ao mesmo destino do "Ver oferta", com rótulo próprio e o marcador de afiliado.
- **Hover do "Ver oferta": azul-frio `#0e6b8a` com texto branco** (6:1). Os botões "Ver análise" e "Ver ficha" continuam cinzas no hover, então o link de compra se separa sem ícone.
- O símbolo de etiqueta do projeto (em `CartaoAparelho`) **não entra** na V1: só o texto e a seta. A etiqueta fica descartada para não pesar.

### Slider do hero

- **Opção B:** régua **pontilhada** de 3 px, preenchimento em gradiente `--brisa` → `--azul-frio`, **alça vertical** de 16 × 34 px com borda de 2 px em `--azul-frio`, interior em `--brisa` (como os chips de sol) e o **valor numa pílula** `--azul-frio` com texto branco em mono (levemente maior: `--texto-pequeno`, altura mínima de 28 px).
- Nenhum texto, rótulo ou figura novos. Os limites (8–60 m²) e o cálculo continuam iguais.

### Pesquisa avançada

- As **seis faixas** de capacidade saem. Os chips passam a ser as **seis capacidades curadas** de `filtros.json`: 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h.
- O `<select>` de capacidade exata continua com **todas** as capacidades da base, com "Todas as capacidades" como opção vazia. Quem não está nas seis chega por ali.
- O botão "Pesquisa avançada" deixa de ficar desalinhado do campo "marca, modelo ou tipo": os dois têm a mesma altura e a mesma linha de base.

### Cores da Classe

- Sai o verde apagado de `tokens.css` (`--classe-b: #467536`) e entra a paleta curada de `filtros.json`: A `#16a34a`, B `#2563eb`, C `#bf9500`, D `#f97b00`, E e F `#dc2626`.
- A etiqueta passa a ter **fundo com a cor da Classe a 10%** sobre giz, **borda de 2 px** e **letra na variante forte** da cor (65% da cor + 35% de `--tinta`): A `#12753C`, B `#1C4BA5`, C `#806C0C`, D `#A55B0C`, E/F `#932425`.
- Razões medidas letra/fundo: A 5,08 · B 6,92 · C 4,64 · D 4,57 · E/F 7,04 — todas acima de 4,5:1. Com a hex cheia da Classe como letra, nenhum par passaria (A 2,90 · B 4,43 · C 2,51 · D 2,38 · E/F 4,08).

### Correção de dados

- Dois registros têm descrição no lugar do modelo: `BADAN` (linha 4296) e `DG IMPORTS`, com "#02- DG ? AL-36/DR". A correção entra por **exceção manual** em `data/excecoes-manuais.jsonl`, com `motivo` e `fonte`, e os artefatos derivados são regerados no mesmo commit.

### O que fica de fora do escopo

- Espaçamento, ritmo e layout geral das páginas. Só mudam cartão, tabela, pesquisa avançada e slider.
- Novos textos, novas figuras e novas fotos.
- O tamanho do cartão do hero (continua 22 rem).

---

## Problem Statement

Quem chega pelo hero precisa de um primeiro número, e o site entrega. Quando passa a comparar, o produto trava:

1. **O slider não parece um instrumento.** A alça é a nativa do navegador, o trilho é uma linha contínua e o valor mora num texto solto. O controle mais usado da primeira tela é o menos desenhado.
2. **A vitrine da home desperdiça a linha.** Três cartões num espaço de quatro deixam um vão à direita; os cartões, baixos e largos, gastam altura com ar e não com dado.
3. **O catálogo pesa.** Os cartões da vitrine de `/aparelhos/` repetem o peso de um cartão de detalhe numa lista que é para varrer rápido: mesmo com o cartão retangular, quatro por linha não cabem e a leitura fica lenta.
4. **A marca e o modelo brigam.** O logo da marca, quando existe, entra com `height: 22px`, e a Samsung (880×150) fica com o dobro da área da Midea (920×340). O modelo, que é o que se compara, às vezes é o texto menor.
5. **O botão de oferta esconde a loja.** Com o logo da loja dentro do botão escuro, o badge da Amazon (wordmark branco) se perde e o botão vira um bloco sem informação.
6. **A tabela tem uma coluna que não serve para comparar.** "Análise" existe para marcar poucas linhas e ocupa uma coluna inteira; o cabeçalho é branco, no mesmo tom das linhas.
7. **A pesquisa avançada parece quebrada.** O botão não alinha com o campo de busca, e as faixas de capacidade escondem os números que as pessoas realmente digitam.
8. **A Classe é ilegível à distância.** O verde de `--classe-b` e os tons atuais não formam uma escala; a letra não salta na tabela nem no cartão.
9. **Dois aparelhos têm descrição no lugar do modelo**, e um deles tem um caractere `?` no meio. Isso aparece na tabela, na ficha e na comparação.

## Solution

Uma fase de acabamento, sem mudar o que o site faz:

- O **slider do hero** vira régua de instrumento: pontilhado, alça vertical e valor em pílula.
- **Aparelhos em destaque** passa a ter **quatro cartões iguais por linha** a partir de 1024 px, no formato compacto com fundo cinza, com a seleção aceitando quatro ids por capacidade.
- O **catálogo** ganha cartões **menores, sem foto, quatro por linha**, com marca e modelo à esquerda do cabeçalho e capacidade, IDRS e Classe na faixa.
- O **cartão de Aparelho** normaliza o logo da marca por **área óptica**, mostra **"Split"** no Tipo e move a **loja para fora do botão**, no canto oposto ao "Ver oferta", com badge clicável.
- A **tabela** perde a coluna "Análise", ganha **cabeçalho cinza** e fica com a linha destacada como única marca.
- A **pesquisa avançada** troca as faixas por **seis capacidades exatas** e alinha o botão ao campo.
- A **paleta da Classe** passa a ser a curada, vibrante, com texto escolhido por contraste.
- **Dois modelos errados** são corrigidos por exceção manual.

## User Stories

1. Como visitante na primeira tela, quero arrastar uma alça que parece um controle, para saber que o número ao lado é o resultado do meu gesto.
2. Como visitante, quero ver o valor em pílula mudando enquanto arrasto, para não procurar o número na página.
3. Como visitante no celular, quero que o slider continue respondendo ao toque e ao teclado, para não perder a interação no dedo.
4. Como visitante em movimento reduzido, quero que a régua não anime nada, para não sofrer com efeito indesejado.
5. Como visitante da home, quero ver quatro aparelhos por linha, para comparar mais de uma vez sem rolar.
6. Como visitante da home, quero cartões do mesmo tamanho, para a linha parecer uma grade e não um acidente.
7. Como visitante em tela larga, quero que os cartões parem de crescer em 20 rem, para o texto não ficar longe do rótulo.
8. Como editor, quero escolher quatro aparelhos por capacidade no `pnpm selecao`, para montar uma linha completa.
9. Como editor, quero um aviso claro quando passar de quatro, para não descobrir o limite no build.
10. Como visitante do catálogo, quero cartões baixos e sem foto, para varrer muitos modelos rápido.
11. Como visitante do catálogo, quero marca e modelo à esquerda, para reconhecer o aparelho antes de ler número.
12. Como visitante do catálogo, quero capacidade, IDRS e Classe na mesma faixa, para comparar na horizontal.
13. Como visitante do catálogo, quero quatro cartões por linha no desktop, para ver mais opções sem rolar.
14. Como visitante no celular, quero um cartão por linha, para os dados não ficarem apertados.
15. Como visitante, quero reconhecer a marca pelo desenho, para achar a Samsung ou a LG sem ler.
16. Como visitante, quero que os desenhos das marcas tenham o mesmo peso, para nenhuma parecer mais importante que a outra.
17. Como visitante, quero a marca em texto forte quando não há desenho, para continuar achando o fabricante.
18. Como visitante, quero o modelo legível mesmo sem logo, para comparar códigos parecidos.
19. Como visitante, quero o item Tipo dizendo "Split", para não ler "Hi-Wall" em todo cartão.
20. Como visitante, quero saber em qual loja a oferta está, para decidir antes de clicar.
21. Como visitante, quero poder clicar no badge da loja também, para não precisar acertar o botão.
22. Como visitante, quero que o botão de oferta mude de cor no hover, para saber que ele é uma ação de compra.
23. Como visitante, quero que o badge da Amazon continue visível, para reconhecer a loja no fundo claro.
24. Como visitante da tabela, quero uma coluna a menos, para ver as colunas de dados sem rolar.
25. Como visitante da tabela, quero o cabeçalho em cinza, para separar título de linha.
26. Como visitante da tabela, quero a linha analisada marcada pelo fundo e pela barra, para achar a Análise sem uma coluna.
27. Como visitante, quero as letras da Classe em cores distintas, para ler a escala de relance.
28. Como visitante com baixa visão, quero a letra da Classe legível sobre a cor, para não perder a informação.
29. Como visitante da pesquisa avançada, quero escolher 12.000 ou 18.000 direto, para achar o que já sei que quero.
30. Como visitante, quero um botão alinhado ao campo de busca, para a barra parecer uma peça só.
31. Como visitante com link antigo, quero que os filtros de faixa continuem funcionando, para o endereço salvo não quebrar.
32. Como visitante do catálogo, quero ver "Todas as capacidades" no select, para limpar a escolha.
33. Como visitante da ficha, quero o modelo certo, para identificar o aparelho na etiqueta da loja.
34. Como visitante da comparação, quero o modelo certo, para não comparar descrições.
35. Como visitante com leitor de tela, quero dois links de oferta com nomes diferentes, para saber que levam ao mesmo lugar.
36. Como visitante com teclado, quero foco visível no badge e no botão, para navegar sem mouse.
37. Como mantenedor, quero um teste que prove que dois logos de proporções diferentes ocupam a mesma área, para o ajuste não regredir.
38. Como mantenedor, quero um teste que prove que a coluna "Análise" não volta, para não reintroduzir a coluna.
39. Como mantenedor, quero um teste que recuse modelo com descrição de exportação, para o problema não voltar na próxima base.
40. Como mantenedor, quero `DESIGN.md` sincronizado no mesmo commit, para o próximo ticket não ler uma regra velha.

## Implementation Decisions

### 1. Um só vocabulário de Classe

- Os tokens `--classe-a` … `--classe-f` passam a ser os valores curados de `filtros.json`. `filtros.json` continua a fonte dos chips, e o token é a fonte do desenho.
- A etiqueta de Classe deriva de uma regra única de `[data-classe]`: `--classe-X-lavado` (10% da cor sobre giz) no fundo, `--classe-X-forte` (65% da cor + 35% de `--tinta`) na borda de 2 px e na letra. Tabela e ficha renderizam o primitivo; o chip aceso do catálogo consome a mesma regra.
- Nenhum consumidor escolhe cor de Classe por conta própria.

### 2. Cartão de Aparelho compartilhado

- Um só componente e uma só folha de estilo continuam valendo para Astro e React. O que muda é o desenho, não a divisão.
- O logo da marca recebe **largura e altura calculadas pela área**: `largura = √(A · r)` e `altura = √(A / r)`, com `r` = proporção do `viewBox` e `A` a área-alvo. Alvos: **1320 px²** no cartão com foto e **900 px²** no catálogo. Os valores saem inteiros.
- A normalização é **função pura** e mora junto do mapa de marcas: a lista de marcas é fechada, então o cálculo pode rodar no build. O componente não decide tamanho à mão.
- Quando não há SVG, o cartão cai no texto da marca, com a hierarquia acima do modelo.
- O item Tipo renderiza "Split" quando o dado começa com "Split". Regra de exibição, no módulo de formatação do cartão, não no dado.
- A faixa de oferta passa a ser **dois links para o mesmo destino**: o badge da loja (com rótulo próprio, o marcador de afiliado e os mesmos atributos `rel`) e o botão "Ver oferta". O badge não é decorativo e não é um botão dentro de link.
- O hover do botão usa `--azul-frio` com texto branco. O foco visível continua o do sistema.

### 3. Vitrines e limites

- `LIMITE_DESTAQUES` e `LIMITE_CATALOGO` vão de 3 para **4**, com o menu do `pnpm selecao` dizendo "até 4" e o aviso de limite barrando o quinto.
- A grade é a mesma nas duas superfícies: **4 / 2 / 1** colunas em ≥1024, 640–1023 e <640 px, com teto de 20 rem por cartão e cartão centralizado na célula.
- A vitrine da home mantém foto; a do catálogo não tem foto e não tem quadro reservado.
- Nenhuma das duas entra na contagem, na ordenação ou na paginação.

### 4. Tabela

- A coluna "Análise" sai por inteiro: o `<col>`, o `<th>`, a célula, o componente do selo e a condição que a ligava.
- O mapa `id → Análise` continua, porque a linha destacada e o "Ver análise" dependem dele.
- O cabeçalho ganha fundo `--mineral` a 60% sobre `--giz`, com a hairline inferior que já existe.
- A linha analisada mantém fundo `--foco` a 7% e a barra interna de 3 px. Nada de selo, ícone ou coluna.

### 5. Pesquisa avançada

- O campo de capacidade recebe as **seis capacidades curadas** como chips, e o `<select>` mantém todas as capacidades da base com "Todas as capacidades" vazio.
- Chip de capacidade grava `btu` direto; escolher o select limpa o chip, e vice-versa. O estado continua exclusivo.
- As chaves `btuMin`/`btuMax` **continuam sendo lidas** na URL, para um link antigo filtrar como antes; nenhum controle novo as produz.
- O módulo de faixas deixa de ser usado pela interface. Se nada mais o consumir, ele e o teste dele saem; o resumo de filtros passa a ler `btu`.
- O botão "Pesquisa avançada" e o campo entram na mesma linha da barra, com a mesma altura de controle e alinhamento central. O painel abre abaixo, sem deslocar a grade.

### 6. Slider do hero

- O `input[type="range"]` continua nativo e acessível (teclado, toque; nome acessível pelo `<label for>`, sem `aria-label` redundante). Só o desenho muda: trilho pontilhado em `::before`, preenchimento em elemento próprio e alça vertical nos pseudo-elementos do polegar em WebKit e Firefox.
- O preenchimento acompanha o valor por `width` calculado no componente a partir do mesmo ponto central da alça (8 px + fração × (100% − 16 px)), como hoje; o pontilhado do trilho fica por baixo, visível só no trecho não preenchido.
- O valor em pílula é o mesmo texto que já existe, só com moldura. Nenhum rótulo novo.
- Em `prefers-reduced-motion` nada anima.

### 7. Exceções de modelo

- As duas correções entram como linhas de `data/excecoes-manuais.jsonl`, no formato que já existe (`versao`, `linha`, `campo`, `valor`, `motivo`, `fonte`), e os artefatos derivados são regerados com `pnpm build`.
- O valor corrigido vem da própria linha do INMETRO; quando a linha não traz modelo, o campo recebe o texto que a fonte sustenta, e o `motivo` diz isso.
- Nenhum artefato de `data/build/` é editado à mão.

### 8. Documentação

- `DESIGN.md` recebe, no mesmo commit de cada ticket: as cores de Classe com a regra de contraste, o slider, o cartão compacto, a faixa de oferta, a tabela sem Análise e a tabela de breakpoints da vitrine.
- `architecture.md` recebe a nota da normalização por área e a saída da coluna "Análise".
- `CONTEXT.md` recebe "Área óptica do logo" e revisa "Aparelho analisado" (a marcação agora é só a linha).

## Testing Decisions

Um bom teste aqui olha o que o visitante recebe, não como o CSS foi escrito: HTML publicado, classes de estado e atributos de link. Nada de comparar cor computada em jsdom.

- **Build do site (seam mais alto já existente):** o cartão renderizado por Astro e por React. Conferir: mesmo HTML nas duas implementações; `Tipo` dizendo "Split"; dois links de oferta com o mesmo `href`, `rel` de afiliado e nomes acessíveis distintos; marca em texto quando não há SVG.
- **Função pura da área óptica:** dois logos de proporções opostas (Samsung 880×150 e Midea 920×340) com áreas iguais dentro de 1 px². Teste de unidade, no padrão de `marcas.test.ts`.
- **`selecao.test.ts`:** limite 4 nos dois lugares, o quinto id barrado com mensagem, e o menu do script anunciando "até 4".
- **`consulta.test.tsx`:** ausência de `<th>` e de `<col>` de Análise; presença da classe de destaque na linha analisada; chips de capacidade iguais às seis curadas; select com todas as capacidades e "Todas as capacidades"; URL antiga com `btuMin`/`btuMax` ainda filtrando.
- **Pipeline:** os dois registros com o modelo corrigido no artefato publicado e uma verificação de que nenhum modelo publicado contém "Ar Condicionado (Air Conditioner)".
- **Navegador real:** 320, 390, 768, 1024, 1440 e 1920 px; 4/2/1 colunas nas duas vitrines; `scrollWidth === innerWidth`; foco visível nos dois links de oferta; slider operando por teclado e por toque.
- Os testes de faixas de capacidade são removidos **junto** com o módulo, no mesmo commit; nenhum teste fica sem sujeito.

## Out of Scope

- Espaçamento, ritmo, largura de coluna e ordem das seções de qualquer página.
- Textos, fotos, figuras e ícones novos.
- Tamanho do cartão do hero (22 rem) e a régua do hero.
- Preço, desconto, urgência ou qualquer sinal de promoção na oferta.
- Nova Análise, nova Oferta, nova marca com SVG.
- Mudança no cálculo do Assistente, no IDRS, na Classe ou na consulta.
- `data/build/` e `reports/` editados à mão.

## Further Notes

- O protótipo fechou em 1280 px de largura; o celular fica para o QA do ticket #133.
- A área óptica normaliza a **caixa**, não a tinta: o logo da LG tem um círculo cheio e continua parecendo um pouco mais pesado. Se incomodar no QA, a saída é reduzir só a LG, não voltar à altura fixa.
- O hover azul-frio é a única cor de ação do cartão. Se algum dia entrar um segundo CTA colorido, um dos dois perde a cor.
- Duplicar o link de oferta é uma escolha de produto: dois alvos para o mesmo destino são aceitáveis desde que cada um tenha nome próprio; nunca aninhar um no outro.
