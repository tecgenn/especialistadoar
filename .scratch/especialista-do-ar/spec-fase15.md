# Fase 15 — Assistente em página única (variante A)

**Status:** ready-for-agent (variante A aprovada em 2026-12-18; protótipo descartável em `.scratch/prototipo-fase15/rodada2.astro` e `rodada2-PrototipoFase15.tsx`)
**Escopo:** a página `/assistente/` no desktop e em telas menores — página única com três grupos numerados (`01 Ambiente e sol`, `02 Tamanho e pessoas`, `03 Equipamentos`), sem barra de progresso e sem navegação por telas; o resultado aparece ao vivo no painel lateral (desktop) ou abaixo das perguntas (telas menores). Textos, ícones, imagens e SVGs atuais não mudam; os cartões de Aparelhos em destaque do resultado não mudam (mesmo layout, design, tamanho e quantidade). O cálculo do motor puro e o contrato de URL não mudam; `etapaInicial` sai do motor por ficar sem uso.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase15.md`, tickets numerados a partir de **#140** (a Fase 15 anterior fechou em #139).
**ADR:** nenhum novo. As decisões mudam apresentação, não arquitetura; ficam neste documento.
**Protótipo:** descartável. A rota `/prototipo-fase15` sai do site no fechamento do grill; os arquivos da última rodada ficam em `.scratch/prototipo-fase15/rodada2.astro` e `.scratch/prototipo-fase15/rodada2-PrototipoFase15.tsx`, fora do build.

---

## Problem Statement

Quem chega ao Assistente completo quer responder tudo de uma vez e ver o resultado sem trocar de tela. A página `/assistente/` hoje:

1. **Esconde as perguntas atrás de três telas.** A pessoa só vê uma etapa por vez e precisa clicar em `Continuar` para descobrir a próxima pergunta; o resultado só aparece depois de `Ver resultado`.
2. **Usa uma barra de progresso com nomes abaixo dos números.** No desktop, `Etapa N de 3` e quatro marcos ocupam uma faixa acima do conteúdo; no celular, uma barra de três segmentos. O progresso não ajuda a responder e ocupa espaço.
3. **Separa o resultado da pergunta.** O resultado vive numa tela própria; ao terminar, a pessoa precisa rolar para descobrir que ele apareceu.
4. **Deixa o resultado longe do contexto no desktop.** As perguntas ocupam a largura toda e o resultado vem depois, empilhado.

O usuário pediu uma página única, de cima para baixo, indicando a ordem das escolhas, com o resultado aparecendo na mesma página ao concluir — e sem alterar textos, ícones, imagens, SVGs nem os cartões de Aparelhos do resultado.

## Solution

Redesenhar a mesma experiência como **página única**, sem mudar o motor, o contrato de URL, os dados, os textos, os ícones, as imagens, os SVGs ou os cartões de Aparelhos do resultado:

- **Três grupos numerados**, um abaixo do outro, sempre visíveis:
  - `01 Ambiente e sol` — ambiente + incidência de sol (dois `<fieldset>`).
  - `02 Tamanho e pessoas` — formas de área + campo de área/largura/comprimento + pessoas em controle segmentado.
  - `03 Equipamentos` — contadores de Eletrônicos, Lâmpadas e Janelas.
- **Sem barra de progresso, sem `Continuar`/`Voltar`, sem `Ver resultado`.** Cada resposta atualiza o estado e o resultado na hora; a seleção nunca troca de tela.
- **Resultado ao vivo no painel lateral (desktop, ≥ 72 rem):** duas colunas iguais (`1fr 1fr`); à esquerda as perguntas, à direita o painel `Sua capacidade recomendada` fixo (`sticky`) com a leitura ou o estado de espera (`—`, `Capacidade comercial estimada`, `Complete as respostas para ver a recomendação.`).
- **Abaixo das duas colunas, em largura total:** `O que assumimos` e `Como escolher e instalar` lado a lado; a nota de tipo e o aviso em seguida, com o texto do aviso na mesma largura da página; depois os cartões de Aparelhos em destaque (inalterados) e `Recomeçar`.
- **Em telas menores (até 72 rem):** uma coluna; as perguntas vêm primeiro e o painel de resultado aparece abaixo delas, com o mesmo conteúdo e o mesmo estado de espera.
- **Detalhe do fator menor no painel lateral:** `.assistente-fator-detalhe` em `--texto-rotulo` (12 px) e a coluna do rótulo em 10 rem, para a maioria dos detalhes caber em uma linha.

## User Stories

1. Como visitante, quero ver todas as perguntas do Assistente numa única página, para responder de cima para baixo sem trocar de tela.
2. Como visitante, quero os grupos numerados `01 Ambiente e sol`, `02 Tamanho e pessoas` e `03 Equipamentos`, para saber a ordem das escolhas.
3. Como visitante, quero que cada grupo tenha seu título atual, para reconhecer o que estou respondendo.
4. Como visitante, quero que a resposta escolhida atualize o resultado na hora, para não precisar clicar em `Continuar` nem em `Ver resultado`.
5. Como visitante no desktop, quero o painel `Sua capacidade recomendada` fixo à direita das perguntas, para ver o resultado enquanto respondo.
6. Como visitante no desktop, quero as duas colunas com a mesma largura, para o painel de resultado ter espaço para os fatores.
7. Como visitante antes de completar as respostas, quero ver no painel o travessão, o rótulo `Capacidade comercial estimada` e a frase `Complete as respostas para ver a recomendação.`, para saber que o resultado aparece ali.
8. Como visitante, quero que o resultado apareça assim que as respostas obrigatórias estiverem completas, sem rolar para descobrir que ele apareceu.
9. Como visitante, quero que os contadores comecem em zero e não bloqueiem o resultado, para responder só o que importa e ver a recomendação.
10. Como visitante, quero que a leitura do resultado (capacidade, confiança, explicação, fatores e soma) continue igual à de hoje, para não perder informação.
11. Como visitante, quero que o detalhe de cada fator use fonte menor no painel lateral, para a maioria dos detalhes caber em uma linha.
12. Como visitante, quero `O que assumimos` e `Como escolher e instalar` lado a lado no desktop, para aproveitar a largura da página.
13. Como visitante, quero a nota de tipo e o aviso abaixo dessas duas colunas, com o texto do aviso na mesma largura da página, para fechar o resultado sem coluna estreita.
14. Como visitante, quero os cartões de Aparelhos em destaque exatamente como hoje (mesmo layout, design, tamanho e quantidade), para não mudar a vitrine do resultado.
15. Como visitante, quero o botão `Recomeçar` ao final do resultado, para limpar as respostas e a URL.
16. Como visitante em telas menores, quero uma coluna com as perguntas e o resultado abaixo, para não perder a leitura no celular.
17. Como visitante com link compartilhado (`?ambiente=...`), quero abrir a página com as respostas já preenchidas e o resultado calculado quando o link estiver completo, como hoje.
18. Como visitante com link completo (`?ambiente=...&sol=...&pessoas=...&eletronicos=...&lampadas=...&janelas=...`), quero abrir com o resultado visível, como hoje.
19. Como visitante com teclado, quero alcançar todos os cartões, segmentos, campos e contadores na ordem do documento, com foco visível.
20. Como visitante com leitor de tela, quero que a leitura do resultado seja uma região viva (`role="status"`, `aria-live="polite"`), para ouvir a atualização quando respondo.
21. Como visitante com leitor de tela, quero que os grupos tenham títulos (`h2`) e os camposets suas legendas, para navegar por cabeçalhos.
22. Como visitante com `prefers-reduced-motion`, quero que as transições de cor e foco continuem sem saltos de layout.
23. Como visitante, quero que os cartões de ambiente, sol, referências, pessoas e contadores mantenham ícones, textos, tamanhos e alvos de 44 px, para não haver regressão visual.
24. Como visitante, quero que a página não tenha barra de progresso, `Etapa N de 3`, `Continuar`, `Voltar` nem `Ver resultado`, para a página não parecer um formulário em etapas.
25. Como visitante, quero que o texto da página continue dizendo `Responda em três etapas simples...`, para não mudar a copy aprovada.
26. Como mantenedor, quero o motor puro sem `etapaInicial` (sem uso na página única), mantendo `respostasDe`, `calcularAssistente`, `lerEstadoAssistente` e `escreverEstadoAssistente` intactos.
27. Como mantenedor, quero o contrato de URL inalterado (mesmas chaves, sem migração), para links antigos continuarem funcionando.
28. Como mantenedor, quero a ilha `Assistente.tsx` sem estado de tela/etapa, só com estado das respostas e da URL.
29. Como mantenedor, quero testes da ilha e de build cobrindo a página única, o resultado ao vivo, o estado de espera, o painel lateral e a ausência do progresso.
30. Como mantenedor, quero `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados no mesmo commit, para o próximo ticket não ler uma regra velha.

