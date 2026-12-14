# 125 — Classe: paleta vibrante única e texto por contraste

**What to build:** a letra da Classe passa a ler como escala em todas as superfícies. Os tokens `--classe-a` … `--classe-f` recebem a paleta curada de `filtros.json` (A `#16a34a`, B `#2563eb`, C `#ca8a04`, D `#ea580c`, E e F `#dc2626`) e a etiqueta de Classe escolhe a cor do texto por contraste: branco em A, B, E e F, `--tinta` em C e D. Tabela, cartão, ficha e comparação herdam sem escolher cor por conta própria.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/color.md` e `reference/craft-floor.md` (contraste). `ui-ux-pro-max` — `--domain ux`, busca "color contrast badge label".

**Status:** ready-for-agent

- [ ] `--classe-a` … `--classe-f` iguais a `filtros.json`; nenhum tom apagado restante.
- [ ] A etiqueta de Classe decide a cor do texto num lugar só e nenhum consumidor define cor própria.
- [ ] Contraste mínimo de 4,5:1 nos seis pares letra/fundo, medido.
- [ ] Teste de build afirma a classe de texto certa por Classe.
- [ ] `DESIGN.md`: "Classe energética" com os seis hex e a regra de contraste.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [ ] `Ticket: 125` na última linha do commit.
