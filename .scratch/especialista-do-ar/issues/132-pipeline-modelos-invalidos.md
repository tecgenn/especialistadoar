# 132 — Pipeline: dois modelos com descrição corrigidos por exceção manual

**What to build:** os dois registros cujo campo Modelo traz a descrição da exportação do INMETRO no lugar do modelo — `BADAN` (linha 4296, "Window Air Conditioner - Ar Condicionado (Air Conditioner)") e `DG IMPORTS` (com "#02- DG ? AL-36/DR") — passam a publicar o modelo correto, por exceção manual com `motivo` e `fonte`, e os artefatos derivados são regerados.

**Blocked by:** None — can start immediately.

**Skills:** nenhuma de design. Ler `docs/agents/architecture.md` (camada curada) e o contrato de `data/excecoes-manuais.jsonl`.

**Status:** done

- [x] Duas linhas novas em `data/excecoes-manuais.jsonl`, no formato existente, com `versao` do snapshot atual, `linha`, `campo`, `valor`, `motivo` e `fonte`.
- [x] O valor corrigido sai da própria linha do INMETRO; quando a linha não traz modelo, o `motivo` diz de onde veio o texto.
- [x] Nenhum artefato de `data/build/` ou `reports/` editado à mão; `pnpm build` regenera tudo.
- [x] Nenhum modelo publicado contém "Ar Condicionado (Air Conditioner)" nem `?`.
- [x] Teste do pipeline cobre as duas exceções e a regra de modelo sem descrição de exportação.
- [x] Tabela, ficha e comparação mostram o modelo corrigido.
- [x] Se a causa for o sufixo repetido, a regra de formato entra no pipeline e a exceção fica só onde o valor é irrecuperável.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes, com os artefatos regerados no mesmo commit.
- [x] `architecture.md`: nota da correção, se a regra de formato mudar.
- [x] `Ticket: 132` na última linha do commit.

## Decisões registradas

- **Regra de formato para o sufixo repetido.** O campo Modelo perde o sufixo `- Ar Condicionado (Air Conditioner)` em `normalizarModelo` (ticket 132); as Exceções manuais ficam só onde o texto restante é irrecuperável.
- **DG IMPORTS — linha 2372.** O Modelo original é `#02- DG ? AL-36/DR - Ar Condicionado (Air Conditioner)`. O `?` é o caractere ilegível da exportação e a regra tira a descrição; o valor publicado é `#02- DG AL-36/DR`, o trecho legível da própria Linha.
- **BADAN — linha 4296.** A Linha não traz modelo (só a descrição `Window Air Conditioner - Ar Condicionado (Air Conditioner)`). O valor publicado usa Tipo e capacidade nominal da mesma Linha: `Janela 12.000 BTU/h`; o `motivo` e a `fonte` dizem isso.
- **Ids novos.** A identidade do Aparelho inclui o Modelo, então os dois ids mudaram (`ap-3aeec446d1c5` → `ap-678d4176f0aa`, `ap-d2165bae80df` → `ap-96c897a2aca2`); nenhuma referência externa apontava para os antigos.

## Verificação

- `pnpm build` — `data/build/` e `reports/revisao-2026-11-25.md` regenerados; 12 Exceções manuais, 2423 Aparelhos.
- `pnpm build:site` — `dist/consulta.json` com `#02- DG AL-36/DR` e `Janela 12.000 BTU/h`, sem `?` nem descrição; fichas `dist/aparelhos/ap-678d4176f0aa/` e `dist/aparelhos/ap-96c897a2aca2/` publicadas com os modelos corrigidos; ids antigos removidos.
- `pnpm vitest run packages/pipeline/test/normalize.test.ts packages/pipeline/test/build.test.ts --maxWorkers=2` — 62 testes verdes, incluindo as duas exceções e a regra de formato.
- `pnpm lint` — 0 erros (78 avisos pré-existentes). `pnpm typecheck` — limpo. `pnpm test` — 63 arquivos, 950 testes verdes.
