# 117 — QA visual, documentação e fechamento da Fase 13

**What to build:** fechar a home nova com a mesma régua dos QA da fase: navegador real em seis larguras, teclado e foco, contraste, `axe`, `impeccable detect`, suíte completa e build que reproduz os artefatos. No mesmo commit, sincronizar a documentação normativa com o que foi entregue e registrar o fechamento da fase.

**Blocked by:** 112, 113, 114, 115, 116.

**Skills:** `impeccable` — `reference/audit.md`, `reference/document.md` e `reference/craft-floor.md`. `design-taste-frontend` — `references/gate.md` e `references/perf.md`. `seo-audit` para conferir H1, título, description, canonical e `FAQPage`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "accessibility focus contrast mobile" --domain ux`.

**Status:** ready-for-agent

## Navegador

- [ ] 320, 390, 414, 768, 1024, 1440 e 1920 px sem overflow horizontal (`scrollWidth === innerWidth`) em todas as larguras
- [ ] Ordem da home: campo do hero → Análises → Antes de decidir → faixa final → rodapé
- [ ] Menu mobile: abre, fecha por `Esc`, por fora e por link; foco entra e volta; `aria-expanded` correto
- [ ] Console: 20 m²/tarde devolve 18.000 BTU/h; a ação primária abre o Assistente com `area` e `sol`; a secundária abre `?btu=18000`; funciona com JavaScript desligado
- [ ] Abas: clique e teclado (setas, Home, End); `aria-selected` correto; sem JS as duas listas aparecem
- [ ] Análises: imagens sem corte no aparelho em 1440 e 390; ponto focal respeitado; Oferta só em cartão de Análise
- [ ] Nenhuma seção "Aparelhos em destaque", nenhum seletor de capacidade, nenhum CTA "Encontrar meu ar ideal"
- [ ] Cabeçalho transparente sobre o hero e sólido após rolagem; legível nos dois estados
- [ ] `prefers-reduced-motion`: nenhuma deriva, nenhuma entrada, nenhuma transição de cor animada
- [ ] `axe` sem violações novas; todo texto e contorno atinge AA/3:1; foco sempre visível
- [ ] Screenshots antes/depois em 1440 e 390 anexados ao ticket

## Performance e código

- [ ] Orçamento de fontes revisado e medido (Fraunces incluída); apenas um arquivo pré-carregado
- [ ] Lighthouse mobile no build real (preset mobile, 4x CPU/4G): LCP, CLS, TBT/INP e bytes totais registrados no ticket; se não houver linha de base comparável, rodar o mesmo preset no commit de `main` anterior à fase; piso documentado (LCP ≤ 2,5 s, CLS ≤ 0,05, TBT ≤ 200 ms)
- [ ] Nenhum pacote novo de UI, ícone ou animação; nenhuma imagem externa; nenhum JSON novo baixado pelo cliente
- [ ] Nenhum import morto de `HomeDestaques`, destaque por capacidade, seletor ou CTA antigo
- [ ] `grep` por "Encontrar meu ar ideal", "Aparelhos em destaque" e "duas colunas" sem sobra em código, testes e `DESIGN.md`
- [ ] `pnpm test`, `pnpm typecheck` e `pnpm lint` (0 erros) verdes
- [ ] `pnpm build` reproduz `data/build` e `reports` byte a byte; `pnpm build:site` verde
- [ ] `impeccable detect` na home publicada sem categoria nova

## Documentação

- [ ] `DESIGN.md` sem contradição: campo escuro só na home, H1 e títulos na grotesca, Fraunces só na assinatura, âmbar de sol só no campo, tokens novos, cabeçalho, hero, Análises, abas, faixa final, rodapé, movimento e `Don'ts`
- [ ] `docs/agents/architecture.md`: home com a nova ordem, componentes que entraram e saíram, `imagemFoco` no contrato das Análises
- [ ] `CONTEXT.md`: "Atmosfera" e "Análise em destaque" com o vocabulário final
- [ ] `docs/adr/0026-home-editorial-com-atmosfera.md`: decisão confirmada com o que foi entregue
- [ ] `.scratch/especialista-do-ar/spec-fase13.md`: nota de fechamento com o resultado real
- [ ] `docs/agents/project-state.md`: Frontier da Fase 13, Completed com o resumo da fase e tickets `done`
- [ ] Ticket 117 com `Status: done` e commit com `Ticket: 117` na última linha

## Notas

- Este ticket não introduz visual novo: prova o que os outros entregaram e corrige o que a documentação ainda descreva como "faixa rolável", "duas colunas" ou "aparelhos em destaque".
- Se alguma correção exigir desenho novo, ela entra num ticket próprio em vez de diluir o fechamento.
