# 136 — Assistente: trilho lateral e três etapas

**What to build:** a página `/assistente/` deixa de ser um wizard de 5 etapas e vira um de **3 etapas**: Ambiente e sol → Tamanho e pessoas → Equipamentos → Resultado. Na tela (desktop, acima de 60 rem), um trilho lateral sticky à esquerda mostra `Etapa N de 3` em mono acima de uma lista vertical de 4 itens (3 etapas + marco de resultado), com nó 28 px por item (done = checkmark azul-frio, atual = contorno ciano, futuro = hairline mineral) conectado por uma linha 1 px. No celular (até 60 rem), o trilho vira uma faixa compacta no topo: barra de 3 segmentos + texto `Etapa N de 3` em maior (cerca de `--texto-ui`), sem nomes longos, com `role="progressbar"` em ambos os formatos. O `etapaInicial` (em `lib/assistente.ts`) passa a devolver o índice 0–3 da primeira etapa incompleta: `0` sem `ambiente` ou `sol`, `1` sem área ou `pessoas`, `2` sem contador, `3` (Resultado) com tudo respondido. A navegação passa a ser explícita: `Continuar` (etapa 3: `Ver resultado`) com `aria-disabled="true"` e o motivo visível, `Voltar` com o foco no `h2` da etapa, e a seleção de cartão/chip nunca avança sozinha. O texto "Responda cinco perguntas" da página, do metadata, do FAQ da home, do CTA da Análise e de README/CONTEXT passa a falar em **três etapas**. A tela de resultado e os cartões de Aparelhos em destaque continuam intactos — só o marco de conclusão no trilho muda.

**Blocked by:** 135.

**Skills:** `impeccable` — `reference/layout.md` (trilho e coluna), `reference/adapt.md` (mobile), `reference/polish.md` e `reference/craft-floor.md`. `design-taste-frontend` — `references/layout-v4.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "compact vertical stepper progress" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "sticky sidebar content column" --domain ux` e `--stack react`.

**Status:** done

- [x] `TOTAL_ETAPAS = 3` e `SEGMENTOS = [0, 1, 2]`; `etapaInicial` devolve `0` sem `ambiente` ou `sol`, `1` sem área ou `pessoas`, `2` sem contador, `3` com tudo respondido.
- [x] `role="progressbar"` com `aria-valuemax=3` e texto acessível (`Etapa N de 3` / `Resultado`) — desktop: sidebar sticky; mobile (≤ 60 rem): barra compacta.
- [x] Etapa 1 — Ambiente e sol: sidebar `1`, dois `<fieldset>` ("Onde você vai usar o ar-condicionado?" / "Qual é a incidência de sol?"). `h2` da etapa.
- [x] Etapa 2 — Tamanho e pessoas: sidebar `2`, formas de área + campo de área + pessoas segmentado. `h2` da etapa.
- [x] Etapa 3 — Equipamentos: sidebar `3`, três contadores com ícones novos + `Ver resultado`.
- [x] Resultado (4º marco, tela índice 3): `✓` em azul-frio no trilho, `Voltar` → Etapa 3, `Recomeçar` mantido, trilho mostra `Resultado`.
- [x] Navegação explícita em todas as etapas; `Voltar`/`Continuar` com foco no `h2` e foco de retorno no avanço; `aria-disabled` + motivo em mono abaixo, e o botão continua clicável para revelar o erro.
- [x] Página, metadata, FAQ da home, CTA da Análise, README e CONTEXT com copy de **três etapas** ("Responda em três etapas …" / metadata).
- [x] Testes da ilha (3 etapas, foco, navegação, aria-disabled, aria-pressed, etapa inicial) e build (`role="progressbar"` com `aria-valuemax=3`, `Etapa 1 de 3`, seletor 3 etapas, copy de três etapas no lugar de "Responda cinco perguntas", nenhuma rota `prototipo-fase15`) passam.
- [x] Navegador real em 320/390/768/1024/1440/1920 px: trilho sidebar/mobile correto, sem overflow, foco visível.
- [x] `DESIGN.md` atualizado (trilho lateral, 3 etapas, segmentado) no mesmo commit.
- [x] `Ticket: 136` na última linha do commit.

## Comments

- **2026-12-18 — superado pelo ticket 140:** a página única (variante A aprovada) remove o trilho, o progresso, `Continuar`/`Voltar` e o estado de etapa; os três grupos numerados (`01 Ambiente e sol`, `02 Tamanho e pessoas`, `03 Equipamentos`) e o resultado ao vivo no painel lateral ficam no 140, e `etapaInicial` sai do motor. A copy de três etapas e os cartões compactos do 135 continuam valendo.
