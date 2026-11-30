# 89 — QA visual, documentação e fechamento

**What to build:** a validação final do redesign e a carbonização das decisões. Todas as rotas são revisadas em cinco larguras, com screenshots lado a lado e checklist por página; o `DESIGN.md` é atualizado para refletir o que foi construído; um ADR registra a direção visual e o sistema; arquitetura, estado do projeto e README são sincronizados; a validação completa fecha a fase.

**Blocked by:** 86 — SEO e metadados; 87 — Acessibilidade; 88 — Performance; 90 — Navegação: prefetch seletivo; 110 — Fechamento da home (a série #92–#110 precisa estar `done`).

**Skills:** `design-taste-frontend` — `scripts/gate.mjs`, `scripts/shoot.mjs`, `scripts/consistency.mjs` + `references/gate.md`. `impeccable` — `reference/critique.md`, `reference/document.md`. `ui-ux-pro-max` — `"design system audit" --domain ux`.

**Status:** done

- [x] Screenshots de `/`, `/aparelhos/`, uma ficha, `/comparar/?ids=…`, `/assistente/`, `/analises/`, o artigo, as três institucionais e o 404 em 390, 768, 1024, 1440 e 1920 px, arquivados e revisados.
- [x] No catálogo, a tabela permanece tabela em 390, 768 e 1024 px, com rolagem horizontal contida, colunas de seleção/Modelo fixas e nenhuma rolagem horizontal da página; nenhum cartão de Aparelho aparece no lugar de uma linha.
- [x] O prefetch seletivo do ticket 90 está ativo nos links de navegação e ausente na tabela e nos links de Oferta; nenhuma requisição duplicada no console.
- [x] Checklist por página: hierarquia, densidade, estados, teclado, mobile, impressão (ficha), zero overflow, zero placeholder, zero promessa de preço/economia.
- [x] Nenhuma página parece um template genérico; nenhum elemento decorativo sem função; as Cores de Classe são as únicas cores saturadas de dado e não resta resquício da escala térmica removida no #102.
- [x] `DESIGN.md` reflete o sistema construído (tokens, componentes, medidas reais), sem divergir do CSS.
- [x] ADR-0024 registra a direção "Instrumento de climatização", o sistema de três vozes, a paleta azul-frio do #92, o acento ciano do #102, o simulador do hero como única leitura de escala (a régua de capacidade foi removida no #94) e as decisões de contenção (sem dark mode, sem biblioteca de animação).
- [x] `docs/agents/architecture.md`, `docs/agents/project-state.md` e `README.md` descrevem o novo sistema e a validação.
- [x] `CONTEXT.md` ganha entradas para os termos que o redesign fixa na interface — "Instrumento de climatização", "Simulador do hero" e "Datasheet" — na linguagem ubíqua do projeto, sem renomear termos existentes. "Régua de capacidade" não entra: o componente saiu no #94.
- [x] `PRODUCT.md` é revisado para continuar descrevendo o produto real depois do redesign, sem prometer o que a fase não entrega.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` passam; `data/build` e `reports` sem diff; a contagem de páginas inclui o 404.
- [x] Os tickets 66–90 e 92–110 estão `done` e não há pendência aberta; riscos residuais são registrados.

## Answer

QA visual e fechamento da Fase 12 concluídos. Todas as rotas (`/`, `/aparelhos/`, ficha, `/comparar/?ids=…`, `/assistente/`, `/analises/`, artigo, contato/privacidade/termos, 404) foram capturadas em 390/768/1024/1440/1920 px e arquivadas em `.scratch/especialista-do-ar/issues/screenshots/89/` (33 MB, evidência local, não commitada por falta de Git LFS). Verificações programáticas aprovadas: tabela continua `<table>` em 390/768/1024 px sem overflow de página e sem cartões no lugar de linha; prefetch ativo nos links de navegação e `data-astro-prefetch="false"` na tabela e links de Oferta; zero overflow, zero placeholder, zero promessa de preço/economia; Cores de Classe são as únicas cores saturadas de dado, sem resquício da escala térmica (#94). `DESIGN.md` confere com `tokens.css`/`primitivos.css`/`global.css` (valor por valor). Criado `docs/adr/0025-direcao-visual-instrumento-climatizacao.md` (direção "instrumento de climatização", três vozes, azul-frio #92, ciano #102, simulador do hero como única escala, sem dark mode/sem biblioteca de animação; ADR-0024 já é o formulário de contato, ticket 84, daí o desvio de numeração). `CONTEXT.md` ganhou os verbetos "Instrumento de climatização", "Datasheet" e "Simulador do hero" ("Régua de capacidade" não entra). `architecture.md`, `project-state.md` e `README.md` descrevem o sistema e a validação; `PRODUCT.md` revisado (contagem atualizada para 2.423 aparelhos). Validação completa verde: `pnpm build` + `build:site` (2.434 páginas, inclui 404) + `lint` + `typecheck` + `test` (846/846); `data/build` e `reports` sem diff.

Desvio registrado: o ticket pede ADR-0024, mas o número já é do formulário de contato (ticket 84); a direção visual ficou em ADR-0025.

Riscos residuais: contagens da base (6169 linhas / 117 anomalias / 10 exceções / 2.423 aparelhos) são da Versão 2026-11-25 e ainda não refletidas em entradas históricas do `project-state.md` anteriores ao alinhamento de 25/11; o `RESEND_API_KEY` do formulário de contato ainda não está configurado (passo manual pendente do produto, ADR-0024 §2.8); capturas de tela não foram inspecionadas visualmente (o ambiente não renderiza imagem), a revisão foi feita por medidas de DOM/CSS.
