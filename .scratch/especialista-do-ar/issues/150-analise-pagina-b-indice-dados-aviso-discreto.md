# 150 — Análise individual na variante B: duas colunas com índice, dados do aparelho e aviso discreto

**What to build:** a página da Análise passa a usar a variante B aprovada: largura de shell com artigo de teto de 74 rem, cabeçalho (trilha, H1, data e tempo de leitura) na largura toda e, no desktop, duas colunas — a coluna principal de leitura (68 ch) e uma lateral fixa (`sticky`) com **Neste artigo** (links para os H2 reais do corpo, na ordem) e **Dados do aparelho** (marca, modelo, capacidade, Classe e tensão lidos da base publicada, com travessão quando o dado falta; a seção some quando o Aparelho está fora da base). No celular e abaixo do ponto de corte, a lateral é oculta e o artigo fica em coluna única com teto de 68 ch. O aviso de transparência continua com o mesmo texto, `role="note"` e rótulo acessível, mas fica discreto: fonte de `0.78rem`, cor `--mudo`, sem fundo, sem borda lateral e sem caixa. A ordem e os blocos existentes (aviso, Oferta do topo, corpo, CTA do Assistente, dados oficiais, Oferta do fim, Continue a pesquisa) são preservados; o novo cartão de Oferta e a Oferta do meio entram no #151. Estados degradados continuam funcionando. `DESIGN.md` e testes são atualizados no mesmo commit.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/layout.md`, `reference/polish.md` e `reference/craft-floor.md`. `prototype` — variante B aprovada em `.scratch/prototipo-fase17/`. `agent-browser` — QA em navegador real nas seis larguras.

**Status:** ready-for-agent

- [ ] Artigo em duas colunas no desktop (principal de 68 ch, lateral de 15 rem, vão de 48 px, teto de 74 rem); cabeçalho na largura toda; lateral sticky alinhada abaixo do cabeçalho.
- [ ] "Neste artigo" lista os H2 do corpo na ordem, com âncoras que levam aos títulos reais; "Dados do aparelho" mostra marca, modelo, capacidade, Classe e tensão da base publicada e travessão para dado ausente; com Aparelho fora da base, a lateral mostra só "Neste artigo".
- [ ] Lateral oculta no celular e abaixo do ponto de corte; artigo volta à coluna única com teto de 68 ch; zero overflow horizontal em 320/390/768/1024/1440/1920 px.
- [ ] Aviso de transparência discreto (`0.78rem`, `--mudo`, sem fundo, sem borda lateral, sem caixa), com o texto atual, `role="note"` e `aria-label` mantidos; o termo "Aviso de transparência" mantém peso discreto.
- [ ] Conteúdo, ordem, figuras internas, seção de dados oficiais, CTAs, JSON-LD, abertura e `og:image` preservados; estados degradados (Aparelho ausente, ausência de Oferta) continuam como hoje.
- [ ] Foco visível nos links da lateral e no restante do artigo; navegação por teclado e leitor de tela com rótulos claros (`nav`/`aside` com nome acessível).
- [ ] `DESIGN.md` atualizado no mesmo commit: grade, lateral, dados do aparelho, aviso discreto e largura; textos antigos sobre o aviso em bloco de nota saem.
- [ ] Testes de build/Análises cobrindo a grade, as duas colunas, "Neste artigo", "Dados do aparelho", ocultação no celular, CSS do aviso discreto e estados degradados; `pnpm build`, `pnpm build:site`, `pnpm lint`, `pnpm typecheck` e a suíte focada verdes.
- [ ] `Ticket: 150` na última linha do commit.
