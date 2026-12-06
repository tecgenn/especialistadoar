# 118 — Curadoria de vitrines: modelo, validação e script de gerenciamento

**What to build:** um insumo site-only de curadoria (`curadoria.json`) e um script (`pnpm curadoria`) que passam a controlar quais Aparelhos em destaque aparecem no hero (1 por capacidade monitorada), na vitrine da home e no Assistente (até 3 por capacidade) e na vitrine do catálogo (até 3 globais). O mesmo script mostra os links quebrados das Ofertas e permite **editar** a URL e a loja de uma Oferta. O build do site valida o insumo e **falha** quando a curadoria aponta para um Aparelho sem Análise com imagem ou sem Oferta, quando há id repetido, lista acima do limite ou capacidade desconhecida. O script não publica, não commita e lista apenas Aparelhos elegíveis. A criação da Análise já inclui a Oferta (`ofertas.json`), então não há um fluxo separado de cadastrar Oferta.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/clarify.md` (mensagens do menu e erros de validação em pt-BR).

**Status:** ready-for-agent

## Insumo e modelo

- [ ] Novo insumo site-only, versionado, fora de `data/build/`, com a forma `hero` (capacidade → id ou `null`), `destaques` (capacidade → até 3 ids) e `catalogo` (até 3 ids); começa com 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 no hero, os dois Aparelhos em destaque atuais na home (9.000 e 12.000) e os dois no catálogo.
- [ ] `hero` é data-driven: as capacidades monitoradas são as chaves do objeto; `null` significa "monitorada, sem card agora" e não é erro. `hero` aceita qualquer capacidade comercial; `destaques` aceita as capacidades de `filtros.json` (as mesmas dos chips da home).
- [ ] Aparelho em destaque = Análise publicada **com imagem de abertura** e ao menos uma Oferta; a mesma definição já usada pela home.
- [ ] Curadoria preenchida é soberana; posição/capacidade sem lista usa a regra automática atual (recência, recorte, similares). No hero, só as chaves do insumo reagem.
- [ ] Limites: 1 no hero; 3 na home/Assistente; 3 no catálogo.

## Validação no build

- [ ] Módulo puro de curadoria, sem I/O, com schema e mensagens em pt-BR: id mal formado ou inexistente; Aparelho sem Análise com imagem ou sem Oferta; id repetido na mesma lista; lista acima do limite; capacidade desconhecida ou não comercial; `null` fora do hero.
- [ ] O build falha com mensagem que nomeia a posição, a capacidade e o id; nenhum artefato é publicado com curadoria inválida.
- [ ] Avisos sem falha: capacidade monitorada sem card elegível; 12.000 (estado inicial do hero) sem escolha; capacidade de `destaques` inexistente na base; Análise sem Oferta (estado inválido, não o fluxo normal).
- [ ] A curadoria não altera `data/build`, `reports`, a API nem `consulta.json`; guarda de teste confere.
- [ ] Testes puros cobrem schema, elegibilidade, limites, duplicatas, capacidade desconhecida, fallback e "hero só reage às chaves".

## Script

- [ ] `pnpm curadoria` abre um menu numerado: (1) links quebrados; (2) hero; (3) Aparelhos em destaque; (4) catálogo; (5) Ofertas; (0) sair. O Assistente não tem menu próprio: reusa a lista de Aparelhos em destaque por capacidade.
- [ ] Os menus de posição listam só Aparelhos elegíveis, com marca, modelo e capacidade; a escolha é por número, sem digitar id.
- [ ] Não há seção de "Análises sem Oferta": a criação da Análise já inclui a Oferta. Se uma Análise antiga estiver sem Oferta, o script a aponta como **estado inválido** (fora de card) e não oferece cadastro separado.
- [ ] Ofertas: listar, escolher por Aparelho e editar URL e loja. O link nasce com a Análise (no `ofertas.json`, site-only); o menu corrige um link quebrado, não cria nem remove Ofertas.
- [ ] Links quebrados: reaproveita o verificador e o relatório existentes; ao escolher um link quebrado, oferece editar a URL daquela Oferta.
- [ ] Subcomandos não interativos para automação e teste: listar, verificar links, definir hero/destaques/catálogo, editar Oferta. Todos usam o mesmo módulo puro.
- [ ] O script valida antes de gravar; em erro, nada é gravado. Ao terminar, imprime o resumo e lembra `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`.
- [ ] O script não publica, não commita e não altera Análises.
- [ ] `pnpm verificar-links` continua funcionando e chama o mesmo módulo; a verificação segue manual, sem workflow agendado.

## Testes e documentos

- [ ] Teste do módulo puro (novo) e um teste de fumaça do menu/relatório com dados injetados; nenhuma chamada de rede real nos testes.
- [ ] Build com fixture de curadoria inválida falha com a mensagem certa; build com curadoria válida não muda a contagem de páginas.
- [ ] `README.md`: como rodar, o fluxo de conteúdo (dossiê + imagens WebP + link → Análise + Oferta), as 6 capacidades iniciais do hero, o formato retangular do catálogo, a regra de fallback e a verificação de links.
- [ ] `docs/agents/architecture.md`: insumo, módulo puro e script.
- [ ] `CONTEXT.md`: verbetes "Vitrine editorial" e "Curadoria de vitrines"; "Aparelho em destaque" aponta as posições.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` intocados.
- [ ] `Ticket: 118` na última linha do commit.

## Notas

- O script é uma ferramenta local: o commit e o push continuam sendo passos humanos.
- A curadoria é site-only, como `filtros.json`, `ofertas.json` e `tarifas.json`; nada vaza para a base servida.
- A lista de Aparelhos elegíveis pode ficar vazia numa capacidade; o menu diz isso e não grava uma lista inválida.
- O fallback automático é rede de segurança, não a regra principal: ele só age em capacidade nunca configurada.
