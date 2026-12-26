# 162 — Nova Análise: separar links de pesquisa do link de afiliado no wizard

**What to build:** o wizard da Nova Análise pergunta em **etapas separadas**
os links do produto (informação para o agente pesquisar) e o link de afiliado
que vira a Oferta. Antes as duas coisas chegavam numa resposta só: o wizard
tentava reconhecer o link de afiliado entre os links informados e, quando não
achava, perguntava depois. Na prática, o link de afiliado costuma ser
**diferente** do link da loja para o mesmo produto (ex.: o link do produto no
Mercado Livre e o link de afiliado do mesmo produto com outro caminho), e o
usuário não deveria precisar descobrir qual link colar primeiro nem colar tudo
junto. Vale também aceitar links colados sem `https://` (ex.:
`www.samsung.com.br/aparelholink`), normalizando para `https://` antes de
gravar no briefing e na Oferta — `http://` explícito continua recusado.

1. Pergunta 1: links do produto para a pesquisa — um ou mais, separados por
   vírgula, ponto e vírgula, espaço ou quebra de linha, com ou sem `https://`.
2. Pergunta 2 (separada): link de afiliado do Mercado Livre ou da Amazon —
   costuma ser diferente do link da loja; com ou sem `https://`; Enter reusa
   um link de afiliado reconhecido entre os links do produto (comportamento
   antigo preservado); sem nenhum reconhecido, avisa e pergunta de novo. A
   loja só é perguntada quando a URL não a revela.
3. Briefing lista os links de pesquisa e o link de afiliado em linha própria
   (quando não repete um dos links); a Oferta usa o link de afiliado
   normalizado.
4. `--url`/`--loja` e `--sim` continuam com o comportamento atual.

**Blocked by:** None — pode começar imediatamente.

**Skills:** None — CLI/script e documentação.

**Status:** done

## Checklist

- [x] `urlComEsquema` (interna de `criacao-analise.ts`) completa `https://` em links colados sem esquema (`www.…`) em `separarLinks`, `lojaPorUrl`, `validarLink` e `reconhecerLinkDeAfiliado`; `http://` explícito continua recusado; testes em `apps/site/test/criacao-analise.test.ts` cobrem colagem sem esquema e a recusa.
- [x] Wizard pergunta os links de pesquisa e o link de afiliado em etapas separadas; Enter no afiliado reusa um reconhecido entre os links; sem reconhecido, avisa e pergunta de novo; loja só quando a URL não revela; `--url` pula as duas perguntas.
- [x] Briefing grava os links de pesquisa e o link de afiliado em linha própria (`- Link de afiliado (loja): url`); a Oferta usa o link de afiliado normalizado.
- [x] Testes do fluxo com briefing em `apps/site/test/selecao-script.test.ts`: afiliado diferente do link da loja na pergunta separada; Enter reusando o reconhecido (com sugestão no enunciado); resposta vazia sem reconhecido avisa e pergunta de novo.
- [x] README, `docs/agents/como-escrever-uma-analise.md`, `architecture.md`, `CONTEXT.md` (se aplicável) e `project-state.md` atualizados.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; nenhum artefato derivado alterado.
- [x] `Ticket: 162` na última linha do commit.
