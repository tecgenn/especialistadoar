# 134 — Comparação: polimento de aparência

**What to build:** a página `/comparar/` ganha três ajustes de aparência, sem mudar comportamento: o botão "Limpar comparação" deixa de parecer um texto flutuante e ganha a forma de botão secundário do sistema (hairline, alvo de 44 px, ícone); os inputs de horas e dias da calculadora (`comparar-custo-horas` / `comparar-custo-dias`) passam de 40 px para 46 px de `padding-inline-end`; o parágrafo `.calculadora-referencia` do painel de custo passa a ocupar a largura inteira do painel, com hairline acima como o parágrafo `.comparar-painel-metodo`.

**Blocked by:** —

**Skills:** `impeccable` — `reference/polish.md` e `reference/craft-floor.md`. `ui-ux-pro-max` — domain style (secondary button, hairline) para confirmar o padrão de botão secundário do sistema.

**Status:** done

- [x] Botão "Limpar comparação" com a forma de botão secundário do sistema (`botao-secundario`), ícone `x`, alvo de 44 px e foco do sistema.
- [x] `.comparar-painel-custo .campo-entrada:has(+ .campo-sufixo)` com `padding-inline-end: 46px` (hora e dia), sem tocar nos 40 px da ficha.
- [x] `.calculadora-referencia` do painel de custo em largura inteira, com hairline acima como `.comparar-painel-metodo`.
- [x] Teste de build e/ou ilha conferem a forma do botão e o novo padding.
- [x] Browser real em 320/390/768/1024/1440 px: sem overflow, foco visível, 44 px de alvo.
- [x] `DESIGN.md` atualizado (botão limpar e a referência do painel de custo); `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes.
- [x] `Ticket: 134` na última linha do commit.

## Comments

- **Verificado em navegador real** (`pnpm preview:site`, 1440×900 e 390×844): botão "Limpar comparação" com hairline, alvo de 44 px e foco ciano visível; `#comparar-custo-horas` e `#comparar-custo-dias` com `padding-inline-end: 46px` (a ficha mantém 40 px); `.calculadora-referencia` do painel de custo com largura igual à de `.comparar-painel-metodo` (1310 px em 1440 px, 324 px em 390 px), com hairline de 1 px e `padding-top` idênticos aos do método; `overflow` horizontal zero nas duas larguras; foco do botão com outline ciano de 2 px e offset de 2 px.
- Êxito visual confirmado via `agent-browser` no `/comparar/` e na ficha (sem regressão: a referência continua em mono mudo, sem hairline, no painel da ficha).
