# 88 — Performance: orçamento de fontes, CSS e imagens

**What to build:** o redesign não pode custar velocidade. Este ticket mede e garante o orçamento: CSS crítico ≤ 80 KB gzip, fontes ≤ 130 KB no primeiro carregamento (subset `latin`, medido em ~121 KB), zero terceiros, LCP ≤ 2,5 s em 4G, CLS ≤ 0,05 e INP ≤ 200 ms. O custo dominante atual — `consulta.json` com 506 KB (65,7 KB gzip) e o cliente React compartilhado com 401 KB (120,5 KB gzip) — não pode crescer. Se algum número estourar, o ajuste é feito aqui, não deixado para depois.

**Blocked by:** 66–85 — fundação e todas as superfícies do site.

**Skills:** `design-taste-frontend` — `scripts/perf.mjs` + `references/perf.md`. `impeccable` — `reference/optimize.md`. `ui-ux-pro-max` — `"list virtualization" --domain react`.

**Status:** done

- [x] O CSS entregue por página fica dentro do orçamento de 80 KB gzip; partials não usados por uma rota não são carregados nela, quando isso for possível sem duplicar manutenção.
- [x] As três fontes somam ≤ 130 KB no primeiro carregamento; apenas a grotesca latin é pré-carregada; nenhuma fonte de CDN ou peso não usado.
- [x] A rolagem horizontal da tabela no celular é só CSS: nenhum listener, biblioteca ou JS novo é adicionado para isso.
- [x] Não há requisições de terceiros, nem nova dependência de runtime; as ilhas mantêm o mesmo custo de hidratação.
- [x] Imagens têm dimensões explícitas, proporção reservada, `loading="lazy"` abaixo da dobra e formato otimizado; a imagem do topo da Análise usa `fetchpriority="high"` se for o LCP.
- [x] LCP ≤ 2,5 s, CLS ≤ 0,05 e INP ≤ 200 ms em 4G simulado, medidos em home, catálogo, ficha, comparação e artigo.
- [x] Nenhum `backdrop-filter`, filtro caro, sombra grande ou animação de layout no caminho crítico.
- [x] Os números antes/depois e a metodologia são registrados no ticket; qualquer regressão tem justificativa e limite.
- [x] `pnpm build:site` continua gerando as mesmas páginas e a suíte permanece verde.

## Comments

### Medição, correções e resultado (2026-11-30)

**Metodologia.** `pnpm build:site` + servidor estático local com gzip (o mesmo comportamento de um host estático). Chrome 157 headless via CDP, cache desabilitado, `Emulation.setCPUThrottlingRate` 4× e `Network.emulateNetworkConditions` de 4G lento (150 ms de latência, 1,6 Mbps de download, 750 kbps de upload), em 390×844 (DPR 2) e 1440×900 (DPR 1). LCP, CLS e long tasks por `PerformanceObserver`; INP aproximado pelo *Event Timing* de um clique real (botão ou link) depois da carga. Os bytes e a auditoria de imagens vêm do `perf.mjs` da skill `design-taste-frontend` (`--root apps/site/dist`), que confere CSS, fontes, imagens sem dimensões, imagens abaixo da dobra sem lazy e requisições quebradas.

**Antes (mesmo ambiente).** O CLS estourava no desktop: catálogo **0,104** (1440) e **0,030** (390), ficha **0,094** (1440), comparação **0,110** (1440) e **0,052** (390). Três causas: (1) as faces de fallback estavam com `size-adjust` descalibrado — a serifa de fallback era ~20% mais estreita que a Source Serif 4 e o mono ~11% mais largo que a Azeret, então a troca de fonte mudava a quebra de linha e movia seções inteiras; (2) no catálogo, a contagem “2294 aparelho(s)…” só entrava no DOM depois do `consulta.json` e alargava a coluna automática da barra de ferramentas, enquanto o esqueleto de 8 linhas (~52 px cada) era bem mais baixo que a tabela real de 50 linhas (~59,4 px cada); (3) a comparação mostrava um “Carregando a base…” de uma linha e depois trocava pelo estado vazio completo, ~310 px mais alto.

