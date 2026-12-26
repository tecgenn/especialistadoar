# 161 — Nova Análise: qualidade editorial, prompts completos, checklist `p` e limpeza `s`

**What to build:** elevar o fluxo `pnpm selecao` → **Nova Análise** ao nível das duas Análises publicadas (`lg-dual-inverter-ai-voice-9000-analise` e `samsung-windfree-ai-pro-12000-analise`) e fechar duas pontas do wizard:

1. **Conteúdo com porte de Análise publicada.** `docs/templates/corpo.md.template`, `docs/agents/como-escrever-uma-analise.md`, `montarBriefing` e README passam a exigir prosa editorial própria e estrutura comparável às referências (núcleo fixo + seções variáveis, tabela INMETRO × fabricante, H3 quando o recurso pede, FAQ, bullets, pontos de atenção, veredito com links para ficha e capacidade, fontes com data). O template de `corpo.md` deixa de trazer frases de instrução copiáveis como se fossem prosa (hoje `local/corpo.md` herdou literalmente “Os números do INMETRO — …”, “Uma seção sobre o que mais pesa neste aparelho…”, “A conta aberta: …” e parágrafos duplicados sob H2 diferentes). O wizard recusa essas frases de instrução quando aparecem no `corpo.md` e o guia/template deixam claro que o texto do template é comentário, não exemplo copiável.
2. **Prompt de imagem completo.** `prompt` em `dossie.json` deixa de ser uma legenda curta (“Foto frontal … fundo claro.”): contrato completo para gerar a imagem com fidelidade ao aparelho real, incluindo assunto/modelo exato, ângulo, composição, iluminação, fundo, estilo, restrições (sem texto ou logotipo inventado, sem marca-d'água) e **resolução ou proporção ideal** (as referências usam 1376–2736 px de largura, proporções ~1,5–2,2:1). O wizard valida comprimento mínimo e presença de resolução/proporção, com mensagem acionável; template, guia, briefing e README ficam alinhados e os testes existentes atualizados.
3. **Checklist `p` e limpeza `s` verificadas de ponta a ponta.** Confirmar no fluxo real que `p` numa imagem ausente remove o placeholder do corpo, a figura, o import e a cópia (sem placeholder residual nem quebra de validação/build), inclusive com caminho `imagens/x.webp` e nome achatado; e que a resposta `s` na pergunta final apaga `local/dossie.json`, `local/corpo.md`, `briefing.md` e imagens, preservando apenas `.gitkeep`. Cobrir o ramo do menu (não só os helpers) com teste de regressão.

O script continua **sem LLM/API/rede**: só valida, orienta, copia e grava o que o agente escreveu. Nada é gravado antes da confirmação.

**Blocked by:** None — pode começar imediatamente.

**Skills:** None — CLI/script, templates e documentação.

**Status:** done

## Já feito (commits anteriores)

- [x] `p` na checklist pula só figura do corpo: a imagem pulada sai do MDX (placeholder, `<figure>` e import), não entra em `copias`, a abertura não pode ser pulada e a validação final passa mesmo com o arquivo ausente (`216a514`; testes em `apps/site/test/selecao-script.test.ts` e `apps/site/test/criacao-analise.test.ts`).
- [x] Limpeza final de `local/`: o menu pergunta “Apagar os arquivos de local/ agora?” só na pasta padrão; `s`/`sim` chama `limparPastaDeTrabalho` e remove os arquivos de trabalho, mantendo `.gitkeep`; Enter/`n`/Esc mantêm (`0678f97`; testes de `limparPastaDeTrabalho` e `respostaDeLimpeza`).
- [x] `local/` fora do git com `.gitkeep` versionado; caminho explícito continua aceito (`0678f97`).
- [x] Reconhecimento de link de afiliado, briefing em `local/`, pausa com Enter e fluxo linear da Nova Análise (`0678f97`, `25099e6`).
- [x] Frontmatter de imagem no formato `analises/<slug>/...` e exclusão da pasta de imagens da Análise com confirmação (`f0c1da0`).

## Ainda precisa ser feito

### Conteúdo e documentação

- [x] Reescrever `docs/templates/corpo.md.template`: remover do corpo as frases que são instrução (deixar só no bloco de comentário/checklist), sem seções-exemplo copiáveis que induzam `local/corpo.md` a herdar instruções; manter placeholders e estrutura mínima válidos.
- [x] Atualizar `docs/agents/como-escrever-uma-analise.md` com um **padrão de qualidade concreto** (porte e seções comparáveis às Análises publicadas: alvo de seções H2, prosa própria, tabela INMETRO × fabricante, H3/FAQ, bullets, links para ficha e lista da capacidade, fontes com data; proibição de copiar template/exemplos e de repetir H2/parágrafo de outra Análise).
- [x] Atualizar `docs/templates/dossie.json.template` com prompts completos de exemplo (fidelidade ao aparelho, composição/iluminação/fundo/estilo/restrições + resolução/proporção ideal) e sem `foco`.
- [x] Atualizar `README.md` (“Criar uma Análise a partir de um dossiê”): padrão de qualidade do corpo, contrato do `prompt`, regra de não copiar instruções do template, comportamento do `p` e da limpeza `s`.
- [x] Atualizar `montarBriefing` com o padrão de qualidade, o contrato completo de `prompt` e a regra anti-cópia de instruções.
- [x] (Se aplicável) alinhar `docs/agents/project-state.md` / `architecture.md` sem hand-editar `data/build/` ou `reports/`.

### Validação e testes do wizard

- [x] Implementar em `apps/site/src/lib/criacao-analise.ts` a validação de `prompt`: comprimento mínimo e exigência de resolução (`1800×1200 px`) ou proporção (`3:2`, `16:9`) com mensagem didática nomeando o arquivo e o que falta; exportar o contrato se útil para teste/guia.
- [x] Recusar em `corpo.md` frases de instrução do template (ex.: “Resposta direta nas primeiras linhas:”, “Uma seção sobre o que mais pesa neste aparelho”, “A conta aberta:”, “Deixe claro que é uma estimativa…” etc.) com erro que indique a linha e mande escrever a prosa real; testar.
- [x] Avaliar e implementar checagens de qualidade estrutural do `corpo.md` (H2 duplicado, parágrafos repetidos entre seções, número de seções muito abaixo do padrão, falta de fontes/veredito) como erro ou aviso acionável, decidindo o que bloqueia e documentando a regra no guia; testar.
- [x] Atualizar fixtures/testes existentes que usam prompts curtos (`apps/site/test/criacao-analise.test.ts`, `apps/site/test/selecao-script.test.ts`) e adicionar testes para prompt fraco (curto, sem resolução/proporção) e prompt completo válido.
- [x] Investigar a causa raiz do relato de que `p` ainda deixava placeholder/quebrava testes e de que `s` não apagava `local/dossie.json`/`local/corpo.md` no fluxo real do menu (incluindo entrada colada/enfileirada e respostas com maiúsculas/espaços), corrigir o que estiver falhando e cobrir o caso com teste.
- [x] Adicionar teste de regressão do `p` no fluxo de `prepararNovaAnalise` cobrindo caminho `imagens/x.webp` / nome achatado, imagem ausente pulada sem placeholder residual, `copias` sem o arquivo pulado e validação final ok.
- [x] Adicionar teste de regressão do ramo de limpeza do menu (ou extrair função testável para o pós-gravação): `s` remove `dossie.json`, `corpo.md`, `briefing.md`, imagens e subpastas de `local/` e mantém `.gitkeep`; `n`/Enter mantêm; `--sim` e pasta explícita não oferecem limpeza.
- [x] Reproduzir com o `local/dossie.json` e `local/corpo.md` atuais (arquivos de trabalho ignorados) que os novos erros acionáveis aparecem antes da checklist e sem gravar nada; não commitar esses arquivos de `local/`.
- [x] Rodar `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; regenerar artefatos derivados se o build mudar algo e commitar junto.
- [x] `Ticket: 161` na última linha do commit.
