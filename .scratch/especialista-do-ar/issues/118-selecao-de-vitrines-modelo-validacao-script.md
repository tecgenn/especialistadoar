# 118 — Seleção de vitrines: modelo, validação e script de gerenciamento

**What to build:** um insumo site-only de seleção (`selecao.json`) e um script (`pnpm selecao`) que passam a controlar quais Aparelhos em destaque aparecem no hero (1 por capacidade monitorada), na vitrine da home e no Assistente (até 3 por capacidade) e na vitrine do catálogo (até 3 globais). O mesmo script mostra os links quebrados das Ofertas e permite **editar** a URL e a loja de uma Oferta. O build do site valida o insumo e **falha** quando a seleção aponta para um Aparelho sem Análise com imagem ou sem Oferta, quando há id repetido, lista acima do limite ou capacidade desconhecida. O script não publica, não commita e lista apenas Aparelhos elegíveis. A criação da Análise já inclui a Oferta (`ofertas.json`), então não há um fluxo separado de cadastrar Oferta.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/clarify.md` (mensagens do menu e erros de validação em pt-BR).

**Status:** done

## Insumo e modelo

- [x] Novo insumo site-only, versionado, fora de `data/build/`, com a forma `hero` (capacidade → id ou `null`), `destaques` (capacidade → até 3 ids) e `catalogo` (até 3 ids); começa com 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 no hero, os dois Aparelhos em destaque atuais na home (9.000 e 12.000) e os dois no catálogo.
- [x] `hero` é data-driven: as capacidades monitoradas são as chaves do objeto; `null` significa "monitorada, sem card agora" e não é erro. `hero` aceita qualquer capacidade comercial; `destaques` aceita as capacidades de `filtros.json` (as mesmas dos chips da home).
- [x] Aparelho em destaque = Análise publicada **com imagem de abertura** e ao menos uma Oferta; a mesma definição já usada pela home.
- [x] Seleção preenchida é soberana; posição/capacidade sem lista usa a regra automática atual (recência, recorte, similares). No hero, só as chaves do insumo reagem.
- [x] Limites: 1 no hero; 3 na home/Assistente; 3 no catálogo.

## Validação no build

- [x] Módulo puro de seleção, sem I/O, com schema e mensagens em pt-BR: id mal formado ou inexistente; Aparelho sem Análise com imagem ou sem Oferta; id repetido na mesma lista; lista acima do limite; capacidade desconhecida ou não comercial; `null` fora do hero.
- [x] O build falha com mensagem que nomeia a posição, a capacidade e o id; nenhum artefato é publicado com seleção inválida.
- [x] Avisos sem falha: capacidade monitorada sem card elegível; 12.000 (estado inicial do hero) sem escolha; capacidade de `destaques` inexistente na base; Análise sem Oferta (estado inválido, não o fluxo normal).
- [x] A seleção não altera `data/build`, `reports`, a API nem `consulta.json`; guarda de teste confere.
- [x] Testes puros cobrem schema, elegibilidade, limites, duplicatas, capacidade desconhecida, fallback e "hero só reage às chaves".

## Script

- [x] `pnpm selecao` abre um menu por teclas: (1) links quebrados; (2) hero; (3) Aparelhos em destaque; (4) catálogo; (5) Ofertas; (0) sair. Setas navegam, Enter escolhe (ou confirma), Esc/b volta — no menu principal, sai —, e nas telas de múltipla escolha Espaço marca/desmarca. O menu principal escolhe uma ferramenta por vez, com Enter direto no item destacado. O Assistente não tem menu próprio: reusa a lista de Aparelhos em destaque por capacidade.
- [x] Os menus de posição listam só Aparelhos elegíveis, com marca, modelo e capacidade; nenhuma escolha pede para digitar id. Cada tela tem um enunciado com o que pode ser feito e o limite (1 no hero, até 3 nos destaques e no catálogo) e o limite é barrado na hora, com aviso — nada é truncado em silêncio. As telas reabrem com a seleção atual marcada.
- [x] Não há seção de "Análises sem Oferta": a criação da Análise já inclui a Oferta. Se uma Análise antiga estiver sem Oferta, o script a aponta como **estado inválido** (fora de card) e não oferece cadastro separado.
- [x] Ofertas: listar, escolher por Aparelho e editar URL e loja. O link nasce com a Análise (no `ofertas.json`, site-only); o menu corrige um link quebrado, não cria nem remove Ofertas.
- [x] Links quebrados: reaproveita o verificador e o relatório existentes; ao escolher um link quebrado, oferece editar a URL daquela Oferta.
- [x] Subcomandos não interativos para automação e teste: listar, verificar links, definir hero/destaques/catálogo, editar Oferta. Todos usam o mesmo módulo puro.
- [x] O script valida antes de gravar; em erro, nada é gravado. Ao terminar, imprime o resumo e lembra `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test`.
- [x] O script não publica, não commita e não altera Análises.
- [x] `pnpm verificar-links` continua funcionando e chama o mesmo módulo; a verificação segue manual, sem workflow agendado.

## Testes e documentos

- [x] Teste do módulo puro (novo) e um teste de fumaça do menu/relatório com dados injetados; nenhuma chamada de rede real nos testes.
- [x] Build com fixture de seleção inválida falha com a mensagem certa; build com seleção válida não muda a contagem de páginas.
- [x] `README.md`: como rodar, o fluxo de conteúdo (dossiê + imagens WebP + link → Análise + Oferta), as 6 capacidades iniciais do hero, o formato retangular do catálogo, a regra de fallback e a verificação de links.
- [x] `docs/agents/architecture.md`: insumo, módulo puro e script.
- [x] `CONTEXT.md`: verbetes "Vitrine editorial" e "Seleção de vitrines"; "Aparelho em destaque" aponta as posições.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` intocados.
- [x] `Ticket: 118` na última linha do commit.

## Notas

- O script é uma ferramenta local: o commit e o push continuam sendo passos humanos.
- A seleção é site-only, como `filtros.json`, `ofertas.json` e `tarifas.json`; nada vaza para a base servida.
- A lista de Aparelhos elegíveis pode ficar vazia numa capacidade; o menu diz isso e não grava uma lista inválida.
- **Revisão 2026-12-07:** o menu passou de números digitados para **setas + Enter + Espaço** (sem dependência nova), com uma tecla por ação e a legenda testada no terminal: Enter deixou de depender de `key.name` (o `\r` bruto também confirma), `b`/Backspace/Esc voltam, e o `readline` saiu do caminho interativo para não disputar o stdin com as telas de setas. Cada tela ganhou enunciado e limite visível (1 no hero, 3 nos destaques e no catálogo), o limite é barrado na hora em vez de truncar a lista, as telas reabrem com a seleção atual marcada, e confirmar sem mudança não reescreve o arquivo.
- O fallback automático é rede de segurança, não a regra principal: ele só age em capacidade nunca configurada.
