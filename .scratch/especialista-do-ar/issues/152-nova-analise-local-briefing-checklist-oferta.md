# 152 — Nova Análise em `local/`: briefing, pausa, checklist de imagens e `{{oferta}}`

**What to build:** `pnpm selecao` → **Nova Análise** passa a rodar num fluxo linear com a pasta fixa `local/` na raiz do repositório (fora do git; `.gitignore` ignora o conteúdo e versiona `local/.gitkeep`). O caminho explícito (`pnpm selecao nova-analise <pasta>`) continua opcional com o mesmo fluxo. O script:
1. garante a pasta e, se `dossie.json` + `corpo.md` já existirem, pula o briefing;
2. pergunta os links do produto (um ou mais, incluindo o link de afiliado) e grava `local/briefing.md` com links, data e orientação para o agente;
3. pausa com Enter enquanto o usuário pede ao agente no chat para gerar `local/dossie.json` e `local/corpo.md` (o script não chama LLM/API nem faz rede);
4. valida o contrato atual e as novas regras: `imagens` com `arquivo`, `secao`, `alt`, `legenda?` e `prompt` (sem `foco` no fluxo novo; abertura obrigatória); cada `{{imagem:...}}` sozinho na linha e sob o H2 declarado em `secao`; imagem declarada sem uso gera aviso e não é copiada; arquivo fora da lista é ignorado;
5. mostra a checklist de imagens uma por vez (nome, seção, descrição e prompt); presente segue, ausente espera arquivo + Enter, `p` pula e remove figura/marcador/import só de figura do corpo (a abertura não pode ser pulada);
6. valida `{{oferta}}` no `corpo.md`: exige exatamente um marcador entre a primeira e a última seção; se faltar, insere no ponto médio dos H2 com aviso; mais de um ou fora do meio é erro; no MDX o marcador vira a chamada ao componente da Oferta do meio (#151);
7. bloqueia título novo cuja terminação normalizada de 2+ palavras coincida com a de outra Análise publicada, nomeando a Análise em conflito (as duas já publicadas não são bloqueadas);
8. mostra o resumo, confirma, grava MDX + imagens + Oferta, valida e pergunta se quer apagar os arquivos de `local/` — padrão **não**, só para a pasta padrão, preservando o `.gitkeep`.

O script reconhece links de afiliado do Mercado Livre e da Amazon entre os links; sem link reconhecido, pergunta link e loja como hoje. `--url`, `--loja` e `--sim` continuam aceitos no caminho explícito com pasta pronta. O README é atualizado com o fluxo completo e a estrutura de `local/`. Protótipo fora do build; testes puros e de script atualizados; checks verdes.

**Blocked by:** #151 — Cartão de Oferta 2 (mineral com modelo em mono) e Oferta do meio (o componente de MDX que o `{{oferta}}` gera precisa existir).

**Skills:** None — ticket de CLI/script e documentação.

**Status:** ready-for-agent

- [ ] `local/` na raiz fora do git, com `local/.gitkeep` versionado e o restante ignorado; caminho explícito continua aceito.
- [ ] Fluxo linear: links do produto → `local/briefing.md` (links, data e orientação ao agente) → pausa com Enter → validação → checklist de imagens → resumo → confirmação → gravação → pergunta de limpeza com padrão não (só na `local/`; `.gitkeep` fica).
- [ ] Script sem LLM/API/rede; reconhece links de afiliado ML/Amazon e, sem link reconhecido, pergunta link e loja; `--url`, `--loja` e `--sim` continuam funcionando na pasta explícita pronta.
- [ ] `dossie.json` novo: `imagens` com `arquivo`, `secao`, `alt`, `legenda?`, `prompt`; abertura obrigatória; `foco` fora do fluxo novo e do MDX gerado; contrato do build continua aceitando `imagemFoco` em Análises antigas.
- [ ] Checklist uma imagem por vez com nome, seção, descrição e prompt: presente segue; ausente espera arquivo + Enter; `p` pula e remove a figura, o marcador e o import só no corpo; abertura não pode ser pulada; arquivo fora da lista é ignorado.
- [ ] Validação de figura: `{{imagem:...}}` sozinho na linha e sob o H2 declarado em `secao`; imagem declarada e não usada gera aviso e não é copiada; erros nomeiam arquivo/seção e acontecem antes de qualquer gravação.
- [ ] `{{oferta}}`: um único marcador entre a primeira e a última seção; ausente vira inserção no ponto médio dos H2 com aviso; mais de um ou fora do meio é erro; no MDX vira a chamada ao componente da Oferta do meio.
- [ ] Título novo bloqueado quando a terminação normalizada (sem caixa, acentos e pontuação) de 2+ palavras coincide com a de outra Análise publicada, com mensagem que nomeia o conflito; as duas Análises atuais continuam aceitas.
- [ ] README atualizado com o fluxo completo (passo a passo, `local/`, briefing, `dossie.json`, checklist, `{{oferta}}`, título, limpeza, caminho explícito); testes puros/script cobrindo o fluxo com pasta temporária e wizard simulado; `pnpm build`, `pnpm build:site`, `pnpm lint`, `pnpm typecheck` e a suíte focada verdes; protótipo fora do build.
- [ ] `Ticket: 152` na última linha do commit.