## Implementation Decisions

### 1. Estrutura da página única

- A ilha `Assistente.tsx` deixa de ter `tela`, `TOTAL_ETAPAS`, `SEGMENTOS`, `ETAPAS_TRILHO`, `Continuar`, `Voltar` e `Ver resultado`. O estado é só `estado` (respostas), `formArea` e os textos dos campos de medida.
- Três seções `.assistente-secao`, cada uma com:
  - a linha do grupo `.assistente-grupo-numero` com o índice `01`/`02`/`03` (decorativo, `aria-hidden`) e o nome do grupo (`Ambiente e sol`, `Tamanho e pessoas`, `Equipamentos`);
  - o `h2` atual do grupo (`Onde este aparelho vai ficar e como bate o sol?`, `Qual é o tamanho e quantas pessoas usam?`, `O que mais gera calor no ambiente?`);
  - os mesmos `<fieldset>` e controles de hoje.
- As seções são separadas por hairline de 1 px e `padding-block` de `--esp-5`; a primeira não tem hairline nem padding no topo.
- O `h2` de cada seção usa `--texto-bloco` (1,25 rem), sem `tabIndex` e sem foco programático.
- Não há validação bloqueante nem mensagens de erro: o resultado fica no estado de espera enquanto faltar resposta obrigatória ou a medida for inválida. Os textos de erro antigos saem junto com os botões.

