# 149 — Imagem padrão nos cartões da home, hero, Assistente e Cartão de Aparelho

**What to build:** todos os cartões fora de `/analises/` passam a usar a imagem padrão única criada em #148 no lugar da foto de abertura da Análise: Aparelhos em destaque da home, cartão do hero, Assistente e Cartão de Aparelho (nas versões Astro e ilha). A imagem do cartão é decorativa (`alt=""`, `aria-hidden="true"`), e as dimensões, recortes, posições e o comportamento de cada cartão ficam exatamente como hoje. A foto de abertura da Análise continua sendo usada só dentro da Análise (abertura do artigo e `og:image`), e `imagem`/`imagemAlt` do frontmatter seguem válidos. A regra de elegibilidade de destaque (Análise publicada com imagem de abertura + Oferta) não muda. `imagemFoco`/`foco` continua aceito no contrato do build para Análises antigas, mas os cartões não usam mais o campo; o fluxo novo (#152) não o gera. `DESIGN.md` e os testes são atualizados no mesmo commit.

**Blocked by:** #148 — Página `/analises/` na variante D com imagem padrão (o asset e o helper vêm de lá).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/polish.md` e `reference/adapt.md`. `prototype` — variante D aprovada em `.scratch/prototipo-fase17/`. `agent-browser` — QA em navegador real nas seis larguras.

**Status:** ready-for-agent

- [ ] Home (Aparelhos em destaque), hero, Assistente e Cartão de Aparelho (Astro e ilha) usam a imagem padrão decorativa, com `alt=""` e `aria-hidden="true"`.
- [ ] Dimensões, recortes, posições, markup e estados dos cartões dessas páginas ficam preservados; a foto de abertura não aparece em cartão fora da Análise.
- [ ] A abertura do artigo e o `og:image` das Análises continuam usando a imagem da Análise; `imagem`/`imagemAlt` e os assets das duas Análises atuais seguem intactos.
- [ ] A elegibilidade de destaque e o cartão esmaecido do hero não mudam; o cartão de Aparelho continua com o mesmo HTML e a mesma foto de 84 px (ou o formato que já usa), só trocando a origem da imagem.
- [ ] Cartões não dependem mais de `imagemFoco`/`imagemAlt` da Análise; o tipo do Cartão de Aparelho mantém a compatibilidade necessária e o contrato do build aceita `imagemFoco` em Análises antigas.
- [ ] Testes de build, ilhas e tokens cobrindo a imagem padrão nos cartões, a ausência da imagem da Análise nos cartões e a preservação da abertura/`og:image`; `DESIGN.md` atualizado; QA nas seis larguras sem overflow; `pnpm build`, `pnpm build:site`, `pnpm lint`, `pnpm typecheck` e a suíte focada verdes.
- [ ] `Ticket: 149` na última linha do commit.
