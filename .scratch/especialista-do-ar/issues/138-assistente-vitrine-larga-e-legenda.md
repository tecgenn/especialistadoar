# 138 — Assistente: vitrine de resultado em largura total e legenda com folga

**What to build:** corrigir dois desvios visuais do resultado do `/assistente/` observados
depois da Fase 15: a vitrine de Aparelhos herdou a coluna estreita ao lado do trilho
lateral e encolheu o Cartão de Aparelho de 20 rem para 16,25 rem, fazendo `9.000 BTU/h`
quebrar; e a `<legend class="assistente-legenda">` ficou colada ao primeiro cartão, com
o contorno de foco invadindo o texto. A correção é geométrica, não tipográfica: a
leitura do resultado continua na coluna de conteúdo, mas a vitrine de Aparelhos abre
uma linha seguinte em toda a largura do shell, com a mesma grade 1/2/4 e a mesma
largura dos cartões da home. No desktop, até 4 cartões permanecem na mesma linha
horizontal. A legenda recebe entrelinha 1,6 e 8 px de margem inferior.

**Blocked by:** —

**Skills:** `impeccable` — `reference/layout.md`, `reference/adapt.md`,
`reference/polish.md` e `reference/craft-floor.md`. `agent-browser` (CLI global) —
QA em navegador real nas seis larguras.

**Status:** done

- [x] A vitrine de Aparelhos e o CTA do resultado saem da coluna de conteúdo e
  ocupam `grid-column: 1 / -1` na linha seguinte do grid do Assistente; o trilho
  continua `sticky` e alinhado à leitura.
- [x] A grade dos cartões permanece 1/2/4, igual à home; até 4 cartões ficam na mesma
  linha horizontal no desktop e cada cartão tem a mesma largura do cartão da home.
- [x] A fonte e a placa 2×2 do Cartão de Aparelho não mudam.
- [x] `.assistente-legenda` usa `line-height: 1.6` e `margin-bottom: 8 px`; há 8 px
  livres entre a legenda e o primeiro cartão em 320/390/768/1024/1440/1920 px.
- [x] Testes da ilha cobrem quatro cartões e a separação entre leitura e vitrine;
  testes de build cobrem a grade larga e a folga da legenda.
- [x] QA em navegador real nas seis larguras, sem overflow e com foco visível.
- [x] `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados.
