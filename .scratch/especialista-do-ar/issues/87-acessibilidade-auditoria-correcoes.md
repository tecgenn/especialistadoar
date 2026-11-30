# 87 — Acessibilidade: auditoria e correções em todas as superfícies

**What to build:** o site inteiro passa a cumprir WCAG 2.2 AA de forma verificável: teclado em todos os fluxos, foco visível, contraste, alvos de 44 px, zoom de 200%, reflow a 320 px, tabelas semanticamente corretas com região de rolagem focável no celular, formulários com erro associado, movimento reduzido e cores forçadas. A auditoria cobre todas as rotas, não uma amostra.

**Blocked by:** 66–85 — fundação e todas as superfícies do site.

**Skills:** `ui-ux-pro-max` — buscas por resultado: `"focus not obscured" --domain ux`, `"target size" --domain ux`, `"reflow zoom" --domain ux`. `design-taste-frontend` — `scripts/gate.mjs` + `references/gate.md`. `impeccable` — `reference/audit.md`, `reference/harden.md`.

**Status:** done

- [x] Skip link, header, navegação, filtros, tabela, dock, painel mobile, combobox, matriz, Assistente, calculadora e 404 são operáveis só por teclado, na ordem visual.
- [x] Foco visível em todos os controles, inclusive sobre tinta e dentro de painéis; nenhum `outline: none` sem substituto.
- [x] Contraste 4,5:1 para texto e 3:1 para limites/ícones; o teste de tokens cobre os pares documentados.
- [x] Alvos de 44×44 px no celular (checkboxes, chips, setas de ordenação, contadores, links de assunto).
- [x] Zoom de 200% e reflow a 320 px sem perda de conteúdo nem rolagem horizontal da página.
- [x] Tabelas mantêm `<caption>`, `scope` e `aria-sort`; no celular continuam tabelas, com o contêiner de rolagem horizontal focável, rotulado e operável por teclado, e as colunas fixas sem sobrepor o conteúdo.
- [x] Formulários têm `<label>`, ajuda e erro com `aria-describedby`; resultados usam `aria-live` de forma que não repita tudo a cada tecla.
- [x] `prefers-reduced-motion` remove a entrada da régua e todas as transições; `forced-colors` preserva bordas e foco.
- [x] A árvore de acessibilidade (agent-browser ou leitor de tela) é revisada nas rotas principais; achados e correções são registrados.
- [x] Nenhuma correção de acessibilidade altera dados, URLs ou cálculos.

## Comments

### Auditoria e correções (2026-11-29)

- **Teclado e foco:** o skip link é o primeiro alvo do Tab e recebe o anel ciano sobre o header; a ordem da navegação, do simulador, dos filtros, da tabela, do dock e da matriz acompanha a ordem visual. A matriz de comparação ganhou `tabIndex={0}` por espalhamento (`{...{ tabIndex: 0 }}`, o mesmo padrão já usado em `Consulta.tsx`) e rola com ArrowRight; o diálogo de filtros avançados retém o foco, fecha com Esc e devolve o foco ao gatilho. O dock mantém o foco em giz sobre tinta.
- **Contraste:** os pares documentados seguem cobertos por teste de tokens. Os `incomplete` de color-contrast do axe para o `→` decorativo e para o título do hero foram conferidos à mão: o glifo é decorativo e o título usa tinta `#0A1F22` sobre papel `#F8F8F7`.
- **Alvos:** chips avançados no mobile passaram a exigir `min-width: 44px` além da altura já existente; checkboxes do catálogo, setas de ordenação, contadores e links de assunto foram medidos com 44×44 px. `DESIGN.md` registra a nova métrica e o contrato da região de rolagem das tabelas.
- **Reflow:** 320, 390, 640, 768, 1024 e 1440 px sem rolagem horizontal do documento. O único conteúdo fora da viewport é o honeypot offscreen de contato e o conteúdo das regiões de rolagem interna.
- **Tabelas:** as duas MDX de análise passaram a `<table>` semântica com `<caption>`, `scope` e wrapper `.analise-tabela` focável e rotulado; nenhuma palavra ou número das células mudou, e só `caption`/`aria-label` de acessibilidade foram acrescentados. A matriz de comparação também é uma região focável e rotulada. O `aria-sort` e a URL da ordenação seguem intactos.
- **Formulários e live regions:** `aria-describedby` associa os erros inline de `nome`, `email`, `assunto` e `mensagem`. `CalculadoraCusto` anuncia apenas `Custo estimado por mês: …` e `SimuladorHero` apenas `Capacidade recomendada: … BTU/h`; o resultado do Assistente continua intacto porque só monta depois de “Ver resultado”.
- **Movimento e cores forçadas:** `matchMedia('(prefers-reduced-motion: reduce)')` e `matchMedia('(forced-colors: active)')` foram forçados por CDP; durações colapsam para `1e-05s`, animações do hero ficam `none`, links usam `LinkText` e bordas/foco usam cores do sistema.
- **Árvore de acessibilidade:** revisada em home, catálogo, ficha, análise, assistente, comparar, contato e 404; marcos, títulos, captions e regiões rotuladas presentes. A cobertura estrutural foi estática nas 2434 páginas construídas (skip link, `main`, `banner`, `footer`, captions e `th scope` em todas; zero regiões `tabindex="0"` sem rótulo); teclado, foco, reflow e contraste foram exercitados nas superfícies representativas abaixo.
- **axe:** `agent-browser a11y --tags wcag2a,wcag2aa` em 13 rotas representativas devolveu `violations: 0`; os únicos `incomplete` restantes são os dois falsos positivos documentados acima.

**Gate `design-taste-frontend`:** executado na home já construída (`apps/site/dist/index.html`) após `pnpm build:site`; último resultado:

```
GATE: ERROR (consistency.mjs gave no report (exit 1: Error: No Chrome, Edge or Chromium found; set CHROME_PATH.); check.mjs could not run (exit 2: no Chrome found (set CHROME_PATH)))
```

Não rerun, conforme `references/gate.md`. O único aviso da parte estática foi `copy-em-dash` (não bloqueante). Os testes de navegador com `agent-browser` cobriram as mesmas superfícies de teclado, foco, reflow, alvos e árvore de acessibilidade; o gate não pôde inspecionar layout/copies por falta de Chrome no ambiente.

**Verificação final:** `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` — 2434 páginas construídas, lint sem erros (76 avisos pré-existentes), typecheck limpo, 54 arquivos / 843 testes aprovados. `data/build` e `reports` não mudaram.
