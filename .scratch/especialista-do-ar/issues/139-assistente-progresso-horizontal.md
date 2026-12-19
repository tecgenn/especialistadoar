# 139 — Assistente: progresso horizontal acima do conteúdo

**What to build:** corrigir a decisão estrutural registrada no ticket 138. O progresso
do `/assistente/` deixa de ocupar uma coluna lateral `sticky` e passa a ser uma faixa
horizontal no fluxo, acima de `.assistente-conteudo`. No desktop, `Etapa N de 3` e os
quatro marcos (`Ambiente e sol`, `Tamanho e pessoas`, `Equipamentos`, `Resultado`)
ocupam uma grade horizontal; a faixa rola com a página, não é fixa e não consome a
largura da leitura nem da vitrine. No celular, a barra compacta atual de três
segmentos permanece. O motor, o contrato de URL, a ordem do resultado e o conteúdo
dos Aparelhos em destaque não mudam.

**Blocked by:** 138.

**Skills:** `impeccable` — `reference/layout.md`, `reference/adapt.md`,
`reference/polish.md` e `reference/craft-floor.md`. `agent-browser` (CLI global) —
QA em navegador real nas seis larguras.

**Status:** done

- [x] `.assistente-layout` usa uma coluna no desktop; `.assistente-progresso` fica
  na linha 1, `.assistente-conteudo` na linha 2 e a vitrine na linha 3.
- [x] O progresso é `position: static`, rola com a página e não sobrepõe nem reduz
  a largura da leitura ou dos cartões.
- [x] No desktop, os quatro marcos ficam em uma linha horizontal com conectores de
  1 px; no celular, a faixa compacta de três segmentos não muda.
- [x] Testes da ilha e de build cobrem a ordem progresso → conteúdo e o CSS do
  progresso horizontal.
- [x] QA em navegador real nas seis larguras: sem overflow, sem sobreposição, foco
  visível, marcos alinhados, conectores ligados, legenda com 8 px de folga e até 4
  cartões na mesma linha com a mesma largura da home.
- [x] `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md`
  sincronizados.

## Comments

- **2026-12-18 — superado pelo ticket 140:** a barra de progresso horizontal (`Etapa N de 3` e os quatro marcos) sai por completo na página única; a decisão de largura total do conteúdo e dos cartões de Aparelhos continua valendo no 140.
