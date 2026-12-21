# 144 — Comparação: estado vazio em largura maior e duas frases

**What to build:** em `/comparar/`, a frase do estado vazio ocupa a largura disponível, sem `max-width`, e as duas frases ficam em linhas separadas no desktop (≥ 900 px) e juntas no celular. O texto, a ordem das frases, a ação "Ver todos os aparelhos" e o restante do estado vazio não mudam.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md` e `reference/polish.md`. `agent-browser` (CLI global) — conferência em 1440 px e 390 px.

**Status:** done

- [x] `.estado-vazio-frase` sem `max-width`, ocupando a largura disponível.
- [x] As duas frases do estado vazio de `/comparar/` aparecem em linhas separadas a partir de 900 px e inline abaixo disso, sem mudar o texto.
- [x] Teste de build do estado vazio atualizado; `DESIGN.md` atualizado no mesmo commit.
- [x] `Ticket: 144` na última linha do commit.

## Comments

- **2026-12-19** — `primitivos.css` removeu o `max-width` de `.estado-vazio-frase` e define `.estado-vazio-frase-linha` inline com bloco a partir de 56.25 rem (900 px); `Comparar.tsx` separa as duas frases em spans. QA em navegador real: em 1440 px as linhas são `block`, a frase ocupa 1344 px com `max-width: none`; em 390 px as linhas são `inline`, largura 358 px e zero overflow. Texto e ação preservados; `comparar-ilha.test.tsx` verde. Commit `Let the comparison empty state span the full width with two lines`, com `Ticket: 144` na última linha.
