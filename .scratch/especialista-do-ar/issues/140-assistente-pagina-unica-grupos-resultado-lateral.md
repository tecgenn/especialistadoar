# 140 — Assistente: página única com grupos numerados e resultado lateral

**What to build:** a página `/assistente/` deixa de ser um wizard de três telas e vira uma página única, de cima para baixo, com três grupos numerados sempre visíveis — `01 Ambiente e sol`, `02 Tamanho e pessoas`, `03 Equipamentos` —, cada um com o `h2` atual e os mesmos camposets e controles. Saem a barra de progresso (`Etapa N de 3`, trilho, segmentos), os botões `Continuar`, `Voltar` e `Ver resultado` e o estado de tela/etapa. Cada resposta atualiza o estado e o resultado na hora. No desktop (≥ 72 rem), `.assistente-layout` tem duas colunas iguais (`1fr 1fr`): as perguntas à esquerda e o painel `Sua capacidade recomendada` fixo (`sticky`) à direita, com a leitura ou o estado de espera (`—`, `Capacidade comercial estimada`, `Complete as respostas para ver a recomendação.`). Abaixo da grade, em largura total: `O que assumimos` e `Como escolher e instalar` lado a lado, a nota de tipo e o aviso (texto do aviso na largura da página), os cartões de Aparelhos em destaque inalterados e `Recomeçar`. No painel lateral, o detalhe do fator usa 12 px e a coluna do rótulo 10 rem. Em telas menores, uma coluna com as perguntas e o resultado abaixo. Textos, ícones, imagens, SVGs, cartões de Aparelhos e contrato de URL não mudam; `etapaInicial` sai do motor por ficar sem uso.

**Blocked by:** — (a Fase 15 anterior fechou em 139; os ícones, cartões compactos, segmentado e contadores do 135 continuam valendo).

**Skills:** `impeccable` — `reference/layout.md`, `reference/adapt.md`, `reference/polish.md` e `reference/craft-floor.md`. `design-taste-frontend` — `references/layout-v4.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "two column form sticky result panel" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "single page form numbered sections" --domain ux` e `--stack react`.

**Status:** done

- [x] A ilha não tem mais `tela`, `TOTAL_ETAPAS`, `SEGMENTOS`, `ETAPAS_TRILHO`, `Continuar`, `Voltar`, `Ver resultado` nem mensagens de erro bloqueantes; os três grupos numerados e seus `h2` aparecem de uma vez.
- [x] O resultado aparece ao vivo no painel lateral (`role="status"`, `aria-live="polite"`) assim que as respostas obrigatórias estão completas; antes disso, mostra o estado de espera com os textos existentes; contadores ausentes contam como zero.
- [x] Desktop (≥ 72 rem): `.assistente-layout` em duas colunas iguais (`minmax(0, 1fr) minmax(0, 1fr)`), painel lateral `sticky` abaixo do cabeçalho; abaixo da grade, `.assistente-extra-duas` com suposições e orientações lado a lado, nota de tipo e aviso em largura total, vitrine de Aparelhos e `Recomeçar`.
- [x] `.assistente-fator-detalhe` em `--texto-rotulo` (12 px) e linha de fatores em `minmax(8rem, 10rem) minmax(0, 1fr) auto` no painel lateral; a maioria dos detalhes cabe em uma linha e os rótulos ficam em uma linha.
- [x] Telas menores (até 72 rem): uma coluna, perguntas primeiro e resultado abaixo; cartões de ambiente/sol mantêm as grades atuais e não há rolagem horizontal em 320/390 px.
- [x] Textos, ícones, imagens, SVGs e os cartões de Aparelhos em destaque (layout, design, tamanho, quantidade, grade 1/2/4) não mudam; o contrato de URL não muda.
- [x] `etapaInicial` sai de `lib/assistente.ts` e dos testes; `respostasDe`, `calcularAssistente`, `lerEstadoAssistente` e `escreverEstadoAssistente` ficam intactos.
- [x] Testes da ilha (`assistente-ilha.test.tsx`) e de build (`analises-build.test.ts`) atualizados para a página única, o resultado ao vivo, o estado de espera, o painel lateral e a ausência do progresso; `pnpm test`, `pnpm typecheck`, `pnpm lint` e `pnpm build:site` verdes.
- [x] `DESIGN.md` atualizado (seção Assistente) no mesmo commit.
- [x] `Ticket: 140` na última linha do commit.

## Comments

- **2026-12-18** — Implementado na ilha `Assistente.tsx` (página única com os três grupos numerados e painel lateral), no CSS (`global.css`), no motor (`etapaInicial` removido de `lib/assistente.ts`) e nos testes (`assistente-ilha.test.tsx`, `assistente.test.ts`, `analises-build.test.ts`). Textos, ícones, SVGs, imagens, cartões de Aparelhos e contrato de URL inalterados. `DESIGN.md` atualizado nas duas seções do Assistente (Layout e Components). `pnpm test` (63 arquivos, 948 testes), `pnpm typecheck`, `pnpm lint` (0 erros; warnings pré-existentes) e `pnpm build:site` verdes.
