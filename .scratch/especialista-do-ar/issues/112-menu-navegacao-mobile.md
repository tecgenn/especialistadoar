# 112 — Navegação no celular: menu sanduíche

**What to build:** abaixo de 900 px a faixa de navegação que rola na horizontal dá lugar a um menu completo. Um botão de 44 px abre um painel sólido logo abaixo do cabeçalho, com os itens de seção em 56 px (ícone + rótulo), um link de busca para o catálogo e os destinos institucionais. O painel fecha com `Esc`, com um toque fora e ao escolher um destino; o foco vai ao primeiro item ao abrir e volta ao botão ao fechar. Em nenhuma largura a home rola na horizontal.

**Blocked by:** 111 (marca, ícones e barra sticky).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/harden.md`, `reference/audit.md`. `design-taste-frontend` — `references/layout-v4.md` e `references/motion.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "mobile navigation drawer menu" --domain ux`.

**Status:** done

## Estrutura

- [x] Botão de menu visível abaixo de 900 px: 44 px, ícone de 24 px, `aria-expanded`, `aria-controls` e nome acessível que alterna "Abrir menu de navegação" / "Fechar menu de navegação"
- [x] Painel sólido (`--giz`), aberto abaixo do cabeçalho, sem cobrir a página inteira e sem `backdrop-filter`
- [x] Itens de 56 px com ícone + rótulo, na mesma ordem da navegação de desktop, incluindo "Análises" só quando houver Análise publicada
- [x] Link "Buscar aparelhos" com ícone de lupa, levando ao catálogo, e uma linha com os destinos institucionais
- [x] Acima de 900 px o botão e o painel não existem no layout e a navegação horizontal continua

## Comportamento e acessibilidade

- [x] Abrir move o foco ao primeiro item; fechar devolve o foco ao botão
- [x] `Esc` fecha; clique/toque fora fecha; escolher um link fecha
- [x] O painel não prende o foco: o resto da página continua alcançável pelo teclado
- [x] Nenhuma animação de altura; abertura/fechamento por visibilidade e um fade curto de 120 ms desligado em `prefers-reduced-motion`
- [x] Sem JavaScript, os links continuam acessíveis: o painel fica visível e estático, ou os itens seguem numa lista no fluxo (escolher a solução mais simples e declarar no comentário do ticket)
- [x] `aria-current="page"` preservado no item da rota atual
- [x] Contraste AA no painel; foco ciano de 2 px
- [x] 0 px de overflow horizontal em 320/390/414/768 px; `scrollWidth === innerWidth`

## Testes e documentos

- [x] Teste de build confere o botão com `aria-expanded="false"`, o vínculo com o painel e os quatro destinos no HTML
- [x] `DESIGN.md`: seção "Cabeçalho e navegação" reescrita — menu sanduíche abaixo de 900 px, alvos, comportamento e a remoção da faixa rolável; `Don't` de rolagem horizontal no cabeçalho
- [x] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 112` na última linha

## Comments

**Sem JavaScript (decisão do #112).** A solução mais simples foi escolhida: o
painel continua no DOM e, sem o flag `data-menu="js"` gravado no `<head>` antes
da primeira pintura, ele fica **estático, numa segunda linha do cabeçalho**, com
as seções, o link de busca e os institucionais no fluxo. O botão some nesse
estado — sem script não há o que alternar. Com o flag, acima de 900 px o painel
é a fileira horizontal de sempre e, abaixo disso, sai do fluxo e sobrepõe a
página, fechado até o botão abrir. Nada de `hidden` no HTML: o HTML servido é o
mesmo em todos os modos, e a diferença é só de CSS.

**Extras de comportamento não pedidos no ticket:** ao passar para ≥ 900 px com o
painel aberto, o estado volta a "fechado" (o painel deixa de existir no layout);
o fade não tem atraso sob `prefers-reduced-motion` (a regra global só zerava a
duração, então o `visibility` esperava 120 ms).

**Verificação em navegador (agent-browser, build local):** `scrollWidth ===
innerWidth` em 320, 390, 414, 768, 900, 1024 e 1440 px; botão 44 × 44 px com
ícone de 24 px e linhas de 56 px; abrir leva o foco ao primeiro item, `Esc`
fecha e devolve o foco ao botão, toque fora e clique em link fecham; `Tab` sai
do painel e alcança a marca e o conteúdo; acima de 900 px o botão não é
renderizado no layout e a fileira continua horizontal; sem o flag, o painel fica
estático no fluxo (cabeçalho de 433 px em 390 px) e nenhum link se perde.
