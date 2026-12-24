# 159 — Correções do code review do ticket 158

**What to build:** aplica as três correções recomendadas pelo code review de
duas axes do ticket #158, sem o polimento extra: (1) **Duplicação do pipeline** —
o index do `@especialista-do-ar/pipeline` passa a reexportar `PADRAO_NOME_RAW` e
`nomeArquivoRaw` de `ingest.ts`; `apps/site/src/lib/atualizacao-base.ts` deleta
as cópias locais (o regex idêntico e o quase-homônimo `nomeDoArquivoRaw`) e
importa o padrão do pacote; o wizard de `scripts/selecao.ts` usa o
`nomeArquivoRaw` do pipeline, e o teste puro redundante "monta o nome canônico
do snapshot" sai; (2) **Subpastas de `data/raw/`** — `nomeInvalidoEmRaw` passa a
recusar qualquer CSV **dentro** de `data/raw/` (inclusive em subpastas, como
`data/raw/antigos/arquivo.csv` ou um canônico aninhado) que não seja o
`inmetro-export-YYYY-MM-DD.csv` direto, devolvendo o caminho relativo para a
mensagem — a leitura estreita do #158 (só filhos diretos) contradizia o "dentro
dela só `inmetro-export-YYYY-MM-DD.csv`" da spec e do README; (3)
**Cancelamento honesto** — a mensagem de `Esc` do `menuAtualizarBase` passa a
dizer que nada foi commitado e que, se o build chegou a rodar, `data/raw/`,
`data/build/` e `reports/` já foram gravados (desfazer com `git restore`/`git
clean`), e o passo 4 da seção "Atualizar a base de aparelhos via `pnpm selecao`"
do README documenta o mesmo.

**Blocked by:** None — can start immediately.

**Skills:** None — CLI/script e documentação.

**Status:** done

- [x] Pipeline reexporta `PADRAO_NOME_RAW` e `nomeArquivoRaw` no index; a lib do site importa o padrão e perde as duas cópias; wizard usa `nomeArquivoRaw`; teste redundante removido.
- [x] `nomeInvalidoEmRaw` com checagem de contenção (`relative`/`isAbsolute`): qualquer CSV dentro de `data/raw/` fora do canônico direto é recusado com o caminho relativo na mensagem, sem apagar nem renomear.
- [x] Teste puro atualizado (subpasta comum e canônico aninhado) e teste de wizard novo (subpasta recusada, build não chamado, arquivo intacto).
- [x] Mensagem de cancelamento do wizard e passo 4 do README dizem o que já foi gravado e como desfazer.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; artefatos derivados sem mudança; avisos pré-existentes do lint (CSS, `!important`/especificidade) não tocados.
- [x] `Ticket: 159` na última linha do commit.

## Comments

- **2026-12-24** — Origem: code review de duas axes do #158 (os sub-agentes do
  review caíram repetidamente com erro de provedor; os dois eixos rodaram
  inline). Eixo Standards: 0 violações duras, 7 julgamentos — o pior era a
  duplicação `PADRAO_NOME_RAW`/`nomeDoArquivoRaw` contra o pipeline. Eixo Spec:
  0 requisitos faltando — os destaques eram a leitura estreita das subpastas e
  a frase "Esc cancela sem gravar" do checklist do #158. O usuário escolheu
  implementar só as 3 correções recomendadas; o polimento (unificar `ehSim`,
  um `diarioDe` só nos testes, renomear `PREFIXOS_DO_BUILD`, simplificar
  `resolverCaminhoCsv`, rewrap do `architecture.md`, comentário do
  `linhaResumoDaRevisao`, documentar `~`) ficou fora do escopo.
- **2026-12-24** — Implementação e verificação: 42 testes verdes nos dois
  arquivos focados; suíte completa com 1 013 testes verdes; lint verde com os
  78 avisos pré-existentes de CSS (nenhum em arquivo tocado); `data/build/` e
  `reports/` sem mudança após `pnpm build`. O comportamento interactivo no TTY
  não foi exercitado (costura validada com build, git status e diário
  simulados), como no #158.