### 2. Resultado ao vivo

- O painel lateral (desktop) é um `<aside>` com `aria-labelledby` apontando para o `h2` `Sua capacidade recomendada`; dentro dele, `.assistente-resultado-quadro` (hairline, raio `--raio-sm`, fundo `--giz`, `padding: --esp-5`) e `.assistente-resultado-leitura` (`role="status"`, `aria-live="polite"`).
- Quando as respostas obrigatórias estão completas, a leitura mostra o mesmo conteúdo de hoje: capacidade, rótulo `Capacidade comercial estimada`, confiança com `data-confianca`, explicação, fatores em lista mono com BTU/h à direita e soma.
- Enquanto falta resposta, a leitura mostra o estado de espera com os textos já existentes: travessão `—` (decorativo), `Capacidade comercial estimada` e `Complete as respostas para ver a recomendação.`.
- Os contadores ausentes contam como zero no cálculo (`estadoComContadores`), então o resultado aparece sem o visitante tocar nos contadores; a URL só grava os contadores quando o visitante os altera.
- A vitrine de Aparelhos e o botão `Recomeçar` só aparecem quando há recomendação; a vitrine fica fora da região viva.

### 3. Layout desktop (≥ 72 rem)

- `.assistente-layout` é uma grade de duas colunas iguais (`minmax(0, 1fr) minmax(0, 1fr)`), com `gap: --esp-7`; à esquerda `.assistente-perguntas`, à direita `.assistente-resultado-lateral`.
- O painel lateral é `position: sticky` com `top: calc(var(--altura-cabecalho-total) + var(--esp-4))`.
- Abaixo da grade, em largura total do shell:
  - `.assistente-resultado-extra` (hairline superior, `margin-top` e `padding-block-start` de `--esp-6`, grade com `gap: --esp-5`) com `.assistente-extra-duas` em duas colunas iguais (`gap: --esp-7`, `align-items: start`) contendo `O que assumimos` e `Como escolher e instalar`; a nota de tipo e o aviso vêm depois, como itens da grade;
  - `.assistente-resultado-vitrine` com os cartões de Aparelhos em destaque, inalterados (grade 1/2/4, teto de 20 rem, mesmo componente);
  - `.assistente-acoes` com `Recomeçar`.
