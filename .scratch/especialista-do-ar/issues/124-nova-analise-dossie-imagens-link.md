# 124 — Nova Análise pelo script: dossiê, imagens e link

**What to build:** uma opção **Nova Análise** no `pnpm selecao` que recebe uma pasta de dossiê (com o corpo da Análise e as imagens WebP) e o link de afiliado, guia o responsável pelos campos que faltarem, valida tudo e constrói o pacote: copia as imagens para `src/assets/analises/<slug>/`, gera `src/content/analises/<slug>.mdx` e acrescenta a Oferta ao `ofertas.json` — no mesmo passo. A prosa é um insumo do dossiê (escrita pelo agente a partir dos dados); o script **não** chama LLM/API. Ao terminar, oferece colocar o Aparelho numa vitrine pelo mesmo módulo de seleção. O script não publica e não commita.

**Blocked by:** 118.

**Skills:** `impeccable` — `reference/clarify.md` (mensagens do wizard, confirmação e erros em pt-BR). `copywriting` — apenas para o texto do README do formato do dossiê; a prosa da Análise é do dossiê, não do script.

**Status:** ready-for-agent

## Formato do dossiê

- [ ] Documentar a pasta de dossiê como insumo de trabalho, **não publicado**: `dossie.json`, `corpo.md` e os arquivos `.webp` na mesma pasta (ou em `imagens/`).
- [ ] `dossie.json` com `aparelhoId`, `slug`, `titulo`, `descricao`, `data` (ISO), `imagem` (abertura), `imagemAlt` e `imagens`: lista de `{ arquivo, alt, foco?, legenda?, abertura? }`.
- [ ] `corpo.md` com a prosa e os placeholders `{{imagem:arquivo.webp}}` para as figuras que não são a abertura; a abertura é inserida pelo script no topo.
- [ ] O script aceita o caminho da pasta por argumento ou pergunta; não presume que ela está dentro do repositório e não a copia para o site.
- [ ] Criar `docs/templates/dossie.json.template` com exemplo completo e comentado de todos os campos (incluindo `imagens` com todos os campos opcionais).
- [ ] Criar `docs/templates/corpo.md.template` com estrutura recomendada de seções (H2 de abertura, "O que os dados oficiais mostram", seções de recursos, "Veredito", "Fontes") e exemplos de placeholders `{{imagem:...}}`.

## Wizard e validação

- [ ] `pnpm selecao` ganha a opção **(6) Nova Análise** (antes de sair); as opções atuais não mudam de lugar no menu.
- [ ] O wizard pergunta/confirma: pasta do dossiê, link de afiliado, loja (Mercado Livre ou Amazon) e data (padrão hoje); mostra o Aparelho detectado (marca, modelo, capacidade) e os campos que faltam, um a um.
- [ ] Valida antes de qualquer escrita: Aparelho existente na base; `slug` único; nenhuma Análise nem Oferta anterior para o mesmo `aparelhoId`; `corpo.md` e todas as imagens `.webp` existentes; link `https` de Mercado Livre/Amazon; campos obrigatórios do frontmatter.
- [ ] Em erro, **nada** é gravado e a mensagem nomeia o campo/arquivo e o que fazer; o wizard pode voltar ao passo anterior sem perder o que já foi lido.
- [ ] O script não faz chamada de rede, não usa LLM/API e não adiciona dependência de runtime; se a loja não for reconhecida pela URL, pergunta em vez de adivinhar.

## Construção

- [ ] Copia as imagens para `src/assets/analises/<slug>/` sem alterar os bytes (já são WebP); não sobrescreve um arquivo existente sem confirmação.
- [ ] Gera `src/content/analises/<slug>.mdx` com o frontmatter (`aparelhoId`, `slug`, `titulo`, `descricao`, `data`, `imagem`, `imagemAlt`), os imports das imagens, a figura de abertura e o corpo do `corpo.md` com os placeholders substituídos por figuras.
- [ ] Acrescenta ao `ofertas.json` a Oferta `{ aparelhoId, loja, url }`, mantendo a ordem e sem duplicar o Aparelho.
- [ ] Mostra o diff/resumo dos arquivos que serão criados/alterados e só grava após confirmação explícita.
- [ ] Ao gravar, roda a validação do módulo puro (Análise + Oferta) e imprime o resumo com `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`; não executa o build sozinho.
- [ ] Depois de gravar, oferece **“Colocar numa vitrine agora?”** e reusa o módulo de seleção (hero, Aparelhos em destaque, catálogo); pular é uma resposta válida.

## Testes e documentos

- [ ] Teste do módulo puro/serviço com um dossiê de fixture e um `.webp` mínimo num diretório temporário: gera o MDX e a Oferta esperados, copia a imagem e não toca no repositório real.
- [ ] O MDX gerado passa no schema da coleção de Análises e a Oferta passa em `validarOfertas`; a fixture não é publicada.
- [ ] Casos de erro: campo faltando, Aparelho inexistente, slug repetido, Análise/Oferta já existente para o Aparelho, imagem não-WebP/ausente, link não-https/loja desconhecida; em todos, nenhum arquivo é criado ou alterado.
- [ ] Teste de fumaça do menu com as respostas injetadas; nenhuma chamada de rede real.
- [ ] `README.md`: o formato do dossiê, o passo a passo do `Nova Análise`, o que é publicado e o que não é, e a relação com a seleção.
- [ ] `docs/agents/architecture.md`: o módulo de criação, o fluxo dossiê → MDX + assets + `ofertas.json` e a fronteira com o módulo de seleção.
- [ ] `CONTEXT.md`: verbete **Dossiê de Análise**; **Análise** sempre com **Oferta** no fluxo.
- [ ] `docs/templates/dossie.json.template` e `docs/templates/corpo.md.template` criados e referenciados no README.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` intocados.
- [ ] `Ticket: 124` na última linha do commit.

## Notas

- O script é determinístico: a prosa vem do dossiê; ele não inventa texto, preço, dado ou imagem.
- A pasta de dossiê é descartável e não entra no site; o que é versionado é o MDX, as imagens em `src/assets` e a Oferta.
- A criação e a seleção são passos separados, mas o wizard oferece a colocação no fim para o fluxo ficar de um passo só.
- O script não substitui os checks: a validação local evita erro óbvio, mas o build/test continuam sendo a porta.
