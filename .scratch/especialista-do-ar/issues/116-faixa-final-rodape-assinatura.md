# 116 — Faixa final e rodapé com assinatura

**What to build:** a home ganha um fecho. Depois das abas, uma faixa escura com eco do campo de ar devolve o caminho para a base inteira ("Explorar aparelhos") e para o comparador. O rodapé ganha uma assinatura de marca no topo — símbolo, nome em serifa e uma linha de propósito — e "Voltar ao topo". Proveniência, Versão da tabela, institucional e transparência continuam com o mesmo texto e no mesmo lugar.

**Blocked by:** 111 (marca, tipografia de display e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/layout.md`, `reference/component-review.md`. `design-taste-frontend` — `references/sections.md`, `references/layout-v4.md` e `references/copy.md`. `copywriting` — `references/ai-tells.md` (a linha de propósito não pode soar genérica).

**Status:** ready-for-agent

## Faixa final

- [ ] Faixa escura de largura total, com o eco das curvas de ar e sem os movimentos do hero (ou com um único movimento lento, desligado em `prefers-reduced-motion`)
- [ ] O eco pode usar `--brisa` num traço fino ou numa curva, nunca como texto; nenhum âmbar `--sol`
- [ ] Rótulo mono, manchete em Schibsted Grotesk ("Todos os modelos da tabela, com os mesmos números.") e uma frase curta de apoio
- [ ] Ação primária "Explorar aparelhos" para o catálogo e link "Comparar modelos" para o comparador
- [ ] Contraste AA nos dois níveis de texto; foco de 2 px marfim; alvos de 44 px
- [ ] No celular, empilha com a manchete antes das ações e sem overflow horizontal em 320 px
- [ ] Não repete o Assistente nem promete preço, desconto ou economia

## Rodapé

- [ ] Faixa de assinatura no topo: "Especialista do Ar" em Fraunces e uma linha de propósito, sem símbolo (o próximo logo entra depois, em ticket próprio)
- [ ] Hairline separando a assinatura dos três blocos atuais
- [ ] "Voltar ao topo" em mono, com âncora e foco devolvido ao início do conteúdo
- [ ] Proveniência, Versão da tabela (uma única vez), institucional e Transparência com o texto atual, sem reescrita
- [ ] Nenhuma superfície escura nova fora do rodapé e da faixa final
- [ ] 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px; alvos de 44 px nos links

## Testes e documentos

- [ ] Build afirma: a faixa final entre as abas e o rodapé, os dois destinos corretos, a assinatura de marca, o link "Voltar ao topo" e a Versão da tabela uma única vez na página
- [ ] `DESIGN.md`: "Rodapé" reescrita com a assinatura e o "Voltar ao topo"; nova seção "Faixa final (home)"; "Elevation" e "Don'ts" alinhados (superfícies escuras permitidas: rodapé e faixa final)
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 116` na última linha
