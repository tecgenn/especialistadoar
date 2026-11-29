# 84 — Institucionais: Contato, Privacidade e Termos

**What to build:** as três páginas institucionais passam a parecer o mesmo instrumento em modo de leitura: coluna de 68 ch, H1 display, seções com H2 em grotesca, hairlines e links sublinhados. O contato vira um formulário (não mais `mailto:` visível) com opções de parceria e erro nos dados; privacidade e termos mantêm o texto e a transparência.

**Blocked by:** 67 — Shell global; 68 — Primitivos de interface e ícones.

**Skills:** `design-taste-frontend` — `SKILL.md` + `references/copy.md`. `impeccable` — `reference/typeset.md`. Além disso: `copywriting`, `cro`, `content-strategy`, `humanizer`, `seo-audit`.

**Status:** resolved

## Answer

Entregue o redesign de leitura das três páginas institucionais (`/contato/`, `/politica-de-privacidade/`, `/termos-de-uso/`), seguindo o contrato do DESIGN.md (seção Institucionais) e da spec-fase12.md, com o contato refeito como formulário.

O que mudou:

- **`apps/site/src/layouts/Base.astro`**: o link institucional do rodapé que corresponde à rota atual recebe `aria-current="page"`.
- **`apps/site/src/pages/contato/index.astro`**: refeito como formulário de contato (não mais `mailto:` visível). H1 display (grotesca, `texto-display`), lead em serifa. O formulário pede nome, e-mail, assunto (dropdown: "Quero propor uma parceria" / "Quero comunicar um erro nos dados") e mensagem, com validação inline, rótulos visíveis, alvos de 44 px e CTA primário "Enviar mensagem". Ao submeter, abre o aplicativo de e-mail do visitante com destinatário, assunto e corpo preenchidos — o e-mail `tecgenn@gmail.com` vive apenas no script do formulário, **não aparece em nenhum lugar da página renderizada**. Seção "Antes de escrever" preservada, com texto profissional (não diz que o site é "mantido por uma pessoa").
- **`apps/site/src/pages/politica-de-privacidade/index.astro`** e **`apps/site/src/pages/termos-de-uso/index.astro`**: mesma hierarquia — H1 display, lead em serifa, H2 em grotesca com hairline acima de cada seção, parágrafos em tinta, links sublinhados (ciano no hover), nenhuma caixa decorativa.
- **`apps/site/src/styles/global.css`**: bloco `.pagina-institucional` (H1 em grotesca display, lead em serifa, seções com hairline superior e H2 grotesca, primeira seção sem hairline, links sublinhados) mais `.form-contato` (campos com alvo de 44 px, rótulos em mono maiúsculo, validação inline em vermelho da Classe F, CTA primário em azul-frio, mensagem de sucesso).
- **`apps/site/test/analises-build.test.ts`**: atualizado para verificar o formulário (campos, botão, ausência de `href="mailto:"`) em vez dos links `mailto:` antigos.

Critérios de aceite atendidos:
- Título, description e canonical preservados em todas as três rotas (testes de build conferem).
- Texto profissional, sem dizer que o site é "mantido por uma pessoa"; nenhuma promessa nova, nenhum dado inventado.
- Contato via formulário com opções de parceria e erro nos dados; mensagem e assunto vão para `tecgenn@gmail.com` (apenas no script, não exposto na página).
- Coluna de 68 ch via `largura="leitura"` no `<Base>`; no celular a coluna é única.
- Rodapé institucional com `aria-current="page"` na página atual.
- `pnpm test` (822 testes), `pnpm typecheck`, `pnpm lint` (apenas warnings pré-existentes), `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports/` sem diff.
