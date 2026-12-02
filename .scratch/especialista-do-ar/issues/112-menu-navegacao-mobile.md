# 112 — Navegação no celular: menu sanduíche

**What to build:** abaixo de 900 px a faixa de navegação que rola na horizontal dá lugar a um menu completo. Um botão de 44 px abre um painel sólido logo abaixo do cabeçalho, com os itens de seção em 56 px (ícone + rótulo), um link de busca para o catálogo e os destinos institucionais. O painel fecha com `Esc`, com um toque fora e ao escolher um destino; o foco vai ao primeiro item ao abrir e volta ao botão ao fechar. Em nenhuma largura a home rola na horizontal.

**Blocked by:** 111 (marca, ícones e barra sticky).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/harden.md`, `reference/audit.md`. `design-taste-frontend` — `references/layout-v4.md` e `references/motion.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "mobile navigation drawer menu" --domain ux`.

**Status:** ready-for-agent

## Estrutura

- [ ] Botão de menu visível abaixo de 900 px: 44 px, ícone de 24 px, `aria-expanded`, `aria-controls` e nome acessível que alterna "Abrir menu de navegação" / "Fechar menu de navegação"
- [ ] Painel sólido (`--giz`), aberto abaixo do cabeçalho, sem cobrir a página inteira e sem `backdrop-filter`
- [ ] Itens de 56 px com ícone + rótulo, na mesma ordem da navegação de desktop, incluindo "Análises" só quando houver Análise publicada
- [ ] Link "Buscar aparelhos" com ícone de lupa, levando ao catálogo, e uma linha com os destinos institucionais
- [ ] Acima de 900 px o botão e o painel não existem no layout e a navegação horizontal continua

## Comportamento e acessibilidade

- [ ] Abrir move o foco ao primeiro item; fechar devolve o foco ao botão
- [ ] `Esc` fecha; clique/toque fora fecha; escolher um link fecha
- [ ] O painel não prende o foco: o resto da página continua alcançável pelo teclado
- [ ] Nenhuma animação de altura; abertura/fechamento por visibilidade e um fade curto de 120 ms desligado em `prefers-reduced-motion`
- [ ] Sem JavaScript, os links continuam acessíveis: o painel fica visível e estático, ou os itens seguem numa lista no fluxo (escolher a solução mais simples e declarar no comentário do ticket)
- [ ] `aria-current="page"` preservado no item da rota atual
- [ ] Contraste AA no painel; foco ciano de 2 px
- [ ] 0 px de overflow horizontal em 320/390/414/768 px; `scrollWidth === innerWidth`

## Testes e documentos

- [ ] Teste de build confere o botão com `aria-expanded="false"`, o vínculo com o painel e os quatro destinos no HTML
- [ ] `DESIGN.md`: seção "Cabeçalho e navegação" reescrita — menu sanduíche abaixo de 900 px, alvos, comportamento e a remoção da faixa rolável; `Don't` de rolagem horizontal no cabeçalho
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 112` na última linha
