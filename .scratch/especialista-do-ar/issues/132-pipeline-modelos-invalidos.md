# 132 — Pipeline: dois modelos com descrição corrigidos por exceção manual

**What to build:** os dois registros cujo campo Modelo traz a descrição da exportação do INMETRO no lugar do modelo — `BADAN` (linha 4296, "Window Air Conditioner - Ar Condicionado (Air Conditioner)") e `DG IMPORTS` (com "#02- DG ? AL-36/DR") — passam a publicar o modelo correto, por exceção manual com `motivo` e `fonte`, e os artefatos derivados são regerados.

**Blocked by:** None — can start immediately.

**Skills:** nenhuma de design. Ler `docs/agents/architecture.md` (camada curada) e o contrato de `data/excecoes-manuais.jsonl`.

**Status:** ready-for-agent

- [ ] Duas linhas novas em `data/excecoes-manuais.jsonl`, no formato existente, com `versao` do snapshot atual, `linha`, `campo`, `valor`, `motivo` e `fonte`.
- [ ] O valor corrigido sai da própria linha do INMETRO; quando a linha não traz modelo, o `motivo` diz de onde veio o texto.
- [ ] Nenhum artefato de `data/build/` ou `reports/` editado à mão; `pnpm build` regenera tudo.
- [ ] Nenhum modelo publicado contém "Ar Condicionado (Air Conditioner)" nem `?`.
- [ ] Teste do pipeline cobre as duas exceções e a regra de modelo sem descrição de exportação.
- [ ] Tabela, ficha e comparação mostram o modelo corrigido.
- [ ] Se a causa for o sufixo repetido, a regra de formato entra no pipeline e a exceção fica só onde o valor é irrecuperável.
- [ ] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes, com os artefatos regerados no mesmo commit.
- [ ] `architecture.md`: nota da correção, se a regra de formato mudar.
- [ ] `Ticket: 132` na última linha do commit.
