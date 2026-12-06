# 115 — Antes de decidir: abas de FAQ e metodologia

**What to build:** FAQ e metodologia deixam de ser duas listas de largura inteira em sequência e passam a ser **uma seção só**, "Antes de decidir", com um controle segmentado que alterna "Perguntas frequentes" e "Metodologia". O conteúdo é exatamente o de hoje — oito perguntas, oito tópicos, mesmo texto, mesma numeração `01`–`08`, mesmos `<details>` fechados —, agora numa única coluna de leitura. Sem JavaScript, as duas listas aparecem empilhadas; com JavaScript, as abas funcionam por clique e por teclado.

**Blocked by:** 111 (marca, tipografia de display e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/harden.md`, `reference/component-review.md`. `design-taste-frontend` — `references/sections.md` e `references/motion.md`. `ui-styling` — `references/shadcn-accessibility.md` (padrão de abas acessíveis). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "tabs segmented control content" --domain ux`.

**Status:** done

## Decisão do grill (2026-12-02)

As duas listas **não** aparecem ao mesmo tempo: há um controle segmentado com **uma lista por vez**. "Perguntas frequentes" é a primeira aba e abre ativa; "Metodologia" fica no segundo painel. As duas listas continuam inteiras no HTML — sem JS, empilhadas — e o `FAQPage` continua com as oito perguntas e a mesma ordem. O controle não vai para a URL. A seção com abas precisa ocupar menos altura que as duas listas atuais em 1440 px.

## Seção

- [ ] Uma única seção com título em Schibsted Grotesk, lead curto e o controle segmentado com duas abas
- [ ] Uma coluna de leitura (máx. 68ch), com hairline de seção e respiro consistente com o resto da home
- [ ] Os oito `<details>` do FAQ e os oito da metodologia preservados, fechados por padrão, com índice `01`–`08` em mono e marcador `+`/`−`
- [ ] Nenhum texto de pergunta, resposta ou tópico reescrito; nenhuma pergunta removida ou acrescentada
- [ ] O `FAQPage` continua com as mesmas oito perguntas e a mesma ordem
- [ ] A seção ocupa menos altura que as duas listas atuais em 1440 px, sem esconder conteúdo

## Abas

- [ ] `role="tablist"`, `role="tab"` com `aria-selected`, `aria-controls` e `aria-labelledby` no painel; `roving tabindex`
- [ ] Setas esquerda/direita alternam as abas, Home vai à primeira e End à última; `Enter`/`Espaço` ativam
- [ ] "Perguntas frequentes" é a primeira aba e abre ativa; um painel visível por vez com JavaScript; ambos visíveis sem JavaScript (as abas são progressivas, não um requisito de leitura)
- [ ] Estado das abas é função pura testada (próxima, anterior, Home, End) em Vitest
- [ ] Nenhuma animação de altura; troca de painel imediata, com fade curto de 120 ms desligado em `prefers-reduced-motion`
- [ ] Foco visível de 2 px, contraste AA nos dois estados do controle e alvos de 44 px
- [ ] As abas não mexem na URL e não criam histórico

## Testes e documentos

- [ ] Build afirma: um único contêiner de seção, os dois painéis no HTML, os rótulos das abas, os índices corretos e o texto original de pelo menos uma pergunta e um tópico
- [ ] `DESIGN.md`: seções "Perguntas frequentes (home)" e "Metodologia e INMETRO (home)" substituídas por "Antes de decidir (home)", com a coluna única, a semântica de abas e o comportamento sem JS; "Don'ts" sem "duas colunas" e sem "desempilhe em quatro ou oito linhas"
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 115` na última linha

## Comments

Alterações feitas após revisão de dois eixos (Standards + Spec) do diff `3784954…bff3fe0`:

- **Ícone:** `icone="perguntas"` (balão + interrogação) trocado por `icone="ajuda"` (interrogação em círculo, mais legível a 20 px). O sub-agente de Standards sinalizou `perguntas` como Mysterious Name: o rótulo não cobria o escopo unificado (FAQ + metodologia).
- **Título:** "Antes de decidir" → "Tire suas dúvidas" (`HomeAntesDeDecidir.astro`, `DESIGN.md`, `project-state.md`, `analises-build.test.ts`).
- **Lead/subtítulo:** "Respostas curtas e o critério dos dados, antes de decidir." → "Entenda os critérios e escolha com mais segurança." (mesmos arquivos).
- **Bug de Spec (roving tabindex):** `ativar(indice)` no `<script>` do componente nunca chamava `focar(indice)`, então clicar na aba inativa deixava a tabulação parada na aba errada. Corrigido: `focar(indice)` agora é chamado ao final de `ativar()`.
