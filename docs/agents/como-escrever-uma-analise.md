# Como escrever uma Análise

Guia normativo para produzir uma **Análise** editorial (`/analises/<slug>/`) sobre um único Aparelho. Qualquer modelo (humano ou agente) deve seguir este documento ao criar ou reescrever uma Análise.

## O que é uma Análise

Per `CONTEXT.md`, uma Análise é texto editorial sobre **um** Aparelho, publicado numa seção própria e separado dos dados técnicos. Pode trazer números próprios (não são Valores oficiais); a ficha do Aparelho continua sendo a fonte oficial.

Per `ADR-0015`, a Análise é editorial: pode arredondar, comparar e afirmar números próprios, sem reproduzir a ficha e sem aviso de que não são Valores oficiais. Preço não é afirmado no texto — quem mostra preço é a loja, pelo CTA da Oferta.

O ciclo é aditivo: uma Análise nunca é apagada. Se o Aparelho sair da tabela, a página continua no ar em estado degradado (aviso, sem bloco de dados, sem CTA).

## Onde fica

- Arquivo: `apps/site/src/content/analises/<slug>.mdx` (um MDX por Análise)
- Template da página: `apps/site/src/pages/analises/[slug].astro` — já monta banner de transparência, cartões do topo e do fim, CTA do Assistente, seção de dados oficiais e JSON-LD
- Validador de contrato: `apps/site/src/lib/analises.ts` (`validarAnalises`, `montarAnalises`)
- Modelos de dossiê e corpo: `docs/templates/dossie.json.template` e `docs/templates/corpo.md.template`

## Fluxo de criação (`local/` + `pnpm selecao`)

O caminho recomendado é o **Nova Análise** do `pnpm selecao`, que roda em `local/` na raiz do repositório (fora do git, exceto `local/.gitkeep`) ou numa pasta explícita:

1. O script pergunta, em etapas separadas, os links do produto para a pesquisa (um ou mais, separados por vírgula ou ponto e vírgula; com ou sem `https://`) e o link de afiliado do Mercado Livre ou da Amazon — que costuma ser diferente do link da loja; o script não tenta reconhecê-lo entre os links: você informa na própria pergunta — e grava `local/briefing.md` com links normalizados, data e orientação ao agente, incluindo analisar cada link a fundo, vasculhando a página atrás das especificações e confirmando cada número com a fabricante e o INMETRO.
2. O agente (humano ou IA) lê o briefing e gera `local/dossie.json` e `local/corpo.md` seguindo este guia e os dois templates.
3. O script valida o contrato antes de gravar: `imagens` com `arquivo`, `secao`, `alt`, `legenda?` e `prompt` completo (mínimo e resolução/proporção abaixo); abertura em `secao: "Abertura"`; cada `{{imagem:arquivo.webp}}` sozinho na linha e sob o H2 declarado em `secao`; exatamente um `{{oferta}}` entre a primeira e a última seção; título com terminação própria (regra abaixo). Frases de instrução copiadas do template são recusadas com a linha no erro; comentários HTML são ignorados.
4. Depois de montar o corpo, o script emite avisos de qualidade estrutural (sem bloquear a gravação, mas para revisar antes de publicar): menos de 5 seções H2, H2 repetido, parágrafo repetido entre seções e falta de Veredito ou da linha `Fontes:`.
5. Roda a checklist de imagens uma por vez: presente segue; ausente espera o arquivo + Enter; `p` pula só a figura do corpo (a abertura não pode ser pulada) e remove o placeholder, a figura, o import e a cópia, sem deixar resíduo no MDX.
6. Mostra o resumo, confirma, grava MDX + imagens + Oferta em `ofertas.json`, valida o contrato local e pergunta se apaga os arquivos de `local/` (padrão **não**; `s`/`sim` apaga tudo, menos o `.gitkeep`).

O script **não chama LLM nem API**, não faz rede e não inventa texto, preço, dado ou imagem: ele valida, copia e monta o que o agente escreveu. A gravação só acontece depois da confirmação.

## Frontmatter (obrigatório)

```mdx
---
aparelhoId: ap-<12 hex>
slug: <slug-unico-sem-barras>
titulo: "<H1 editorial>"
descricao: "<meta description / resumo>"
data: 2026-11-06
imagem: analises/<pasta>/abertura.webp   # opcional
imagemAlt: "<alt obrigatório se houver imagem>"  # obrigatório quando há imagem
---
```

