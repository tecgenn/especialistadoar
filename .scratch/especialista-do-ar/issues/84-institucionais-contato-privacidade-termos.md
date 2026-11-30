# 84 — Institucionais: Contato, Privacidade e Termos

**What to build:** as três páginas institucionais passam a parecer o mesmo instrumento em modo de leitura: coluna de 68 ch, H1 display, seções com H2 em grotesca, hairlines e links sublinhados. O contato vira um formulário (não mais `mailto:` visível) com opções de parceria e erro nos dados; privacidade e termos mantêm o texto e a transparência.

**Blocked by:** 67 — Shell global; 68 — Primitivos de interface e ícones.

**Skills:** `design-taste-frontend` — `SKILL.md` + `references/copy.md`. `impeccable` — `reference/typeset.md`. Além disso: `copywriting`, `cro`, `content-strategy`, `humanizer`, `seo-audit`.

**Status:** resolved

## Answer

Entregue o redesign de leitura das três páginas institucionais (`/contato/`, `/politica-de-privacidade/`, `/termos-de-uso/`) e o formulário de contato **enviando direto para o e-mail de contato do projeto**, sem abrir o aplicativo de e-mail do visitante.

**O que mudou (revisão de 2026-11-29 — envio):**

- **`apps/site/functions/api/contato.ts`** (novo): Pages Function `POST /api/contato`. Lê o JSON (com teto de tamanho), descarta robô com sucesso falso, valida pelo contrato puro, exige `RESEND_API_KEY` (`503` sem ela) e chama `https://api.resend.com/emails` com destinatário `EMAIL_CONTATO`, remetente de teste do Resend e `reply_to` do visitante. Provedor recusando → `502`; nada de sucesso falso para pessoa.
- **`apps/site/src/lib/contato.ts`** (novo): contrato puro — limites compartilhados com a página, normalização, validação por campo, leitura da armadilha e montagem do e-mail em texto puro.
- **`apps/site/public/_routes.json`** (novo): Functions só em `/api/*`; as páginas continuam estáticas.
- **`apps/site/src/pages/contato/index.astro`**: o formulário posta em `/api/contato` com estados (enviando, sucesso com foco, falha com `role="alert"`), os três assuntos de `ASSUNTOS_CONTATO`, honeypot invisível e nota de uso dos dados. A seção **"Antes de escrever" saiu** a pedido do produto. O destinatário não aparece na página; sem JavaScript, uma `<noscript>` oferece o endereço em texto.
- **`apps/site/src/pages/politica-de-privacidade/index.astro`**: nova seção **"Formulário de contato"** — único ponto que pede dados, uso só para responder, Resend como operador do envio, nada guardado no site; "O que não coletamos" e o parágrafo da LGPD deixaram de dizer “sem formulário” e “não guardamos nada”.
- **`apps/site/src/lib/institucionais.ts`**: cada assunto ganhou `chave` estável (`duvida`, `correcao`, `parceria`); a descrição do contato passa a anunciar o formulário.
- **`apps/site/src/styles/global.css`**: `.campo-armadilha`, `.erro-envio` e `.nota-form` no bloco do formulário.
- **Deploy**: `publish.yml` roda `wrangler pages deploy dist` de `apps/site`, para carregar `functions/` ao lado de `dist/`.
- **Decisão registrada no ADR-0024** (Pages Function + Resend), com o porquê de não ser Cloudflare Email Service agora — exige domínio onboardado, Workers Paid para destinatários arbitrários e um Worker separado, porque Pages Functions não aceitam o binding `send_email` — nem Web3Forms no navegador — chave pública, chamada server-side paga e subdomínios gratuitos bloqueados por padrão.

**Passo manual pendente (produto):** criar a conta no Resend com `tecgenn@gmail.com` e gravar `RESEND_API_KEY` como secret do projeto Pages, em Production e Preview (`docs/agents/ci-cd-setup.md` §2.8). Até lá o formulário responde indisponível. Quando o `.com.br` chegar, verificar o domínio no Resend e definir `CONTATO_REMETENTE` — sem mudar código.

Critérios de aceite atendidos:
- Título, description e canonical preservados em todas as três rotas (testes de build conferem).
- Texto profissional, sem dizer que o site é "mantido por uma pessoa"; nenhuma promessa nova, nenhum dado inventado.
- Contato por formulário com os assuntos do site (dúvida, correção de dado do INMETRO e parceria) e entrega direta no e-mail de contato; destinatário e chave nunca no HTML.
- Coluna de 68 ch via `largura="leitura"` no `<Base>`; no celular a coluna é única.
- Rodapé institucional com `aria-current="page"` na página atual.
- `pnpm test` (839 testes), `pnpm typecheck`, `pnpm lint` (apenas warnings pré-existentes), `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports/` sem diff.

**Limitação registrada:** o envio real não foi exercitado (falta a chave do Resend). A Function está coberta por testes com `fetch` e `env` falsos e conferida em `wrangler pages dev` (200 na página, 503 sem chave, 400 com campos inválidos); a página foi olhada no HTML gerado, não no navegador.