**Depois (4G simulado).**

| Rota | LCP 390 / 1440 | CLS 390 / 1440 | INP 390 / 1440 |
|---|---|---|---|
| Home | 1.356 / 1.376 ms | 0 / 0,011 | 48 / 40 ms |
| Catálogo | 744 / 708 ms | 0 / 0 | 128 / 144 ms |
| Ficha | 820 / 840 ms | 0 / 0,017 | < 16 ms |
| Comparação | 656 / 696 ms | 0 / 0 | < 16 ms |
| Artigo | 908 / 904 ms | 0 / 0,024 | < 16 ms |

**Orçamento de bytes.** CSS entregue por página: **16,4 KB gzip** (um único bundle; teto de 80 KB). O site não tem partials condicionais por rota, então separar o CSS só adicionaria manutenção sem ganho — o bundle inteiro já cabe em 1/5 do teto. Fontes: **3 arquivos, 121,5 KiB** (teto de 130 KiB), subset `latin` variável, nenhuma de CDN, só o arquivo da grotesca pré-carregado. Home transfere **270,6 KiB**, catálogo **308,4 KiB**, artigo **605,3 KiB** (1440) / **261,2 KiB** (390). Zero requisições de terceiros. O `perf.mjs` marca `font families` como FAIL porque conta também as três faces de fallback (`local()`), que não são downloads; arquivos de fonte na rede = 3.

**Correções.**

- `apps/site/src/styles/fontes.css` — `size-adjust` recalibrado pela largura real de avanço, medida no DOM com as fontes carregadas: grotesca **101,7% → 103,7%**, serifa **98,66% → 116,1%**, mono **121,62% → 109,7%**. É o que leva ficha e comparação de 0,094/0,110 para 0,017/0.
- `apps/site/src/components/AnalisesDestaque.astro` e `apps/site/src/pages/analises/[...lista].astro` — as imagens dos cartões de Análise (sempre abaixo da dobra) passam a `loading="lazy"` com `decoding="async"`; a primeira não é mais `eager`. Dimensões e proporção continuam vindo do `<Image>` do Astro.
- `apps/site/src/components/Consulta.tsx` + `apps/site/src/pages/aparelhos/index.astro` — a ilha recebe `totalInicial` (o tamanho do dataset, conhecido no build) e já renderiza a contagem no HTML inicial; o esqueleto passa a ter as 50 linhas da primeira página e a linha do esqueleto usa a mesma altura da linha real (`44 px + padding + hairline`). A barra e a tabela não mudam de geometria quando o `consulta.json` chega.
- `apps/site/src/components/Comparar.tsx` — o estado vazio (título, frase e ação) é o mesmo antes e depois da base; o anúncio “Carregando a base…” fica em `sr-only` enquanto o dataset não chega.
- `DESIGN.md` e `docs/agents/architecture.md` — registram o `size-adjust` como contrato da troca de fonte, a linha da tabela em ~59 px e o esqueleto com a altura da primeira página.

**O que não mudou.** A rolagem horizontal da tabela continua só CSS (`overflow-x: auto` + `overflow-y: clip`, sem listener novo). Nenhuma dependência, listener ou framework foi adicionado; a única alteração de JS foi o estado inicial das duas ilhas, com o mesmo custo de hidratação. A imagem de abertura da Análise continua `eager`, mas **sem** `fetchpriority="high"` porque a medição mostra o `h1` como LCP nas duas larguras; o `fetchpriority` alto competiria com CSS/fonte sem ser o elemento de maior pintura. As animações do hero e do número do simulador já usam só `transform`/`opacity`, e não há `backdrop-filter` nem filtro caro no caminho crítico.

**Verificação final:** `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` — 2.434 páginas (mesmo número de antes), 76 avisos de lint pré-existentes e 0 erros, typecheck limpo, **54 arquivos / 843 testes** aprovados. `data/build` e `reports` não mudaram.
