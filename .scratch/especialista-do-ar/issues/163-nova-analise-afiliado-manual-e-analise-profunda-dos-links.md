# 163 — Nova Análise: afiliado sempre manual e análise profunda dos links no briefing

**What to build:** duas correções no fluxo `pnpm selecao` → **Nova Análise**,
vindas do uso real:

1. **Sem tentativa de reconhecer o link de afiliado.** O ticket 162 separou a
   pergunta dos links de pesquisa da do link de afiliado, mas manteve o
   fallback que reconhecia um link de afiliado entre os links informados
   (com Enter reusando o reconhecido). O usuário prefere informar o link de
   afiliado sempre que for perguntado: a resposta vazia apenas avisa e
   pergunta de novo, e nenhum link de pesquisa é usado como Oferta. A função
   `reconhecerLinkDeAfiliado` sai da lib (`separarLinks` com normalização de
   `https://`, `lojaPorUrl` e `validarLink` ficam).
2. **Briefing instrui a análise profunda dos links.** O briefing orientava
   identificar o Aparelho, buscar a ficha técnica e o registro no INMETRO, mas
   não mandava abrir os links do produto informados. Agora a orientação
   explicita: abrir cada link e vasculhar a página inteira atrás da
   informação — texto visível, tabelas de especificações, dados estruturados
   (JSON-LD/microdata), títulos e atributos `alt` das imagens — extraindo
   modelo e código exato do SKU, voltagem, capacidade, recursos, consumo
   declarado e fotos; o que a loja diz é pista comercial, confirmada na ficha
   técnica oficial e no INMETRO antes de escrever, sem inventar informação.

**Blocked by:** None — pode começar imediatamente.

**Skills:** None — CLI/script e documentação.

**Status:** done

## Checklist

- [x] `reconhecerLinkDeAfiliado` removida de `src/lib/criacao-analise.ts`, do wizard (`scripts/selecao.ts`) e dos testes; a pergunta do afiliado nunca traz sugestão reconhecida e resposta vazia avisa ("O link de afiliado é obrigatório para criar a Oferta") e pergunta de novo.
- [x] `montarBriefing` ganha o item "Analise os links a fundo" (página inteira, tabelas, JSON-LD/microdata, `alt` de imagens, SKU/voltagem/capacidade/consumo, confirmação com fabricante e INMETRO, sem inventar).
- [x] Teste de regressão em `selecao-script.test.ts`: link da Amazon entre os links de pesquisa **não** vira a Oferta; a Oferta usa o afiliado informado na pergunta própria; briefing lista os links de pesquisa com a orientação de análise profunda.
- [x] Teste do briefing em `criacao-analise.test.ts` cobre a nova orientação; testes de resposta vazia atualizados para o novo aviso.
- [x] README, `docs/agents/como-escrever-uma-analise.md`, `architecture.md` e `project-state.md` atualizados.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes; nenhum artefato derivado alterado.
- [x] `Ticket: 163` na última linha do commit.