Regras:
- `aparelhoId`: obtido com `pnpm aparelho:buscar "<termo>"` (lê `data/build/`, rode `pnpm build` antes se desatualizado). Formato `ap-<12 hex>`. Um id bem formado que não está na base servida não falha o build: é o estado Ausente (página degradada).
- `slug`: vira a URL `/analises/<slug>/`. Deve ser único, sem `/`.
- `data`: `YYYY-MM-DD`. Ordena as análises da mais recente para a mais antiga.
- `imagem`: caminho relativo a `src/assets`. Opcional; se houver, `imagemAlt` é obrigatório.
- O script grava `imagem` e `imagemAlt` a partir da abertura declarada em `imagens`. O MDX não traz campo de foco de imagem: `foco` não faz parte do fluxo novo de criação e é recusado no `dossie.json`.

## Imagens

- No dossiê (`local/` ou pasta explícita), cada imagem é `.webp` e entra em `imagens` no `dossie.json` com `arquivo`, `secao`, `alt`, `legenda?` e `prompt`. A abertura usa `secao: "Abertura"` e o mesmo `arquivo` de `imagem`; o `alt` da abertura é igual ao `imagemAlt`.
- **`prompt` é um pedido completo de geração**, não uma legenda curta: mínimo de **80 caracteres** e obrigatório informar a **resolução ou a proporção ideal**. Descreva assunto e modelo exato, ângulo, composição, iluminação, fundo, estilo e restrições (sem texto ou logotipo inventado, sem marca-d'água). Exemplos: “proporção 3:2, resolução ideal 1800×1200 px, arquivo WebP” ou “16:9, 1920×1080 px”. As Análises publicadas usam imagens entre 1376 e 2736 px de largura, com proporções variadas (~1,5–2,2:1); prompts curtos ou sem resolução/proporção são recusados antes da checklist.
- Só os arquivos listados em `imagens` são copiados para `src/assets/analises/<slug>/`; imagem declarada e não usada no corpo gera aviso e não é copiada. Arquivo fora da lista é ignorado.
- A abertura **não** entra no `corpo.md`: o script a coloca no topo do artigo.
- As outras figuras entram no `corpo.md` pelo placeholder `{{imagem:arquivo.webp}}`, numa linha sozinha, sob o H2 cujo texto está em `secao`. O placeholder inline no meio do parágrafo, apontando a abertura, fora de uma seção H2 ou em seção diferente da declarada é recusado.
- Se a figura do corpo estiver ausente na checklist, `p` a pula: o placeholder sai do corpo, a figura e o import não são montados, o arquivo não entra em `copias` e a validação final passa sem ele. A abertura é obrigatória e não pode ser pulada.
- No MDX gerado, cada figura vira `<figure class="analise-figura">` com o componente `Image` do Astro (`astro:assets`), `widths={[480, 720, 1080, 1440]}`, `sizes="(min-width: 68rem) 60rem, 100vw"`, `loading="eager"` na abertura e `lazy` nas demais, e `<figcaption>` quando houver `legenda`.
- A checklist do wizard mostra nome, seção, descrição e prompt, uma imagem por vez.

## Títulos

O título é o H1 da Análise e também a chave social. Ele deve ter personalidade, estar ligado ao aparelho (marca, modelo, capacidade ou um traço real do produto) e não usar fórmula pronta.

- **Saia da fórmula "vale a pena?":** não use "Vale a pena?" nem uma pergunta pronta como título nem como H2 de abertura. A pergunta pode ser respondida no lead, com palavras próprias, sem virar molde.
- **Exemplos de títulos variados** (troque pelos dados reais do Aparelho):
  - `Marca Modelo 9.000 BTUs: ar para o quarto pequeno com 220 V`
  - `Marca Modelo 12.000 BTUs: o IDRS alto explicado em três números`
  - `Marca Modelo 24.000 BTUs: capacidade de sala grande sem vento direto no sofá`
  - `Marca Modelo 18.000 BTUs: o split que seca o quarto sem barulho`
- **Regra de terminação repetida:** o script bloqueia um título novo cuja terminação normalizada (sem caixa, acentos nem pontuação) de **2 ou mais palavras** coincida com a de outra Análise publicada, nomeando a Análise em conflito. As duas Análises já publicadas mantêm os títulos atuais; a regra vale para título novo. Por isso, não termine um título novo com "vale a pena" — dê a ele uma terminação própria.
- O slug acompanha o título sem a fórmula: minúsculas, números e hífens simples (ex.: `marca-modelo-12000-analise`).

## Estrutura do corpo: núcleo fixo + 3 a 6 seções variáveis

Toda Análise tem um **núcleo fixo** (o que o leitor sempre encontra) e **3 a 6 seções variáveis** escolhidas conforme o aparelho e o que a decisão de compra pede. Não copie a sequência de H2 de outra Análise publicada: cada aparelho tem seu próprio ângulo e suas próprias seções.

### Padrão de qualidade (as duas referências publicadas)

As Análises `lg-dual-inverter-ai-voice-9000-analise` e `samsung-windfree-ai-pro-12000-analise` são o piso de porte e estrutura: cerca de **2.300 a 3.500 palavras** de prosa editorial própria, **10 a 15 seções H2** (incluindo “Perguntas rápidas” com H3 e “Veredito”), **tabela comparativa INMETRO × fabricante** em HTML dentro de `<section class="analise-tabela" tabindex="0" aria-label="...">`, bullets para recursos, links para a ficha (`/aparelhos/<aparelhoId>/`) e para a lista da capacidade (`/aparelhos/?btu=<capacidade>`) no veredito, e a linha `Fontes:` com página oficial, registro INMETRO e data ao final. Use H3 quando um recurso ou pergunta precisa de mais espaço.

O corpo é escrito do zero para **este** aparelho, com os dados reais consultados. É proibido copiar frases, exemplos ou instruções de `docs/templates/corpo.md.template` (o texto do template é só orientação em comentário HTML; comentários são ignorados pelo script, mas não devem virar prosa). Não repita H2, nem a mesma prosa em duas seções. O wizard recusa frases de instrução do template e avisa sobre H2/parágrafo repetido, menos de 5 seções H2 e falta de Veredito ou `Fontes:`.

### Núcleo fixo

1. **Resposta direta no lead** — o primeiro H2 responde à pergunta de compra em linguagem direta: para quem faz sentido, para quem não faz e quais condições pesam (tensão, ciclo, capacidade, consumo). Sem a fórmula "vale a pena?" no título nem no H2.
2. **O que os dados oficiais mostram** — os números do INMETRO: consumo anual, IDRS, Classe, Registro, código do modelo e divergências relevantes entre loja e registro (fase, tensão, capacidade). Dado oficial, alegação de fabricante e estimativa editorial ficam separados; compare INMETRO × fabricante numa tabela quando houver os dois lados.
3. **Veredito** — para quem faz sentido, para quem não faz e o próximo passo, com links markdown para a ficha técnica do modelo e para a lista de aparelhos da capacidade.
4. **Fontes** — linha final `Fontes:` com a página oficial consultada e a data, o Registro INMETRO e a Versão da tabela. Pode ficar no fim do Veredito, como nas referências.

### Seções variáveis (3 a 6)

Escolha de 3 a 6 entre os temas que realmente pesam para aquele aparelho, na ordem que a leitura pede. Exemplos de temas (não é uma lista fixa nem obrigatória, e a ordem muda de Análise para Análise):

- o recurso que define o produto (fluxo de ar, filtro, modo de energia, tecnologia do compressor);
- consumo e energia com conta aberta (kWh × tarifa, consumo por 1.000 BTU/h);
- conectividade e automação, com ressalvas de conta e compatibilidade;
- durabilidade, proteção e qualidade do ar;
- pontos de atenção antes de comprar;
- perguntas rápidas (FAQ) com respostas diretas em H3.

Escreva uma seção por ideia que pesa na decisão, com figura e legenda quando houver imagem. Não repita a sequência de H2 de outra Análise e não repita parágrafos entre seções: se uma Análise já segue "WindFree → conectividade → durabilidade", a próxima pode seguir "dados oficiais → consumo → instalação 220 V → pontos de atenção", por exemplo.

### Marcador da Oferta do meio (`{{oferta}}`)

- No `corpo.md`, exatamente **um** marcador `{{oferta}}`, sozinho na linha, entre a primeira e a última seção (pelo menos um H2 antes e um depois). Ele fica no meio do corpo.
- Se faltar, o script insere no ponto médio dos H2 com aviso; mais de um marcador ou fora do meio é erro.
- No MDX, o marcador vira a chamada `<OfertaMeio aparelhoId="..." />`. Não escreva cartões de Oferta nem CTA à mão no corpo.

## O que o template já monta (não repita no MDX)

- Banner de transparência (links de afiliado / aviso de comissão)
- Cartão do topo: Oferta quando houver, senão ficha técnica, senão tabela
- CTA do Assistente ("Calcular os BTUs do meu ambiente"), logo depois do corpo
- Seção "Dados oficiais do INMETRO" (quando o Aparelho está na base)
- Cartão do fim: Oferta ("Onde comprar") quando houver, mais "Continue a pesquisa" (ficha técnica e links da tabela por capacidade)
- JSON-LD de `Article`

A Oferta do meio é a única peça comercial que vem do corpo, pelo marcador `{{oferta}}` (ou `<OfertaMeio />` no MDX). As três Ofertas da página (topo, meio e fim) usam o cartão mineral e os mesmos rótulos e logos.

## Convenções de afiliado e Oferta

Per `CONTEXT.md` (entidade **Oferta**):
- Rótulo: **"Ver oferta"** — nunca "Ver preço", "Comprar", "Ver preço e comprar" (o site não exibe preço).
- Sem nome de loja em texto: o badge com o logotipo oficial (Mercado Livre, Amazon) identifica a loja e o aviso **"link de afiliado"** fica no `title` do logo e no nome acessível do link — nunca como texto visível do cartão.
- Divulgação em dois níveis: junto do link (tooltip e nome acessível) e institucional (banner de transparência da Análise, Termos de Uso e bloco "Transparência com o Leitor" do rodapé de todas as páginas).
- O CTA fica na ficha, na Análise, nos destaques da home e no cartão do modelo na Comparação — **nunca na matriz de atributos**.
- Não prometer preço, desconto, economia ou prazo no texto editorial.

## Regras editoriais de integridade

- Identificar percentuais de economia e desempenho como alegações da fabricante, nunca como resultado de teste independente.
- Não declarar que o produto foi testado pela equipe se não houve teste real.
- Não afirmar que é o "melhor da categoria" sem comparação documentada com concorrentes equivalentes.
- Não atribuir ao modelo recursos que o fabricante restringe a outro SKU (ex.: Dry Comfort, Freeze Wash).
- Citar o código exato do modelo para evitar misturar versões.
- Não apresentar avaliações agrupadas como se fossem exclusivas desta capacidade.
- Ao falar de economia, explicar que o resultado real depende do ambiente, instalação, temperatura configurada e padrão de uso.
- Ao falar de dimensionamento, não recomendar a capacidade apenas pela metragem sem considerar carga térmica.
- Separar claramente dados oficiais, análise editorial e experiência prática.

## Skills a usar (não precisa decidir cada vez)

O `.agents/skills/` já tem as skills certas para cada etapa de uma Análise. Use este atalho em vez de escolher manualmente:

| Etapa da Análise | Skill | Para quê |
|---|---|---|
| Estratégia de conteúdo e estrutura | `content-strategy` | Definir o ângulo editorial, a hierarquia de informações e o que o comprador precisa saber para decidir. |
| Reescrita do corpo | `copywriting` | Escrever com voz própria, CTA natural, prova social, sem superlativo vazio. |
| Otimização para busca e IA | `seo-audit` | Verificar intenção de busca, entidades, FAQ, metadados, JSON-LD e legibilidade para LLM. |
| Polimento final | `humanizer` | Remover tom robótico e frases feitas, manter fluência brasileira, evitar "não é X, é Y" e listas forçadas. |
| Revisão de qualidade | `impeccable` | Detectar problemas de UX, acessibilidade, contraste, foco, alvos de toque e polimento da página publicada. |
| Descobrir outras skills | `find-skills` | Localizar e instalar skills adicionais quando precisar de uma capacidade que não esteja nesta lista. |
| Forma dos textos | `writing-shape`, `writing-beats`, `writing-fragments` | Ritmo, parágrafos curtos, fragmentos úteis e variação de frase para leitura fácil. |

**Não precisa ficar escrevendo qual skill usar:** este guia já mapeia cada etapa. Quando for criar ou reescrever uma Análise, comece pela `content-strategy`, escreva com `copywriting`, revise com `humanizer`, audite com `seo-audit` e confira o resultado publicado com `impeccable`.

> Para descobrir skills adicionais que não estão nesta lista, use a skill `find-skills` ou liste o diretório `.agents/skills/`. As skills acima são as que se aplicam a Análises editoriais.

## Técnicas de copywriting para Análise

Escreva para o possível comprador, não para a fabricante:

- **Resposta direta primeiro:** diga sim, não ou "com condições" logo no lead, com o motivo em seguida. O leitor decide nos primeiros parágrafos.
- **Benefício sobre recurso:** não liste apenas "tem Wi-Fi"; diga o que isso resolve (controlar do celular, ligar antes de chegar em casa).
- **Prova social com honestidade:** cite a nota do consumidor (4,1/5, 10 avaliações) com a data da consulta e o aviso de que pode agrupar variantes — nunca invente depoimentos.
- **Contraste, não superlativo:** evite "o melhor", "campeão", "incrível". Use "faz sentido para X, não para Y" e liste para quem não serve (veredito).
- **Economia aberta:** mostre a conta (416 kWh × tarifa = R$/ano), explique que é estimativa e que o comprador deve trocar pela tarifa da própria conta.
- **Ressalvas constroem confiança:** dizer que 30%/77% são alegações da fabricante, que a garantia de 10 anos é só do compressor, que Dry Comfort não existe neste SKU — tudo isso reduz a percepção de "texto de marketing".
- **Uma ideia por parágrafo:** parágrafos curtos, uma frase por ideia, frases de transição claras.
- **CTA sem pressão:** "Ver ficha técnica", "Calcular os BTUs", "Onde comprar" — sem "aproveite agora", "última chance" ou preço prometido.

## SEO / AEO / GEO

- Responder primeiro de forma direta, depois explicar os critérios.
- Diferenciar claramente especificações oficiais, alegações de marketing, avaliações de consumidores e testes independentes.
- Cobrir as intenções de busca típicas no texto ("é bom?", "vale a pena?", "é econômico?", "é silencioso?", "consumo", "quente e frio?", diferença entre tecnologias) sem transformar o título ou o H2 de abertura numa fórmula pronta.
- Incluir entidades e termos relacionados (marca, nome comercial, código do modelo, capacidade, ciclo, conectividade, tecnologias, refrigerante, classificações).
- O JSON-LD de `Article` é gerado automaticamente pelo template.
- Use as perguntas rápidas (FAQ) para capturar featured snippets e respostas de IA: cada resposta começa direta e depois explica.
- Não prometa economia garantida: isso prejudica a confiança e pode configurar alegação não comprovada.

## Validação antes de publicar

- `pnpm build` (valida frontmatter, slug único, formato de id/data, no máximo uma Análise por Aparelho)
- `pnpm build:site` (gera a página e o inventário `analises.json`)
- `pnpm test`, `pnpm typecheck`, `pnpm lint`
- Conferir que a imagem abre e o `alt` está preenchido
- Conferir o `aparelhoId` com `pnpm aparelho:buscar`
- No fluxo `local/`, o próprio script valida dossiê e corpo antes de gravar e roda a validação local do contrato de Análise e Oferta; os checks completos continuam sendo a porta de entrada do PR.

## Commit

Mensagem em inglês, com a referência do ticket na última linha: `Ticket: NN` (tracker local markdown, sem `#`). Exemplo de título: `Rewrite Samsung WindFree AI Pro 12.000 analysis body`.

## Exemplo de referência

A Análise publicada `samsung-windfree-ai-pro-12000-analise` sobre o Samsung WindFree AI Pro 12.000 BTUs (`ap-adc70ca55429`) segue o núcleo fixo e as regras de integridade. O título dela é um dos dois títulos antigos com a fórmula "vale a pena?"; títulos novos devem usar outra terminação e outra forma.
