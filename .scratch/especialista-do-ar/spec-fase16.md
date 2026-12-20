# Fase 16 — Identidade visual Ciano Profundo (variante A)

**Status:** done (variante A aprovada em 2026-12-19; inclui o efeito do botão "Ver oferta" aprovado no mesmo dia e a extensão do Assistente do ticket #146 em 2026-12-20; protótipo descartável em `.scratch/prototipo-fase16/`; tickets #142–#146 concluídos)
**Escopo:** a identidade visual de todo o site — paleta, marca com logotipo e título em Manrope 700, cabeçalho sempre escuro, estados de menu, botões, slider do simulador, "Ver oferta" dos cartões de Aparelho, rodapé, abas e seleção —, a correção do cabeçalho em `/aparelhos/` e o ajuste do estado vazio de `/comparar/`. A estrutura, os textos, os dados, os componentes e o comportamento não mudam.
**Contrato visual:** `DESIGN.md` — atualizado em cada ticket, no mesmo commit.
**Tracker:** local, `.scratch/especialista-do-ar/` — spec `spec-fase16.md`, tickets numerados a partir de **#142** (a Fase 15 fechou em #141); a extensão do Assistente é o ticket **#146**.
**ADR:** nenhum novo. As decisões são de apresentação e ficam neste documento.
**Protótipo:** descartável. As cópias servidas em `apps/site/public/prototipo-fase16/` e as tags no `<head>` saem do build; os arquivos de trabalho ficam em `.scratch/prototipo-fase16/`, fora do build.

---

## Problem Statement

Depois de escolher a variante A entre três propostas visuais, o site ainda usa a paleta azul-frio anterior (`#0E6B8A`), o título da marca em Schibsted Grotesk e um cabeçalho que muda de transparente para claro conforme a rolagem. Isso deixa a identidade aprovada só no protótipo:

1. O cabeçalho não é sempre escuro e não tem o logotipo ao lado do título "Especialista do Ar" com "do Ar" na cor do logo.
2. Os menus não usam o hover preenchido de ciano nem o novo item ativo.
3. Os botões, o slider do simulador, o rodapé, as abas e a seleção continuam com os valores antigos.
4. Em `/aparelhos/`, o cabeçalho muda de largura porque a regra da página ampla (`body[data-largura="ampla"] .shell`) também atinge a barra.
5. O botão "Ver oferta" dos cartões de Aparelho é neutro em repouso; o usuário aprovou que ele use a mesma cor inicial, o mesmo hover e o mesmo ativo do botão primário "Continuar no Assistente".
6. Em `/comparar/`, a frase do estado vazio está limitada a `46ch` e junta duas frases num só bloco, em vez de ocupar a largura disponível e separar as duas frases no desktop.

## Solution

Aplicar a variante **A — Ciano Profundo** em todo o site, sem mudar estrutura, conteúdo ou comportamento:

- **Paleta:** azul profundo `#082F49` no cabeçalho, rodapé, hero e superfícies escuras; azul-petróleo `#0F3D5C` como ação primária; ciano `#22D3EE` como acento de interação, com tinta escura `#083344` sobre o ciano; fundos claros quase brancos (`#FFFFFF`, `#F5F8FA`, `#EAF0F5`); foco em `#0E7490` nas superfícies claras e `#67E8F9` no cabeçalho escuro. Todos os pares textuais continuam AA.
- **Marca:** logotipo SVG (metade branca, metade em gradiente `#67E8F9` → `#22D3EE`) à esquerda do título "Especialista do Ar", com "do Ar" em `#22D3EE`; título em **Manrope 700**, subset apenas do texto "Especialista do Ar", com fallback para a grotesca da interface. O logotipo é inline, sem requisição extra.
- **Cabeçalho:** sempre escuro em todas as rotas, sem troca ao rolar; altura, alinhamento e o item ativo permanecem. O menu mobile fica escuro, com o mesmo painel e foco ciano claro. O cabeçalho de `/aparelhos/` volta a respeitar o teto do shell.
- **Menus:** no desktop, hover preenchido de `#22D3EE` com texto `#083344`; item ativo com lavado ciano a 14%, barra inferior de 2 px em ciano, texto branco e ícone ciano; ativo em hover com fundo `#164E63`. No celular, o mesmo painel escuro e o item ativo com barra lateral ciano.
- **Botões e controles:** primário `#0F3D5C` com texto branco; hover/foco `#22D3EE` com `#083344`; ativo `#06B6D4` com `#083344`. Secundário mantém a forma e ganha borda ciano e lavado ciano a 8% no hover. Slider do simulador com preenchimento em gradiente ciano → azul-petróleo, alça com borda azul-petróleo e interior ciano, e pílula do valor em ciano com `#083344`.
- **Ver oferta:** o botão dos cartões de Aparelho (home, catálogo, comparação e Assistente) usa os mesmos estados do primário; seta e texto seguem a cor do estado. O cartão esmaecido do carrossel da home continua neutro, para não competir com o cartão ativo.
- **Rodapé, abas e seleção:** link do rodapé ganha ciano no hover; aba ativa de "Antes de decidir" ganha barra ciano; seleção de texto usa ciano lavado a 28% sobre giz com tinta.
- **Comparação:** `.estado-vazio-frase` sem `max-width` e com largura total; duas frases em linhas separadas no desktop (≥ 900 px), inline abaixo disso.
- **Protótipo:** sai do build; nenhuma rota, tag ou arquivo de protótipo é servido.

## User Stories

1. Como visitante, quero ver o cabeçalho sempre escuro em qualquer página, para a marca ter a mesma presença em todo o site.
2. Como visitante, quero o logotipo à esquerda do título "Especialista do Ar" e "do Ar" na cor do logo, para reconhecer a marca.
3. Como visitante, quero o título da marca em Manrope 700, para a assinatura ter um desenho próprio sem competir com o H1.
4. Como visitante, quero que o cabeçalho não mude ao rolar, para a barra ser estável.
5. Como visitante, quero o cabeçalho de `/aparelhos/` alinhado com o das outras páginas, para a moldura não pular.
6. Como visitante, quero que o menu destaque o item ativo com lavado ciano, barra inferior e ícone ciano, para saber onde estou.
7. Como visitante, quero que o hover do menu preencha o item de ciano com tinta escura, para a interação ser clara.
8. Como visitante no celular, quero o menu escuro com o mesmo destaque, para manter a identidade.
9. Como visitante, quero o botão primário em azul-petróleo e, no hover, em ciano com tinta escura, para a ação ser evidente e legível.
10. Como visitante, quero o botão secundário com borda ciano e lavado ciano no hover, para as ações terem o mesmo acento.
11. Como visitante, quero o slider do simulador com preenchimento ciano → azul-petróleo e valor em ciano, para o controle acompanhar a paleta.
12. Como visitante, quero "Ver oferta" nos cartões com a mesma cor inicial e o mesmo hover do botão primário, para a ação comercial ter o destaque aprovado.
13. Como visitante, quero que o cartão esmaecido do carrossel da home continue neutro, para ele não competir com o cartão ativo.
14. Como visitante, quero o rodapé com a superfície azul profunda e links com hover ciano, para fechar a página na mesma paleta.
15. Como visitante, quero a aba ativa de "Antes de decidir" com barra ciano, para o controle segmentado acompanhar o acento.
16. Como visitante, quero a seleção de texto em ciano lavado com tinta, para a seleção ficar legível.
17. Como visitante em `/comparar/`, quero a frase do estado vazio na largura disponível, para ela usar melhor a página.
18. Como visitante em `/comparar/` no desktop, quero as duas frases em linhas separadas, para ler cada ideia sem misturar.
19. Como visitante no celular, quero as duas frases juntas, para não gastar altura à toa.
20. Como visitante, quero os mesmos textos, dados, links e comportamentos, para a mudança ser só visual.
21. Como mantenedor, quero que os testes de tokens, contraste, fontes e HTML do build confirmem a nova paleta e a marca, para não voltar aos valores antigos.
22. Como mantenedor, quero `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados, para a próxima fase partir do contrato certo.
23. Como mantenedor, quero o protótipo fora do build, para nenhuma rota ou CSS descartável ser publicado.

## Implementation Decisions

- **Paleta:** os tokens de `tokens.css` passam a: `--tinta #0f172a`, `--giz #ffffff`, `--papel #f5f8fa`, `--mineral #eaf0f5`, `--linha #d6e0e8`, `--linha-escura #1f495e`, `--grafite #475569`, `--mudo #5b6b7c`, `--mudo-escuro #b9ccd6`, `--foco #0e7490`, `--foco-texto #0b6b80`, `--profundo #082f49`, `--profundo-2 #0f3d5c`, `--brisa #22d3ee`, `--marfim #f8fafc`, `--azul-frio #0f3d5c`, `--azul-frio-hover #1a5878`, `--azul-frio-ativo #0a2e45`, `--azul-frio-texto #0f4c64`, `--azul-frio-escuro #082f49`, `--frio #1d6a82`, `--frio-texto #1d5b70`, `--frio-lavado #e5f2f6`, `--sombra-sobreposicao` com `rgb(8 47 73 / 0.16)`. Os tokens derivados por `color-mix` acompanham a base.
- **Tokens novos:** `--fonte-marca` (Manrope + grotesca de fallback), `--brisa-tinta #083344` (texto sobre ciano), `--brisa-ativa #06b6d4` (ativo do primário), `--foco-sobre-escuro #67e8f9` (foco no cabeçalho escuro), `--cabecalho-texto #cbd5e1` (item de menu em repouso) e `--cabecalho-ativo-hover #164e63`. A linha do cabeçalho é `color-mix(in srgb, var(--brisa) 30%, transparent)`.
- **Fonte:** a Manrope entra em `fontes.css` como face própria (`font-weight: 600 800`, `font-display: swap`), com um único arquivo de subset do texto "Especialista do Ar" em `src/styles/fonts/`, dentro do orçamento de 130 KB. A face de fallback é a própria Schibsted Grotesk, já carregada; não há CDN nem família de display.
- **Marca no HTML:** o `<a class="marca">` recebe o SVG inline com `aria-hidden="true"` e `focusable="false"` e o `<span class="marca-nome">` com `<span class="marca-do-ar">do Ar</span>`. O nome acessível continua "Especialista do Ar". O clique no topo da home (`data-marca-topo`) não muda.
- **Cabeçalho:** o estado `data-capa` e o script de rolagem de 24 px saem. O cabeçalho é estático em `--profundo`, com a linha inferior ciano translúcida e tinta `--marfim`; a home mantém `largura="capa"` só para o hero full-bleed. O seletor do cabeçalho em `/aparelhos/` fixa `max-width: var(--largura-shell)` sem alterar a largura do `main`.
- **Menu:** as regras de hover/ativo do desktop e do painel mobile passam para o CSS global, sem `data-proto`. O menu mobile mantém o fundo `--profundo` mesmo sem JavaScript.
- **Botões e CTA:** o primário e o "Ver oferta" usam os mesmos estados (repouso, hover/foco, ativo); a seta do CTA acompanha a cor do texto. O esmaecido da home mantém borda, fundo, texto e seta neutros.
- **Slider:** o preenchimento já usa `--brisa`/`--azul-frio`; a pílula do valor passa a `--brisa` com `--brisa-tinta` e peso 600.
- **Comparação:** o markup do estado vazio separa as duas frases em spans irmãos com um espaço textual entre eles; o CSS remove o `max-width`, aplica `width: 100%` e mostra cada frase em bloco a partir de 900 px.
- **Protótipo:** remover as tags do `<head>` de `Base.astro` e a cópia `apps/site/public/prototipo-fase16/`; o diretório de trabalho `.scratch/prototipo-fase16/` permanece fora do build.

## Testing Decisions

- **Comportamento externo:** os testes conferem o HTML gerado e o CSS publicado, não a forma de escrever o CSS.
- **Seams existentes:** `tokens.test.ts` para paleta, contraste, orçamento e faces; `analises-build.test.ts` para o HTML/CSS do cabeçalho, da marca, do cartão e do estado vazio; `primitivos-build.test.ts` para o estado vazio; QA visual com `agent-browser` nas seis larguras.
- **Testes a atualizar:** contraste dos pares novos (`--brisa`/`--profundo`, `--brisa-tinta`/`--brisa`, texto branco/`--azul-frio`), lista de tokens, quatro faces de fonte e orçamento, assinatura da marca em Manrope, ausência de `data-capa`, cabeçalho escuro e hover/ativo do menu, CTA do cartão nos estados novo e esmaecido, e estado vazio da Comparação.
- **Prior art:** os testes de build já leem o HTML e o CSS de `dist/`; os de tokens leem os arquivos de estilo; os de primitivos usam fixture. Nenhum seam novo é necessário.

## Out of Scope

- Layout, textos, componentes, dados, URLs, SEO, acessibilidade estrutural ou qualquer ilha — exceto a extensão do Assistente do ticket #146.
- Variantes B e C do protótipo.
- Mudanças de conteúdo, curadoria, Ofertas ou Análises.
- Novas ilustrações, fontes de display ou animações.
- Correções fora do cabeçalho de `/aparelhos/` e do estado vazio de `/comparar/`.

## Further Notes

- O contraste dos estados novos foi medido no protótipo: `#FFFFFF`/`#0F3D5C` = 11,4:1; `#083344`/`#22D3EE` = 7,41:1; `#083344`/`#06B6D4` = 5,52:1; `#22D3EE`/`#082F49` = 7,68:1; `#CBD5E1`/`#082F49` > 7:1.
- O "Ver oferta" vira ação primária em todos os cartões; o selo escuro da Amazon fica ao lado de um botão escuro. A hierarquia foi aprovada; o estado esmaecido preserva a leitura do carrossel.
- A correção de `/comparar/` é independente do protótipo e vale para qualquer variante.

---

## Extensão — Assistente: etapas, status e seleção (ticket 146, 2026-12-20)

**Status:** done (variante A e seleção ciano aprovadas em 2026-12-20; protótipo descartável em `.scratch/prototipo-fase16/`).

**Escopo:** só a página `/assistente/`. A página única da Fase 15 continua igual — duas colunas iguais no desktop, perguntas à esquerda, resultado ao vivo à direita, cartões e textos existentes preservados; `spec-fase15.md` não muda. O que muda é a separação e o estado das três etapas e a cor dos controles selecionáveis.

### Problem Statement

Na página única, os três grupos numerados ficam muito próximos: a régua de 1 px, o padding de 16 px e o nome do grupo em mono e `--mudo` não deixam claro que são três etapas diferentes. Além disso, a pessoa que começa a responder não vê o que ainda falta preencher para o resultado aparecer; o estado de espera do painel só diz "Complete as respostas para ver a recomendação.". Os botões selecionados usam o lavado antigo e o hover em `--grafite`, que não conversam com o acento ciano da Fase 16.

### Solution

- **Cabeçalho de etapa:** cada seção ganha uma linha `.assistente-secao-cabecalho` com o número `01`/`02`/`03` num tile de 32 px, o nome do grupo em mono maiúsculo e um status à direita. A separação sobe para `padding-block: --esp-7` (32 px) e `gap: --esp-5` (16 px), mantendo a régua de 1 px; a primeira etapa fica sem régua e sem padding no topo.
- **Status sempre visível (variante A aprovada):** `Faltam N respostas`/`Falta 1 resposta` em `--foco-texto` nas etapas obrigatórias pendentes, `Completo` com ícone de check em `--classe-a-forte` quando a etapa termina e `Opcional` no grupo 03 (Equipamentos, cujos contadores ausentes contam como zero). O nome do grupo e o tile acompanham o estado: falta = nome `--foco-texto`, tile com borda `--foco` e fundo `--foco-lavado`; completo = tile com borda `--classe-a-forte` e fundo `--classe-a-lavado`; opcional = `--mudo`. O status é texto, então a informação não depende só da cor.
- **Selecionados em ciano (opção A aprovada):** cartões de opção, segmentos de pessoas e botões de forma usam `--brisa` de fundo com texto e ícone em `--brisa-tinta` e borda/contorno em `--foco`. No hover de item não selecionado, borda `--azul-frio` e lavado ciano a 8%; no hover do selecionado, o preenchimento ciano permanece.
- **Sem mudanças de conteúdo ou estrutura:** textos existentes, ícones, dados, URL, motor, grade de cartões e ordem da página não mudam.

### Implementation Decisions

- O cálculo das faltas usa as mesmas regras do motor: `ambiente` e `sol` no grupo 01; `areaDe(estado) !== null` e `pessoas` no grupo 02; o grupo 03 é sempre `Opcional`.
- O status e o estado do grupo saem de `Assistente.tsx`; o tile e as cores ficam em `global.css`, sem token novo — a paleta já cobre os estados (`--foco`, `--foco-texto`, `--foco-lavado`, `--brisa`, `--brisa-tinta`, `--azul-frio`, `--classe-a-forte`, `--classe-a-lavado`, `--mudo`).
- Contraste dos estados: `--foco-texto`/`--papel` = 5,74:1; `--classe-a-forte`/`--papel` = 5,61:1; `--brisa-tinta`/`--brisa` = 7,41:1; a borda `--foco` sobre `--giz`/`--papel` = 5,0:1, acima de 3:1 para o contorno do selecionado.
- O protótipo das variantes A e B fica em `.scratch/prototipo-fase16/` (fora do build), com capturas de 1440 px.

### Testing Decisions

- `assistente-ilha.test.tsx`: status inicial (`Faltam 2 respostas`, `Faltam 2 respostas`, `Opcional`), atualização para `Falta 1 resposta`/`Completo` conforme as respostas e ícone de check só nas etapas completas.
- `analises-build.test.ts`: HTML publicado com o cabeçalho e o `data-grupo-estado` de cada grupo, status inicial presente, `Opcional` no 03; CSS publicado com `.assistente-secao` em `--esp-7`/`--esp-5`, `.assistente-secao-cabecalho`, tile de 32 px, status em mono e os selecionados em `--brisa`/`--brisa-tinta`.
- QA em navegador real (`agent-browser`) em 320/390/768/1024/1440/1920 px, sem overflow horizontal, conferindo status inicial, atualização ao responder, estado completo e selecionados.

### Out of Scope

- Qualquer mudança em `spec-fase15.md`, no motor puro, no contrato de URL, nos textos existentes, nos ícones ou nos cartões de Aparelhos.
- Outras páginas do site e os demais tokens da Fase 16.
