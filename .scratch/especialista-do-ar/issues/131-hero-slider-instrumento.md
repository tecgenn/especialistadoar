# 131 — Hero: o slider da área como instrumento

**What to build:** o slider `#hero-area` do hero deixa de ter o desenho nativo do navegador e passa a ler como controle de instrumento: régua **pontilhada** de 3 px, preenchimento em gradiente `--brisa` → `--azul-frio` até a alça, **alça vertical** de 16 × 34 px com borda de 2 px em `--azul-frio`, interior em `--brisa` e raio de 6 px, e o valor numa **pílula** `--azul-frio` (levemente maior) com texto branco em mono. Nenhum texto, rótulo, limite ou cálculo novos.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/motion.md` (estado e transição) e `reference/polish.md`. `design-taste-frontend` — `references/inputs.md` ou `references/forms.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "range slider control" --domain ux`.

**Status:** done

- [x] Trilho pontilhado, preenchimento e alça desenhados em CSS; nenhuma imagem.
- [x] Alça vertical com borda `--azul-frio` nas duas famílias de navegador (WebKit e Firefox).
- [x] Valor em pílula `--azul-frio` com texto branco, mono tabular; o mesmo texto de hoje.
- [x] Teclado (setas, Home, End) e toque continuam funcionando; o nome acessível do controle é o `<label for="hero-area">` (Área), preservado.
- [x] Foco visível na alça, no padrão do sistema.
- [x] Em `prefers-reduced-motion: reduce` nenhuma transição roda.
- [x] Nenhum rótulo, limite ou texto novo; o cálculo e o estado inicial não mudam.
- [x] Navegador real em 320/390/768/1024/1440 px: alça dentro do trilho, sem corte e sem overflow.
- [x] Teste de build afirma a presença da pílula do valor e do `input` acessível.
- [x] `DESIGN.md`: "Simulador do hero" com o desenho do slider.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [x] Alça com interior em `--brisa` e borda de 2 px em `--azul-frio` (paridade WebKit/Firefox).
- [x] Pílula do valor um pouco maior: texto em `--texto-pequeno`, altura mínima de 28 px.
- [x] `Ticket: 131` na última linha do commit.

## Comments

- **Correção pós-QA (2026-12-16):** o preenchimento passou a ser uma faixa giz opaca de 5 px com o gradiente de 3 px centrado (`.hero-area-preenchimento`). Antes, o gradiente de 3 px em camada separada tinha as bordas antialias semitransparentes e deixava o pontilhado do trilho aparecer por cima e por baixo no trecho preenchido; o desenho visível (trilho e gradiente de 3 px) não mudou. `DESIGN.md` e a asserção de build acompanham.
