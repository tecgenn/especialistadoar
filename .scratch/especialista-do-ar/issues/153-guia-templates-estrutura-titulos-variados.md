# 153 — Guia, templates e estrutura editorial variada

**What to build:** o guia normativo de escrita de Análise (`docs/agents/como-escrever-uma-analise.md`), o template de dossiê, o template de corpo e a seção de escrita do README passam a ensinar a estrutura nova e títulos variados. Saem a instrução "comece com vale a pena?" e o exemplo "Marca Modelo 12.000 BTUs: vale a pena?"; entram exemplos de títulos com personalidade, ligados ao aparelho e sem a fórmula. O guia define o **núcleo fixo** (resposta direta no lead, dados oficiais do INMETRO, veredito e fontes) mais **3 a 6 seções variáveis** conforme o aparelho, sem repetir a sequência de H2 de outra Análise; documenta que o template monta os CTAs, que o marcador `{{oferta}}` fica no meio do corpo e que `foco` não faz parte do fluxo novo. Os templates acompanham o novo `dossie.json` (`arquivo`, `secao`, `alt`, `legenda?`, `prompt`, sem `foco`) e um `corpo.md` de exemplo com `{{oferta}}` entre as seções, seções variáveis e placeholders de imagem. O README fica alinhado ao fluxo `local/` do #152 e ao guia, sem frases antigas sobre "vale a pena?" ou `foco`. A regra de bloqueio de terminação repetida já foi implementada no #152; aqui ela é refletida nos documentos e templates. `DESIGN.md` não muda neste ticket. Protótipo fora do build; testes (incluindo validação dos exemplos dos templates contra o contrato da criação, se viável no seam existente) e checks verdes.

**Blocked by:** #152 — Nova Análise em `local/`: briefing, pausa, checklist de imagens e `{{oferta}}` (o fluxo e o esquema novo servem de base para os textos e templates).

**Skills:** None — ticket de documentação e templates.

**Status:** ready-for-agent

- [ ] Guia sem a fórmula "vale a pena?" no título/H2 de abertura; exemplos de títulos variados e com personalidade, ligados ao aparelho.
- [ ] Guia define o núcleo fixo (resposta direta no lead, dados oficiais do INMETRO, veredito, fontes) + 3–6 seções variáveis conforme o aparelho, sem repetir a sequência/H2 de outra Análise; explica o `{{oferta}}` no meio e a ausência de `foco`.
- [ ] Template de `dossie.json` com os campos novos de imagem (`arquivo`, `secao`, `alt`, `legenda?`, `prompt`), sem `foco`, e exemplos de título variados; template de `corpo.md` com `{{oferta}}` no meio, seções variáveis e placeholders de imagem sob os H2 declarados.
- [ ] README alinhado ao fluxo `local/` (briefing, pausa, checklist, limpeza), ao `dossie.json`, ao `corpo.md` e à regra de título/marcador; nenhuma referência antiga a "começar com vale a pena?" ou `foco` no caminho novo.
- [ ] Exemplos dos templates coerentes com o contrato do script (dossiê e corpo válidos quando usados como ponto de partida), cobertos por teste no seam existente quando possível.
- [ ] `pnpm build`, `pnpm build:site`, `pnpm lint`, `pnpm typecheck` e a suíte focada verdes; protótipo `.scratch/prototipo-fase17/` fora do build; nenhum ticket de fechamento criado.
- [ ] `Ticket: 153` na última linha do commit.
