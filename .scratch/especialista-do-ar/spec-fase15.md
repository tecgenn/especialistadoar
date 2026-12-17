# Fase 15 — Assistente em 3 etapas

**Status:** ready-for-agent (grill fechado em 2026-12-17; variante C escolhida; protótipo descartável em `.scratch/prototipo-fase15/rodada1.astro`)
**Escopo:** a página `/assistente/` no desktop e em telas menores — agrupar as cinco perguntas em 3 etapas, trilho de progresso com etapas nomeadas, cartões compactos com ícones de linha próprios e pessoas como controle segmentado. O resultado, o cálculo do motor puro e o contrato de URL não mudam; a única mudança no módulo puro é o mapeamento de `etapaInicial` para as 3 etapas.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase15.md`, tickets numerados a partir de **#135** (a Fase 14 fechou em #134).
**ADR:** nenhum novo. As decisões mudam apresentação, não arquitetura; ficam neste documento.
**Protótipo:** descartável. A rota `/prototipo-fase15` saiu do site no fechamento do grill; o arquivo da última rodada fica em `.scratch/prototipo-fase15/rodada1.astro`, fora do build.

---

## Problem Statement

Quem chega pelo hero usa a versão enxuta do Assistente (o simulador) e só passa ao Assistente completo quando precisa dos fatores, da confiança e da orientação. A página `/assistente/` hoje erra o atrito:

1. **Cinco perguntas viram cinco telas quase idênticas.** A pessoa percorre ambiente → área → sol → pessoas → equipamentos, e a barra de progresso de 5 segmentos não diz o que acabou de responder nem o que vem depois.
2. **Os cartões ocupam a largura toda.** As cinco opções de sol e as seis de ambiente vivem em grid de cartões de 56 px de altura, `min-height: 56px` e largura de coluna inteira — com a largura do shell, cada cartão abdominal de texto vira quase fundo. Descrições longas empurram a altura.
3. **Os ícones não diferenciam as opções.** Todos os cartões de ambiente usam o mesmo `casa`; todos os de sol usam o mesmo `sol`; o ícone de Eletrônicos é a interrogação de `info`; janelas é um quadriculado que não parece uma janela.
4. **O trilho de progresso é fino e mudo.** Segmentos de 4 px, texto em Azeret Mono `--texto-rotulo` (0,75 rem): não comunica as etapas nem demonstra processo.
5. **O resultado parece uma tela de meio caminho.** É a conclusão do trilho, mas não se lê como tal.

No mobile a página já está boa: esta fase mira o desktop e mantém o celular sem regressão.

## Solution

Redesenhar a mesma experiência numa lógica de 3 etapas, **sem mudar o motor, o contrato de URL, os dados ou os cartões do resultado**:

- **Etapa 1 — Ambiente e sol** — seis ambientes compactos + cinco opções de sol, agrupados num mesmo bloco.
- **Etapa 2 — Tamanho e pessoas** — formas de área + campo de área + faixa de pessoas em controle segmentado.
- **Etapa 3 — Equipamentos** — contadores de Eletrônicos, Lâmpadas e Janelas (com ícones novos) + "Ver resultado".
- **Resultado** — a conclusão do trilho, com o marco "Resultado" no trilho e o `Voltar` voltando para a Etapa 3.

No desktop o progresso é um **trilho lateral** (variante C escolhida — lateral sticky + cartões de ícone; variantes A e B descartadas): 3 etapas + marco de resultado em uma coluna fixa de 13 rem à esquerda, nome e estado explícitos, `Etapa N de 3` em mono acima do trilho. No celular o trilho fica compacto no topo (barra de 3 segmentos + "Etapa N de 3" em fonte maior, sem nomes). Os cartões viram **ícone + título** (ícone de 28 px centralizado, raio 8 px, 92 px de altura mínima para ambientes e 84 px para sol no desktop), alvos ≥ 44 px, sem as descrições longas que incham as opções de ambiente. O bloco de sol deixa de ter uma única descrição centralizada e ganha uma nota curta abaixo do grupo ("Não sei" mantém a nota de assumir sol à tarde). Eletrônicos fica com ícone de monitor/TV; Janelas com moldura de janela; as opções de sol ganham ícones distintos (sem sol, manhã, tarde, dia todo, interrogação). Pessoas deixa de ser cartões e vira um **controle segmentado** (1 · 2 · 3–4 · 5–6 · 7+).

## User Stories

1. Como visitante, quero a página em 3 etapas nomeadas, para saber exatamente o que respondo a cada passada.
2. Como visitante, quero o trilho mostrando ambiente e sol, tamanho e pessoas, equipamentos e resultado, para ver o que já respondi e o que falta.
3. Como visitante, quero saber em que etapa estou (Etapa N de 3), para voltar ao trilho se perder.
4. Como visitante com o resultado aberto, quero o trilho mostrar o marco "Resultado" como conclusão, para reconhecer que cheguei ao fim sem ler o H2.
5. Como visitante, quero que o trilho não mude de altura quando avanço, para não escorregar no foco.
6. Como visitante com `prefers-reduced-motion`, quero transições de cor e sem saltos de layout.
7. Como visitante com teclado, quero que o trilho seja `role="progressbar"` com `aria-valuemax=3` e texto acessível (`Etapa N de 3` / `Resultado`).
8. Como visitante, quero 6 ambientes compactos, sem as descrições longas — 92 px de altura mínima, ícone de 28 px, 3 colunas no desktop —, para ver a lista sem rolar.
9. Como visitante, quero ícones próprios (cama, sofá, maleta, panela, fachada de loja, dois cômodos ligados), para reconhecer ambiente de relance.
10. Como visitante, quero que nenhuma descrição longa exista dentro dos cartões, para a grade encerrar em duas linhas.
11. Como visitante, quero sol separado do ambiente como bloco próprio, com 5 opções em 5 colunas no desktop, para comparar sol de relance.
12. Como visitante, quero 5 ícones distintos de sol (sem sol cortado, manhã, tarde, dia todo, interrogação), para reconhecer cada incidência.
13. Como visitante, quero a nota "Não sei" ("Assumimos sol à tarde") abaixo do grupo de sol e não dentro de cartão, para a escolha "Não sei" ficar leve.
14. Como visitante, quero formas de área visíveis na etapa 2 junto com o campo, para não reformular a metragem.
15. Como visitante com largura/comprimento, quero os dois campos em linha no desktop e empilhados no celular, como hoje.
16. Como visitante, quero comparar pessoas com um controle segmentado, não com 5 cartões, para comparar 1/2/3–4/5–6/7+ em uma linha.
17. Como visitante, quero voltar para a etapa anterior a qualquer momento, para corrigir resposta sem recomeçar o wizard.
18. Como visitante, quero a navegação explicar o bloqueio quando falta responder uma etapa, sem perder o foco no campo inválido.
19. Como visitante, quero que o foco vá para o `h2` da etapa ao avançar/voltar, como hoje.
20. Como visitante com resultado aberto, quero ver a capacidade, a confiança e os fatores como hoje, sem mudar nada do resultado — só a conclusão do trilho.
21. Como visitante, quero que o resultado mostre "Resultado" no trilho (sem "Etapa 4 de 3"), para não confundir a fração de progresso.
22. Como visitante com link compartilhado (`?ambiente=...`), quero abrir na etapa correta (ambiente → etapa 2; e assim por diante), como hoje.
23. Como visitante com link completo (`?ambiente=...&sol=...&pessoas=...&eletronicos=...&lampadas=...&janelas=...`), quero abrir no resultado, como hoje.
24. Como visitante mobile, quero todos os cartões com alvos ≥ 44 px e o trilho compacto no topo, para manter o que já funcionava bem no celular.
25. Como visitante mobile, quero o bloco de ambiente em 1 coluna e o de sol em 2 colunas, sem que a altura do celular trave o scroll.
26. Como mantenedor, quero o motor, o `Assistente.tsx` e a página mantidos separados (motor puro → UI), para a Fase 15 não vazar regra de cálculo na ilha.
27. Como mantenedor, quero `Assistente.tsx` não mudar a URL, os parâmetros nem os campos de estado, para os links compartilhados funcionarem sem migração.
28. Como mantenedor, quero os ícones novos adicionados ao `icones.ts` (fonte única), para não criar um segundo conjunto de ícones.
29. Como mantenedor, quero que os testes da ilha cubram o novo agrupamento, o trilho e o segmentado de pessoas, para o redesign não regredir.
30. Como mantenedor, quero `DESIGN.md` e `CONTEXT.md`/`architecture.md` atualizados no mesmo commit das telas, para o próximo ticket não ler uma regra velha.

## Implementation Decisions

### 1. Agrupamento e navegação

- **Três etapas** (label visível no trilho, etapa 4 = Resultado como marca de conclusão):
  1. `Ambiente e sol` — seis ambientes + cinco incidências de sol.
  2. `Tamanho e pessoas` — formas de área + campo de área/largura/comprimento + pessoas.
  3. `Equipamentos` — Eletrônicos, Lâmpadas e Janelas.
  4. `Resultado` — a conclusão do trilho.
- O contrato de URL não muda. Na ilha, `TOTAL_ETAPAS = 3` e `SEGMENTOS = [0, 1, 2]`. Em `lib/assistente.ts`, só `etapaInicial` muda o mapeamento e passa a devolver o índice 0–3 da primeira etapa **incompleta**: `0` (Etapa 1) quando falta `ambiente` e/ou `sol`; `1` (Etapa 2) quando falta área e/ou `pessoas`; `2` (Etapa 3) quando falta algum contador; `3` (Resultado) quando tudo está respondido.
- A pergunta "Ambiente e sol" ocupa a etapa 1 **mesmo com duas perguntas**. É uma etapa única num bloco com dois `<fieldset>` ("Onde você vai usar o ar-condicionado?" / "Qual é a incidência de sol?"). `h2` fala da etapa ("Onde este aparelho vai ficar e como bate o sol?").
- A pergunta de área (etapa 2) permanece a única da etapa quando o wizard é aberto por um link antigo que só tem área respondida — a etapa inicial continua computada pela primeira pergunta não respondida.
- Formulário de área, contadores, `Voltar` e `Continuar` mantêm comportamento de hoje; **só a bolha de "Voltar" some/fica inferior quando não há etapa anterior** (a etapa 1 não mostra `Voltar`).
- **Navegação explícita em todas as etapas**: cada etapa termina com `Continuar` primário (etapa 3: `Ver resultado`); **a seleção de cartão/chip nunca avança sozinha** (nenhuma navegação automática). Falta responder → `aria-disabled="true"` + motivo em mono abaixo, e o botão continua clicável para revelar o erro.
- `Voltar` leva à etapa anterior; foco vai para o `h2` da etapa (e não do resultado).

### 2. Trilho de progresso (variante C — escolhida)

- No desktop (acima de 60 rem): **trilho lateral sticky** à esquerda (coluna fixa de 13 rem), com `Etapa N de 3` (mono, `--texto-pequeno`/`--texto-ui`) acima de uma lista vertical de 4 itens: as 3 etapas (`Ambiente e sol` · `Tamanho e pessoas` · `Equipamentos`) e o marco final `Resultado`. Mapear com `role="progressbar"` (aria-valuemin=1, aria-valuemax=3, aria-valuenow = `min(etapa, 3)`, aria-valuetext = `Etapa N de 3` ou `Resultado`).
- Nó 28 px por item: `done` (check branco em `--azul-frio`), `atual` (contorno `--foco` 2 px + texto tinta), `futuro` (hairline mineral, texto mudo). Linhas verticais de 1 px conectam os nós (proporcional ao estado).
- No mobile (até 60 rem): trilho compacto no topo — `Etapa N de 3` em mono maior + `Barra de 3 segmentos` (mesmo padrão atual, 4–6 px, `data-preenchido`/`data-atual`), sem nomes longos, com `role="progressbar"`.
- O `Resultado` ocupa a conclusão do trilho (4º marco) e não é uma etapa de progresso com texto "Etapa 4 de 3". O marco vira `✓`/contorno ciano no resultado.

### 3. Cartões compactos e ícones

- **Cartões de ambiente** (92 px de altura mínima no desktop): grade de 3 colunas acima de 60 rem, 2 colunas entre 40 e 60 rem e 1 coluna abaixo de 40 rem. Item: **ícone 28 px + título** centralizado (`font-weight: 500`, `--texto-pequeno`), fundo giz, hairline 1 px, raio 8 px (`--raio-md`), alvo 44 px mínimo, `aria-pressed`. Seleção: contorno ciano 2 px + preenchimento lavado. Abaixo de 40 rem o cartão vira linha horizontal (ícone à esquerda + título, `text-align: left`, 60 px de altura mínima).
- **Cartões de sol** (5 opções): grade de 5 colunas acima de 60 rem e 2 colunas abaixo de 60 rem, ícone 28 px + título centralizado, altura mínima de 84 px (56 px e linha horizontal abaixo de 40 rem), as mesmas regras de seleção. Sem descrição longa: a nota "Não sei (assumimos sol à tarde)" fica como nota mono abaixo do grupo, não dentro do cartão.
- **Pessoas vira controle segmentado**: `aria-pressed` no segmento, altura 44 px, largura mínima 64 px, fonte mono `--texto-pequeno`. (5 segmentos em uma linha.)
- **Ícones de linha próprios**, adicionados a `lib/icones.ts` (grade 24, traço 1,5, `currentColor`, `aria-hidden`):
  - Ambientes: `quarto` (cama), `sala` (sofá), `escritorio` (maleta de trabalho), `cozinha` (panela), `comercio` (fachada de loja), `integrado` (dois cômodos ligados).
  - Sol: `sem-sol` (sol com barra diagonal), `manha` (sol nascente com horizonte + seta ↑), `tarde` (sol poente com horizonte + seta ↓), `dia-todo` (sol cheio = ícone `sol` atual), `nao-sei` (interrogação = ícone `ajuda` atual).
  - Equipamentos: `eletronicos` (monitor/TV — **não `info`**), `lampada` (mantida), `janela` (moldura com caixilhos + peitoril — **substitui o quadriculado atual** de `lib/icones.ts`).
  - Fallback do protótipo: monogramas (A–F para ambientes; S/M/T/D/? para sol) se algum ícone não ficar legível — a spec não barra o fallback, mas o esperado é a variante de linhas.

### 4. Resultado

- O resultado **não muda de conteúdo**: a leitura grande, o rótulo, a confiança, os fatores, as suposições, as orientações, o bloco de aviso e os cartões de Aparelhos em destaque continuam iguais.
- Só as transições mudam: `h2` = `Sua capacidade recomendada` (já existia); **o trilho vira marco de resultado** (`✓` em `--azul-frio`) e o `Voltar` leva à Etapa 3; no resultado o texto acessível é `Resultado` (nunca "Etapa 4 de 3").
- A descrição de página, o copy intro, o FAQ da home (`apps/site/src/lib/home.ts`), o CTA da Análise (`apps/site/src/pages/analises/[slug].astro`) e o texto de `README.md`/`CONTEXT.md` que dizem "cinco perguntas" passam a falar em **três etapas** ("Responda em três etapas …" / metadata), mantendo o contrato funcional. O teste de build que assere "Responda cinco perguntas" (`analises-build.test.ts`) acompanha a nova copy.

### 5. Estado e URL

- O estado URL (`ambiente`, `forma`, `area`, `largura`, `comprimento`, `referencia`, `sol`, `pessoas`, `eletronicos`, `lampadas`, `janelas`) **não muda**. Sem migração, sem novos campos.
- `etapaInicial` agrupa as perguntas por etapa: Etapa 1 = ambiente + sol; Etapa 2 = área + pessoas; Etapa 3 = contadores. Lê apenas o estado; nada escreve chave nova na URL.
- Contrato de retorno: `0` (Etapa 1) quando falta `ambiente` ou `sol`; `1` (Etapa 2) quando falta área ou `pessoas`; `2` (Etapa 3) quando falta algum contador; `3` (Resultado) quando tudo está respondido.

### 6. Mobile

- Até 60 rem, o trilho lateral vira faixa compacta no topo (sem nomes, barra de 3 segmentos + texto `Etapa N de 3` em fonte maior, `font-size: 1rem`).
- Ambientes em 2 colunas entre 40 e 60 rem e 1 coluna abaixo de 40 rem; sol em 2 colunas abaixo de 60 rem; abaixo de 40 rem os cartões viram linha horizontal. Pessoas em duas linhas (ou flex wrap).
- Alvos 44 px em todo controle (cartões, chips, botões, contadores, `Continuar`/`Voltar`).
- Nenhuma nova sombra, pill ou cor de superfície inventada no celular.

### 7. Documentação e protótipo no fechamento

- `DESIGN.md`: seção **Assistente** atualizada (3 etapas, trilho, cartões compactos, ícones, segmentado) no mesmo commit dos tickets; `CONTEXT.md`: termos do wizard ("Etapa", "Trilho", "Segmentado de pessoas"); `architecture.md`: contrato do agrupamento e da etapa inicial; `project-state.md`: Frontier atualizada com a Fase 15; protótipo preservado em `.scratch/prototipo-fase15/rodada1.astro`, fora do build.

## Testing Decisions

Um bom teste olha o que o visitante recebe: presença do trilho com o texto acessível, o grupo da etapa, os botões e o foco — não a cor computada nem a classe exata.

- **Seams existentes, em ordem de prioridade:**
  1. **Ilha `Assistente.tsx`** (`assistente-ilha.test.tsx`, jsdom + RTL, seams existentes): cada etapa renderiza seu bloco (trilho com `Etapa 1 de 3`/`Resultado`; ambientes em 3 col; sol; área + segmentado; contadores); `Voltar`/`Continuar` navegam; `aria-disabled` no bloqueio; foco no `h2`; contadores e resultado.
  2. **Build do site** (`analises-build.test.ts`): HTML publicado (trilho roteado, `aria-valuemax=3`, `Etapa 1 de 3`, 6 ambientes, 5 sol, 5 segmentos de pessoas, `role="progressbar"`); CSS publicado (`.assistente-progresso`, `.assistente-trilho-etapa`, `.assistente-cartao`, `.assistente-segmentado`) com os novos valores de desktop e celular; copy de "três etapas" no lugar de "Responda cinco perguntas"; sem rota `prototipo-fase15` no build.
  3. **Motor puro `assistente.ts`** (`assistente.test.ts`, seam existente): `etapaInicial` devolve `0` (Etapa 1) sem `ambiente` ou sem `sol`; `1` (Etapa 2) sem área ou sem `pessoas`; `2` (Etapa 3) sem contadores; `3` (Resultado) com tudo respondido; `respostasDe`, `calcularAssistente` e URL ficam **intactos**.
  4. **Ícones**: `icones.test.ts` (fonte de verdade do mapa) — todos os nomes novos têm caminho não vazio e são consumidos pela ilha; `janela` substitui o quadriculado atual; nenhum nome desconhecido.
- **Navegador real** (browser QA, mesma escala da Fase 14): 320/390/768/1024/1440/1920 px; trilho lateral e mobile; `scrollWidth === innerWidth`; foco visível; contadores operam; tela de resultado inalterada.
- Os testes **antigos de 5 etapas** (`Etapa 1 de 5`, `assistente-progresso-segmento`, `TOTAL_ETAPAS=5`) passam a validar 3 etapas. Os testes novos **não** substituem os testes de motor puro — só a ilha e o build sofrem a troca.

## Out of Scope

- Motor puro (`calcularAssistente`, `TAXAS_SOL`, coeficientes, `respostasDe`) — **fora** desta fase. A única mudança em `lib/assistente.ts` é o novo mapeamento de `etapaInicial` para 0–3 (3 etapas + Resultado).
- Contrato de URL — **fora** desta fase.
- Cartões de Aparelhos em destaque do resultado, leitura da capacidade, fatores, suposições, orientações, aviso do primitivo `Aviso`.
- Estilo do resultado, scroll, posição dos cartões, grades de 4/2/1 — tudo igual hoje.
- Texto, imagens, cores novas além das do sistema.
- Tela de Resultados das outras páginas (home, catálogo, comparação).
- Protótipo: a rota `/prototipo-fase15` não existe no site; o arquivo fica em `.scratch/prototipo-fase15/rodada1.astro`, fora do build. Nenhum outro arquivo de protótipo ou asset novo.

## Further Notes

- A variante C escolhida tem uma coluna lateral de 13 rem à esquerda e conteúdo a direita. No celular a coluna lateral vira faixa compacta horizontal no topo.
- O bloco "Ambiente e sol" tem **duas** perguntas na mesma etapa; a nota "Não sei" (assumimos sol à tarde) fica como nota abaixo do grupo.
- O trilho de 3 etapas é independente do resultado; a etapa 4 é a conclusão — o `Resultado` aparece como 4º marco, não como 4ª etapa.
- O protótipo mostra **todas** as variantes com os mesmos ícones inline; o fallback "letras" (A–F, S/M/T/D/?) é mostrado mas não está na spec como regra — só como referência; o resultado esperado é ícones de linha.
- A spec destina os ícones a `lib/icones.ts` (fonte única): novos `quarto`, `sala`, `escritorio`, `cozinha`, `comercio`, `integrado`, `sem-sol`, `manha`, `tarde`, `eletronicos`; `janela` substitui o quadriculado atual; `dia-todo` reaproveita `sol` e `nao-sei` reaproveita `ajuda` (sem novas chaves). `lampada`, `pessoas`, `area` etc. mantêm os nomes atuais.
- Não criar `ADR-NNNN` — a fase não muda arquitetura.
- O protótipo não fica dentro do build; o arquivo `.scratch/prototipo-fase15/rodada1.astro` é o artefato primário. A rota `apps/site/src/pages/prototipo-fase15.astro` saiu do site no fechamento do grill.