- No painel lateral, `.assistente-fator-detalhe` usa `--texto-rotulo` (12 px) e a linha de fatores usa `minmax(8rem, 10rem) minmax(0, 1fr) auto`; os rótulos ficam em uma linha e a maioria dos detalhes cabe em uma linha.
- O aviso do resultado usa `max-width: none` no texto (`.assistente-aviso .aviso-texto`) para ocupar a largura da página.
- Os cartões de ambiente e sol na coluna esquerda: 3 colunas entre 72 e 80 rem; acima de 80 rem, 6 colunas para ambiente e 5 para sol. Os contadores ficam em 3 colunas a partir de 60 rem, com o rótulo acima dos botões.

### 4. Telas menores (até 72 rem)

- `.assistente-layout` tem uma coluna; as perguntas vêm primeiro e o painel de resultado vem abaixo, sem `sticky`.
- O bloco estendido (suposições/orientações, nota, aviso), a vitrine e `Recomeçar` continuam empilhados na ordem do HTML.
- Os cartões mantêm as grades atuais: ambiente em 1 coluna abaixo de 40 rem, 2 entre 40 e 60 rem e 3 acima de 60 rem; sol em 2 colunas abaixo de 60 rem e 5 acima; abaixo de 40 rem os cartões viram linha horizontal.
- Alvos de 44 px em todos os controles; nenhuma rolagem horizontal em 320/390 px.

### 5. Estado, URL e motor

- O contrato de URL não muda: `ambiente`, `forma`, `area`, `largura`, `comprimento`, `referencia`, `sol`, `pessoas`, `eletronicos`, `lampadas`, `janelas`. Cada resposta grava a URL com `replaceState`; `Recomeçar` limpa a busca.
- Ao abrir, `lerEstadoAssistente` preenche o estado e os campos; um link completo já abre com o resultado calculado.
- `etapaInicial` sai de `lib/assistente.ts` e dos testes, por não ter mais uso. `respostasDe`, `calcularAssistente`, `lerEstadoAssistente`, `escreverEstadoAssistente` e os coeficientes ficam intactos.
- Nenhum texto, ícone, imagem ou SVG é alterado; os ícones continuam vindo de `lib/icones.ts`.

### 6. Documentação e protótipo no fechamento

- `DESIGN.md`: seção **Assistente** reescrita (página única, grupos numerados, duas colunas iguais, painel lateral sticky, estado de espera, extras lado a lado, aviso em largura total, detalhe do fator em 12 px, cartões inalterados, telas menores).
- `CONTEXT.md`: `Assistente` sem progresso/trilho; `Etapa` vira o grupo numerado da página única (sem navegação); `Trilho` sai do glossário; `Segmentado de pessoas` deixa de citar a Etapa 2.
- `architecture.md`: bullet do assistente e a lista de ilhas atualizados (página única, resultado ao vivo, sem trilho, sem `etapaInicial`).
- `project-state.md`: Frontier e Completed com os tickets 140–141.
- Protótipo preservado em `.scratch/prototipo-fase15/rodada2.astro` e `rodada2-PrototipoFase15.tsx`, fora do build; a rota `/prototipo-fase15` não existe no site.

## Testing Decisions

