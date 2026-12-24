# 158 — Atualizar base de aparelhos (.csv) no `pnpm selecao`

**What to build:** `pnpm selecao` ganha a opção `8` — **Atualizar base de aparelhos (.csv)** —, um wizard linear que orienta a atualização da base a partir da exportação nova do INMETRO, sem substituir nenhum contrato e sem abrir fase ou spec nova. O wizard pergunta o CSV (fora de `data/raw/` qualquer `.csv`; dentro dela só `inmetro-export-YYYY-MM-DD.csv`, outro nome é recusado com mensagem, sem apagar nem renomear) e a data de obtenção (sugerida do nome em `YYYY-MM-DD` ou `DD-MM-YYYY`, validada como data real; senão hoje), confirma o destino `data/raw/inmetro-export-<data>.csv` e chama `runBuild` de `@especialista-do-ar/pipeline` em processo com `source` e `obtidoEm` — quem grava o snapshot canônico é o pipeline. Depois mostra o caminho e o resumo do Relatório de revisão (novos, alterados, ausentes, anomalias novas, vínculos sugeridos), exige `s` de quem revisou, imprime o lembrete opcional de Exceções manuais/Vínculos confirmados com o sha256 completo da versão, lê `git status --porcelain` (só leitura), lista os arquivos relevantes e imprime `git add` e `git commit -m "Update INMETRO base to <data> export"` sem executá-los, e termina com o lembrete de PR e merge (ADR-0004). Falha do build mostra o erro, não mostra relatório nem comandos e volta ao menu. O script não baixa do INMETRO, não faz rede, não edita a camada curada e não executa git add/commit/push. Regras puras em `apps/site/src/lib/atualizacao-base.ts`; wizard e costura `executarAtualizacaoBase` em `apps/site/scripts/selecao.ts`, com build, leitura do git, hoje e raiz injetáveis. README, `docs/agents/ci-cd-setup.md` §1.4 e `docs/agents/architecture.md` atualizados.

**Blocked by:** None — can start immediately.

**Skills:** None — ticket de CLI/script e documentação.

**Status:** done

- [x] Opção `8` — `Atualizar base de aparelhos (.csv)` — no menu principal, entre `Excluir Análise` e `Sair`; só menu, sem subcomando; o dataset do menu é relido depois do build.
- [x] Pede o CSV; em branco lista os `.csv` de `data/raw/` (pasta vazia gera aviso e re-pergunta) e aceita um nome da lista ou outro caminho; valida existência, `.csv` e nome canônico em `data/raw/`; erro re-pergunta, sem avançar.
- [x] Data de obtenção com default tirado do nome (`YYYY-MM-DD`, depois `DD-MM-YYYY`, validada como data real; senão hoje); mostra o destino e confirma `[s] Sim · [n] Voltar` (`n` volta ao CSV).
- [x] Executa o build com `runBuild({ dataDir, source, obtidoEm })` e imprime o resumo; erro do build encerra o wizard sem relatório nem comandos git e volta ao menu.
- [x] Mostra o caminho e os números do relatório e exige confirmação `s` de revisão (outra resposta re-pergunta; `Esc` cancela sem gravar).
- [x] Depois da revisão, imprime o lembrete (sem pergunta) com o sha256 completo da versão e os caminhos de `data/excecoes-manuais.jsonl` e `data/vinculos-confirmados.jsonl`.
- [x] Lê `git status --porcelain` e filtra `data/raw/`, `data/build/`, `reports/` e os três arquivos curados; imprime a lista e os comandos `git add`/`git commit` em inglês; nunca executa add/commit/push; se o git status falhar, usa a lista fixa (`data/raw/<arquivo>`, `data/build/`, `reports/`, curados).
- [x] Lembrete final de PR e merge (trilha Tabela, relatório no PR, publicação no merge — ADR-0004).
- [x] Testes puros em `apps/site/test/atualizacao-base.test.ts` e de wizard em `apps/site/test/selecao-script.test.ts` (build/git/diário simulados; caminho feliz, validações, `Esc`, falha do build, fallback do git, `n` voltando ao CSV).
- [x] README (seção nova e linha do menu), `docs/agents/ci-cd-setup.md` §1.4 corrigido, `docs/agents/architecture.md` e `docs/agents/project-state.md` sincronizados; `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; artefatos derivados sem mudança.
- [x] `Ticket: 158` na última linha do commit.

## Comments

- **2026-12-24** — Grill com `grill-with-docs`. Decisões:
  - O wizard não copia nem renomeia o CSV: passa `source` e `obtidoEm` ao `runBuild`; o pipeline grava `data/raw/inmetro-export-<data>.csv` e recusa sobrescrever snapshot existente com conteúdo diferente (`pnpm build` sozinho não ingere CSV novo).
  - Exceções manuais/Vínculos confirmados são opcionais e entram só como lembrete depois do relatório, com o sha256 completo da versão; sem pergunta e sem edição pelo wizard.
  - Data de obtenção: pergunta com default do nome (`YYYY-MM-DD` ou `DD-MM-YYYY`, data real) ou hoje, e confirmação do destino; `n` volta ao CSV. Nome fora do padrão dentro de `data/raw/` é recusado, sem apagar nem renomear.
  - Relatório: caminho + números do resumo; confirmação explícita `s` obrigatória; `Esc` cancela; sem abrir editor.
  - Git: só leitura do `git status --porcelain`; comandos `git add`/`git commit` impressos em inglês (`Update INMETRO base to <data> export`), nunca executados; sem copiar para a área de transferência.
  - Só menu, sem subcomando; regras puras em `src/lib/atualizacao-base.ts`; wizard em `scripts/selecao.ts` com dependências injetáveis; sem nova fase, spec ou ADR.
- **2026-12-24** — Implementação e verificação: `pnpm exec vitest run apps/site/test/atualizacao-base.test.ts apps/site/test/selecao-script.test.ts` (42 testes verdes), `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; artefatos derivados sem mudança. O fluxo interativo real no TTY não foi executado nesta sessão (a costura foi validada com build, git status e diário simulados). Nota curta de extensão acrescentada ao `spec-fase17.md` no mesmo dia, seguindo o precedente dos tickets #146/#147 no `spec-fase16.md`.