Um bom teste olha o que o visitante recebe: os grupos e títulos visíveis, o resultado que aparece ao responder, o estado de espera, a URL e os cartões — não a cor computada nem a classe exata.

- **Seams existentes, em ordem de prioridade:**
  1. **Ilha `Assistente.tsx`** (`assistente-ilha.test.tsx`, jsdom + RTL): os três grupos e títulos aparecem de uma vez; não há `progressbar`, `Continuar`, `Voltar` nem `Ver resultado`; o painel mostra o estado de espera e depois a leitura ao vivo; a leitura é `role="status"`; os cartões de Aparelhos continuam iguais (4 cartões, alternativa, sem cartão); `Recomeçar` limpa URL e resultado; a URL grava cada resposta e um link completo abre com resultado; os cartões compactos, ícones e o segmentado continuam iguais.
  2. **Build do site** (`analises-build.test.ts`): HTML publicado com os três grupos, os títulos, o painel `Sua capacidade recomendada`, o estado de espera, sem `role="progressbar"`, sem `assistente-trilho`/`assistente-progresso`, sem `Etapa 1 de 3`; CSS publicado com `.assistente-layout` em duas colunas iguais e sticky a partir de 72 rem, `.assistente-fator-detalhe` em `--texto-rotulo`, `.assistente-extra-duas` em duas colunas, `.assistente-aviso .aviso-texto` sem `max-width`, cartões de Aparelhos na grade 1/2/4; copy `Responda em três etapas` mantida; sem rota `prototipo-fase15` no build.
  3. **Motor puro `assistente.ts`** (`assistente.test.ts`): remove o teste de `etapaInicial`; `respostasDe`, `calcularAssistente`, `lerEstadoAssistente` e `escreverEstadoAssistente` continuam cobertos e intactos.
  4. **Ícones**: `icones.test.ts` continua igual (fonte única, nomes novos usados pela ilha).
- **Navegador real** (`agent-browser`, mesma escala das fases anteriores): 320/390/768/1024/1440/1920 px; duas colunas iguais e painel sticky em 1440; resultado ao vivo; suposições/orientações lado a lado; aviso em largura total; `scrollWidth === innerWidth`; foco visível; cartões de Aparelhos inalterados.

## Out of Scope

- Motor puro (`calcularAssistente`, `TAXAS_SOL`, coeficientes, `respostasDe`, `lerEstadoAssistente`, `escreverEstadoAssistente`) — **fora**; só `etapaInicial` sai por ficar sem uso.
- Contrato de URL — **fora**; mesmas chaves, sem migração.
- Textos, ícones, imagens e SVGs da página — **fora**; nada muda.
- Cartões de Aparelhos em destaque do resultado — **fora**; mesmo layout, design, tamanho, quantidade e grade 1/2/4.
- Outras páginas (home, catálogo, comparação, ficha, Análises) e o FAQ/CTA que citam "três etapas".
- Protótipo: a rota `/prototipo-fase15` não existe no site; os arquivos ficam em `.scratch/prototipo-fase15/`, fora do build.

## Further Notes

- A variante A foi escolhida entre três no protótipo (A — duas colunas com resultado fixo à direita; B — coluna única com resultado abaixo; C — tela de resultado separada). A B e a C foram descartadas.
- Ajustes pedidos pelo usuário na variante A: colunas iguais (`1fr 1fr`), detalhe do fator menor, suposições e orientações lado a lado na largura da página e aviso abaixo na mesma largura — tudo para desktop.
- O texto `Responda em três etapas simples...` e a metadata continuam como estão; os três grupos numerados mantêm a leitura de "três etapas" sem a navegação por telas.
- O estado de espera reutiliza textos já existentes (`Capacidade comercial estimada` e `Complete as respostas para ver a recomendação.`); nenhuma copy nova é inventada.
- O protótipo da rodada 2 usou o motor real, os ícones reais e o Cartão de Aparelho real; os arquivos ficam fora do build.
