# CI/CD e publicação — setup manual (GitHub + Cloudflare)

Este é o runbook das ações que **não vivem dentro do repositório**: são
configurações feitas à mão no GitHub e na Cloudflare. O código que automatiza o
CI/CD está versionado em `.github/`; esta página descreve tudo o que precisa
existir **fora do git** para que ele funcione de ponta a ponta.

## Para agentes

- **O que este arquivo representa:** a lista autoritativa e re-executável de todo
  passo **manual** exigido pelo pipeline de CI e pela publicação. Se uma ação não
  acontece sozinha ao rodar o `ci.yml`/`publish.yml`, ela pertence aqui.
- **Quando ler:** ao trabalhar em CI/CD, publicação, credenciais/segredos, deploy,
  proteção de branch, ou ao integrar um serviço externo novo (Cloudflare, DNS,
  domínio, etc.).
- **Quando atualizar:** no **mesmo PR/commit** que introduzir ou alterar qualquer
  item manual — novo segredo, nova variable, mudança de permissão de token, novo
  serviço de deploy, mudança na proteção de branch — atualize os comandos/passos e
  acrescente uma linha em "Registro de mudanças".
- **Regras de escrita:** nunca escreva o **valor** de um segredo aqui (só o nome);
  todo passo deve trazer o comando exato ou o caminho exato na UI; configurações
  do repositório (proteção de branch) ficam em `.github/branch-protection.json`,
  versionadas.
- **Definição de pronto:** uma pessoa com acesso admin ao repositório e à conta
  Cloudflare consegue ir do zero a um deploy verde seguindo só esta página, sem
  abrir o código-fonte.

## O que roda sozinho (contexto)

| Workflow | Dispara em | O que faz |
|---|---|---|
| `.github/workflows/ci.yml` | `pull_request` e `push` em `main` | Matrix Linux (referência) + Windows (não-bloqueante): lint, typecheck, `build` (validação Ajv + invariantes), `build:site` (build do site Astro) e Vitest; gate de reprodutibilidade (`data/build`/`reports` têm de bater com um build novo). Anexa o Relatório de revisão ao PR **só quando o PR adiciona uma nova Versão da tabela** (`data/raw/*.csv`) — ver §1.4. |
| `.github/workflows/publish.yml` | `push` em `main` (merge) | Rebuilda, publica o **site** (`apps/site/dist`, que já embute a base servida — `aparelhos.json`, `consulta.json`, …) no Cloudflare Pages; pula com aviso se as credenciais não existirem. |
| `.github/actions/setup/action.yml` | (composite usado pelos dois) | Instala pnpm (versão lida de `packageManager`) + Node 24 + dependências. |

A verificação de links das Ofertas **não** roda no CI: é manual, por
`pnpm verificar-links` (ADR-0014; README).

O **merge em `main` é a publicação** (ADR-0004). Nenhum caminho publica sem PR.

## Pré-requisitos

- `gh` autenticado com os escopos `repo` e `workflow`:
  `gh auth login` e depois `gh auth status`.
- Node 24 e pnpm instalados localmente (`node -v`, `pnpm -v`) — usado só para o
  `wrangler`.
- Acesso **admin** ao repositório `tecgenn/especialistadoar`.
- Conta na Cloudflare com acesso ao dashboard.

---

## Parte 1 — GitHub

### 1.1 Segredos e variáveis do repositório

Nomes consumidos pelo `publish.yml`:

| Nome | Tipo | Obrigatório | Uso |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | secret | sim (para publicar) | autentica o `wrangler` |
| `CLOUDFLARE_ACCOUNT_ID` | secret | sim (para publicar) | identifica a conta Cloudflare |
| `CLOUDFLARE_PAGES_PROJECT` | variable | não (default `especialista-do-ar`) | nome do projeto Pages |

Grave cada um (o comando abre um prompt; cole o valor e confirme — nunca passe o
valor na linha de comando, ele iria para o histórico do shell):

```bash
gh secret set CLOUDFLARE_API_TOKEN
gh secret set CLOUDFLARE_ACCOUNT_ID
gh variable set CLOUDFLARE_PAGES_PROJECT --body especialista-do-ar
```

Confira os **nomes** (nunca os valores):

```bash
gh secret list
gh variable list
```

> Sem os segredos o **CI continua verde**; só o **deploy** é pulado com aviso. Isso
> é intencional, para não travar merges antes de a Cloudflare existir.

Pela UI o equivalente é **Settings → Secrets and variables → Actions**.

> O formulário de contato precisa de um segredo que **não** é do GitHub: o
> `RESEND_API_KEY` é secret do projeto **Cloudflare Pages** (§2.8). Nenhuma
> credencial nova entra no Actions para ele.

### 1.2 Proteção de branch em `main`

A regra que garante "nenhum caminho publica sem PR" é uma configuração do
repositório, não um arquivo de workflow. Ela está versionada em
`.github/branch-protection.json` para poder ser reaplicada e auditada. Para
aplicar:

```bash
gh api -X PUT repos/tecgenn/especialistadoar/branches/main/protection \
  --input .github/branch-protection.json
```

Para ler o estado atual:

```bash
gh api repos/tecgenn/especialistadoar/branches/main/protection
```

O que o `branch-protection.json` exige:

- **Pull Request** antes do merge (0 aprovações obrigatórias — trabalhando sozinho,
  o PR não trava por falta de revisor).
- O check **`ci (ubuntu-latest)`** verde. O nome de um check é
  `<nome do job> (<valor da matrix>)`; se você renomear o job `ci` no `ci.yml`,
  **atualize este JSON no mesmo PR**.
- Sem force-push e sem deleção da branch.
- `enforce_admins: false` — o dono consegue contornar em emergência. Para impedir
  até o admin de pular, mude para `true`.

Pela UI: **Settings → Branches → Branch protection rules → `main`**.

### 1.3 Limpeza da branch do PR após o merge

O repositório está com **"Automatically delete head branches"** ligado
(`delete_branch_on_merge: true`): ao mergear um PR, o GitHub apaga a branch de
origem — evita o acúmulo de branches já mergeadas. É uma configuração do repo,
não versionada em arquivo. Para ligar/desligar:

```bash
# ligar
gh api -X PATCH repos/tecgenn/especialistadoar -f delete_branch_on_merge=true
# conferir
gh api repos/tecgenn/especialistadoar -q .delete_branch_on_merge
```

Pela UI: **Settings → General → Pull Requests → Automatically delete head
branches**.

Vale só para merges feitos pelo GitHub (PR): um merge local (`git merge` +
`git push`) não apaga nada. E a ref local `origin/<branch>` **não some sozinha** —
o Git a mantém como cache; limpe com `git fetch --prune` (ou configure
`fetch.prune=true`).

### 1.4 Duas trilhas de CI/CD (Código/Site × Tabela)

A mesma esteira (`ci.yml`) atende dois tipos de PR, distinguidos pelo que o PR
traz (ADR-0012):

| Trilha | Quando | O que roda |
|---|---|---|
| **Código/Site** (frequente) | PR sem arquivo novo em `data/raw/` | lint, typecheck, `build`, `build:site`, Vitest, gate de reprodutibilidade. **Sem** comentário de Relatório de revisão (fim do e-mail "0 novos / 0 alterados"). |
| **Tabela** (raro, ~2–3×/ano) | PR que **adiciona** `data/raw/inmetro-export-<data>.csv` | o mesmo acima **mais** o comentário do Relatório de revisão no PR. |

A distinção é feita pelo job `changes` do `ci.yml`: ele lista os arquivos do PR
pela API (`github.rest.pulls.listFiles`) e marca `nova-versao = true` quando há
um arquivo **adicionado** (`status: added`) que casa `^data/raw/.+\.csv$`. O job
`report` só roda com esse flag ligado. O gate de reprodutibilidade e o `build`
continuam rodando em **todo** PR — nada muda para a trilha Código/Site além do
silêncio do Relatório.

Para disparar a trilha Tabela: registre o CSV bruto pelo pipeline
(`pnpm build -- --source <csv> --obtido-em <YYYY-MM-DD>`, que grava
`data/raw/inmetro-export-<data>.csv`) — ou use `pnpm selecao` → **Atualizar base
de aparelhos (.csv)**, que orquestra o mesmo caminho — e commite `data/raw/`,
`data/build/` e `reports/revisao-<data>.md` no mesmo PR (ver README,
"Atualizar a base de aparelhos via `pnpm selecao`" e "Antes de dar push").
`pnpm build` sozinho reconstrói a Versão atual e **não** ingere um CSV novo.

### 1.5 Segurança do repositório público

O repositório `tecgenn/especialistadoar` é **público desde 2026-11-12**. A
visibilidade não é versionada em arquivo — é uma configuração do repo, feita uma
vez:

```bash
# tornar público (irreversível na prática: forks e clones persistem)
gh api -X PATCH repos/tecgenn/especialistadoar -f visibility=public
# Alternativa em versões do gh que já têm o comando de alto nível:
# gh repo edit tecgenn/especialistadoar \
#   --visibility public --accept-visibility-change-consequences

# conferir
gh repo view tecgenn/especialistadoar --json visibility -q .visibility
```

Com o repositório público, o **secret scanning** e a **push protection** do
GitHub são gratuitos (em repo privado exigiriam GitHub Advanced Security, pago).
Ligue os dois:

```bash
cat > /tmp/security.json <<'EOF'
{
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" }
  }
}
EOF

gh api -X PATCH repos/tecgenn/especialistadoar --input /tmp/security.json
```

Confira o estado (os dois devem vir `enabled`):

```bash
gh api repos/tecgenn/especialistadoar -q '.security_and_analysis'
```

Pela UI: **Settings → Code security and analysis** → habilite **Secret scanning**
e **Push protection**.

O que isso garante:

- **Secret scanning** varre o histórico inteiro do repositório (inclusive commits
  antigos) em busca de tokens conhecidos e alerta em **Security → Secret scanning**.
- **Push protection** bloqueia o `git push` que contenha um segredo reconhecido,
  antes de ele entrar no histórico.

> **Antes de tornar público**, rode uma varredura local do histórico com
> `gitleaks git . --log-opts="--all"` (no gitleaks 8; `gitleaks detect --source .`
> nas versões antigas) ou `trufflehog git file://.` — o histórico passa a ser
> legível por qualquer pessoa e um segredo commitado antes continua exposto mesmo
> depois de removido do HEAD. Se aparecer algo, **revogue o segredo**; reescrever
> o histórico não basta se ele já vazou.

> **Executado em 2026-11-12:** repositório tornado público; `secret_scanning` e
> `secret_scanning_push_protection` em `enabled` (0 alertas no histórico); a
> varredura com `gitleaks git . --log-opts="--all"` cobriu 102 commits (~44 MB)
> sem encontrar segredos. A proteção de branch de `main` (§1.2) foi **reaplicada**
> a partir de `.github/branch-protection.json` — ela estava ausente no GitHub.
> Este passo só volta a valer se a visibilidade for revertida para privada.

Nenhum valor de segredo é versionado: o CI lê `secrets.CLOUDFLARE_API_TOKEN` e
`secrets.CLOUDFLARE_ACCOUNT_ID` do GitHub (§1.1). A URL de afiliado em
`apps/site/ofertas.json` é pública por natureza (já aparece no HTML renderizado).

---

## Parte 2 — Cloudflare (Pages)

### 2.1 Conta e login

Crie/entre em <https://dash.cloudflare.com> e, localmente:

```bash
npx wrangler login     # abre o navegador (OAuth)
npx wrangler whoami    # mostra o Account ID e o e-mail da conta
```

### 2.2 Account ID

Copie o `Account ID` mostrado pelo `whoami` (ou, no dashboard, na barra lateral da
conta / em **Workers & Pages → Overview**). É o valor de `CLOUDFLARE_ACCOUNT_ID`.

### 2.3 Criar o projeto Pages

O `wrangler pages deploy` **não cria** o projeto automaticamente — crie-o uma vez:

```bash
npx wrangler pages project create especialista-do-ar --production-branch=main
```

O nome `especialista-do-ar` deve ser idêntico ao `CLOUDFLARE_PAGES_PROJECT`
(variable) e ao `--project-name` usado no `publish.yml`. Pela UI:
**Workers & Pages → Create → Pages → Direct Upload** — mas veja o aviso abaixo.

Um projeto **Direct Upload** (sem integração Git) **não tem UI** para configurar a
production branch: `Settings → Builds & deployments → Configure Production
deployments` só existe em projetos git-connected. Criado pelo dashboard, o projeto
assume `main` como production branch por padrão.

Se a production branch não for `main`, todo deploy do `publish.yml` cai como
**preview** (`https://<hash>.<projeto>.pages.dev`) em vez de produção. Verifique e,
se preciso, corrija pela API (o token precisa de `Cloudflare Pages: Edit`):

```bash
# ler a production branch atual (sem depender de jq)
curl -s -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/especialista-do-ar" \
  | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).result.production_branch))"

# corrigir para main
curl -X PATCH "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/especialista-do-ar" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"production_branch":"main"}'
```

> Em projeto Direct Upload a leitura pode vir `null`: a API não preenche
> `production_branch` até você defini-lo. O `PATCH` acima é idempotente, então
> aplicar direto para `main` já resolve — a leitura serve só para conferir depois.

O `publish.yml` fixa `--branch=main` no deploy, então a branch **do deploy** é
sempre `main`; o que decide produção × preview é a production branch **do
projeto**, acima.

### 2.4 Criar o API token

Dashboard → **My Profile → API Tokens → Create Token → Create Custom Token**:

- **Permissions:** `Account` · `Cloudflare Pages` · `Edit`
- **Account Resources:** inclua a conta usada acima
- (Opcional) **Permissions:** `Account` · `Account Settings` · `Read` — só se você
  usar `wrangler whoami` no CI.
- Crie e **copie o token** (ele aparece uma única vez). É o valor de
  `CLOUDFLARE_API_TOKEN`.

Depois, volte à seção 1.1 e grave o token + o Account ID como segredos.

> Se os termos de uso comercial do plano gratuito da Cloudflare forem confirmados
> (pergunta aberta em `docs/prd.md`), registre a decisão aqui.

### 2.5 (Opcional) Domínio próprio

**Pages → projeto → Custom domains → Set up a custom domain** e siga as
instruções de DNS. Registre aqui o domínio escolhido quando houver.

### 2.6 Remover o Worker aposentado (uma vez)

O Worker dinâmico **`especialista-do-ar-api`** foi **aposentado** (ADR-0011): o
`publish.yml` não o publica mais. O Worker já publicado em `workers.dev`,
porém, continua no ar até ser removido à mão — uma única vez:

```bash
npx wrangler delete especialista-do-ar-api
```

Pela UI: **Workers & Pages → `especialista-do-ar-api` → Settings → Delete**. Se
o token ainda tiver `Workers Scripts: Edit`, remova essa permissão (§2.4); ela
não é mais necessária.

> **Executado em 2026-10-19:** o Worker foi removido pelo dashboard e a permissão
> `Workers Scripts: Edit` foi dispensada do token. Este passo só volta a valer se
> o pacote for restaurado (ADR-0011) e publicado de novo.

### 2.7 Web Analytics (tráfego humano)

Cloudflare Web Analytics é grátis, sem cookies e sem banner de consentimento; o
snippet (beacon) é injetado pela própria Cloudflare ao servir o site do Pages.

**Habilitar (uma vez):**

1. Dashboard → **Workers & Pages** → projeto `especialista-do-ar`.
2. Aba **Metrics** → **Enable** em **Web Analytics**.

A Cloudflare adiciona o snippet automaticamente **no próximo deploy**; não há
mudança de código, segredo nem variable. Para ver os números: Dashboard →
**Web Analytics** → selecione a analytics do projeto.

**Verificação pós-deploy:** depois do próximo merge em `main`, abra a home
publicada e confira no HTML o beacon `static.cloudflareinsights.com/beacon.min.js`
(ou veja os primeiros page views no dashboard).

> **Habilitação em 2026-10-19 (ticket 15):** o mantenedor habilitou no dashboard.
> Confirme o beacon após o próximo deploy; o snippet só passa a aparecer nele.

**Limite:** o Web Analytics mede **tráfego humano** (beacon JS). O acesso do
**Agente** — `fetch` dos arquivos `.json`, sem navegador — não é medido. Isso exige
**domínio próprio** + analytics de zona da Cloudflare por caminho, **adiado**
(ADR-0013).

### 2.8 Formulário de contato (Pages Function + Resend)

O site tem **uma** Pages Function, `POST /api/contato` (ADR-0024), que entrega o
formulário de `/contato/` pelo **Resend**. O segredo dela vive **no projeto do
Pages**, não no GitHub: não há credencial nova no Actions.

**Criar a chave no Resend (uma vez):**

1. Crie a conta em [resend.com](https://resend.com) **com o e-mail de contato do
   site** (`tecgenn@gmail.com`). Sem domínio verificado, o plano gratuito só
   entrega para o e-mail dono da conta — que é justamente o destinatário do
   formulário.
2. **API Keys → Create API Key**, com permissão de envio. A chave aparece uma
   única vez; copie.

> **Nada de aprovação de subdomínio:** diferente de serviços que bloqueiam
> subdomínios gratuitos, o Resend entrega no modo de teste sem pedir domínio nem
> aprovação — o `.com.br` só é necessário para enviar de um endereço próprio.

**Gravar os valores no Pages:** Dashboard → **Workers & Pages** → projeto →
**Settings** → **Variables and Secrets** → **Add**, em **Production** e em
**Preview**:

| Nome | Tipo | Uso |
|---|---|---|
| `RESEND_API_KEY` | **Secret** | autentica o envio no Resend |
| `CONTATO_REMETENTE` | Variable (opcional) | `Especialista do Ar <contato@seu-dominio.com.br>` — só depois de verificar o domínio no Resend; sem ela vale o remetente de teste `onboarding@resend.dev` |

> Sem `RESEND_API_KEY` a página continua publicada e a Function responde `503`:
> o formulário avisa que está indisponível e nada é enviado. Falha do provedor
> vira `502`.

**Deploy:** o `publish.yml` roda `wrangler pages deploy dist` de dentro de
`apps/site`, para o wrangler achar `functions/` ao lado de `dist/`. O token
continua precisando só de `Cloudflare Pages · Edit` (§2.4). Functions no Pages
exigem deploy por Wrangler (é o caso) ou por integração com o Git — *Direct
Upload* pelo dashboard não as carrega.

**Testar antes do merge (local).** O `astro dev` não executa Functions e o secret
do Pages **não** alcança o wrangler local: aqui a chave vem de
`apps/site/.dev.vars`, coberto pelo `.gitignore`. O valor tem de sair do painel do
Resend — o secret do Pages é write-only, não dá para lê-lo de volta; se a chave se
perdeu, crie outra e atualize o secret também.

```bash
pnpm build && pnpm build:site            # o dist/ precisa existir
cd apps/site
printf 'RESEND_API_KEY=re_sua_chave\n' > .dev.vars
pnpm exec wrangler pages dev dist        # http://127.0.0.1:8788
```

Abra `http://127.0.0.1:8788/contato/` e envie; cada envio aparece no terminal como
`POST /api/contato <status>`. Para exercitar a Function sem preencher o formulário:

```bash
curl -s -X POST http://127.0.0.1:8788/api/contato \
  -H 'content-type: application/json' \
  -d '{"nome":"Teste","email":"teste@exemplo.com","assunto":"duvida","mensagem":"Mensagem de teste local."}'
```

**Verificar em produção:** abra `/contato/`, envie uma mensagem e confira
`tecgenn@gmail.com`. Para logs, abra o deployment atual em **Workers & Pages →
projeto → Deployments** e use **View logs** (ou `cd apps/site && npx wrangler
pages deployment tail`). O `public/_routes.json` limita a Function a `/api/*`,
então as páginas continuam estáticas e não gastam invocação.

**O que cada status significa:**

| Status | Significado |
|---|---|
| `200` | aceito pelo Resend — o e-mail está a caminho |
| `400` | campos inválidos; o formulário mostra o erro no campo |
| `502` | o Resend recusou — `401` chave inválida; `403` remetente/destinatário fora do permitido sem domínio verificado (o modo de teste só entrega para o e-mail dono da conta) |
| `503` | `RESEND_API_KEY` ausente no ambiente |
| `404` | a Function não subiu (diretório `functions/` fora do deploy) — problema de publicação, não de chave |

---

## Parte 3 — Primeiro deploy e verificação

1. Abra um PR (qualquer mudança) e confirme que o CI fica verde. O Relatório de
   revisão só aparece como comentário em PRs da trilha Tabela (ADR-0012).
2. Faça o merge. O workflow **Publish** roda: build → gate de reprodutibilidade →
   `pages deploy`.
3. Confirme a publicação:

   ```bash
   gh run list --workflow=Publish --limit 5
   gh run watch
   ```

   E abra a URL do projeto (ex.: `https://especialista-do-ar.pages.dev`).
4. O que é publicado é o **build do site** (`apps/site/dist`), que copia a base
   servida para a raiz junto das páginas. Abra a home (o catálogo) e confirme que
   `https://especialista-do-ar.pages.dev/aparelhos.json` (a API estática) continua
   servido na mesma URL de antes.

---

## Troubleshooting

| Sintoma | Causa provável | Ação |
|---|---|---|
| Publish verde mas "deploy ignorado" | segredos ausentes | gravar `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` (§1.1) |
| `Project not found` no deploy | projeto Pages ainda não existe | rodar §2.3 |
| `Authentication error` no deploy | token sem `Cloudflare Pages: Edit` ou conta errada | recriar o token (§2.4) |
| PR bloqueado por um check que não existe | o nome do job `ci` mudou | ajustar `.github/branch-protection.json` (§1.2) |
| Gate "Published artifacts match a fresh build" vermelho | `data/build`/`reports` desatualizados | rodar `pnpm build` e commitar |
| Deploy publica conteúdo antigo | merge não passou pelo PR / branch errada | revisar a proteção de branch (§1.2) |
| Deploy cai em **preview** em vez de produção | production branch do projeto ≠ `main` (projeto Direct Upload não tem UI) | corrigir pela API (§2.3) |
| Deploy falha com `ERR_PNPM_ADDING_TO_ROOT` ou `Command "wrangler" not found` | `wrangler` não está nas devDependencies da raiz e o `wrangler-action` não consegue instalá-lo num workspace pnpm | manter `wrangler` nas devDependencies da raiz (`pnpm add -D -w wrangler@4`); o action então usa o local |
| `pnpm verificar-links` não aponta nada | comportamento esperado se `apps/site/ofertas.json` está vazio | cadastrar/atualizar as Ofertas (`apps/site/ofertas.json`) e rodar de novo |
| O formulário de contato responde `503` | `RESEND_API_KEY` ausente no projeto Pages (ou só em um dos ambientes) | gravar o secret em Production **e** Preview (§2.8) e republicar o deployment |
| O formulário responde `502` | o Resend recusou o envio — chave inválida/sem permissão, remetente fora do domínio verificado ou destinatário diferente do dono da conta sem domínio | conferir a chave, o `CONTATO_REMETENTE` e o e-mail da conta; o log da Function traz o status e o motivo do Resend |

---

## Registro de mudanças

| Data | Mudança | Quem |
|---|---|---|
| 2026-10-15 | Criação. GitHub Actions (`ci.yml` + `publish.yml`), proteção de branch, Cloudflare Pages. | ticket #06 |
| 2026-10-16 | `publish.yml` fixa `--branch=main`; §2.3 documenta a production branch de projetos Direct Upload e a leitura/correção pela API (sem `jq`, usando Node). | ticket #06 |
| 2026-10-16 | Deploy do Worker dinâmico (`especialista-do-ar-api`) no `publish.yml`; token passa a exigir `Workers Scripts: Edit` (§2.4); nova §2.6 (Worker + regra de limite por IP). | ticket #09 |
| 2026-10-17 | §2.6: limite por IP passa a ser um *Rate Limiting binding* do Workers (`env.LIMITE_POR_IP` no `wrangler.jsonc`), já em `workers.dev`; regra de WAF vira alternativa com domínio próprio. | ticket #09 |
| 2026-10-17 | §1.3 (nova): "Automatically delete head branches" ligado (`delete_branch_on_merge: true`) e como podar a ref local. | ticket #10 |
| 2026-10-17 | Publicação passa a fazer o build do site (`pnpm build:site`) e a publicar `apps/site/dist` (que embute a base servida) em vez de `data/build`; CI ganha o passo `build:site`. Sem mudança de secrets/variables. | ticket #11 |
| 2026-10-17 | `wrangler` adicionado às devDependencies da raiz: o `wrangler-action` não consegue instalá-lo num workspace pnpm (`ERR_PNPM_ADDING_TO_ROOT`) e passa a usar o wrangler local (§ Troubleshooting). | ticket #11 |
| 2026-10-18 | Workflow agendado `verificar-links.yml` (diário + `workflow_dispatch`): roda `pnpm verificar-links` e reporta Ofertas com link quebrado. Sem segredos nem projeto novo. | ticket #12 |
| 2026-10-19 | Worker dinâmico aposentado (ADR-0011): sai o `wrangler deploy` do `publish.yml`, a permissão `Workers Scripts: Edit` do token (§2.4) e a antiga §2.6; a §2.6 passa a documentar a remoção única do Worker já publicado. O `wrangler` continua nas devDependencies da raiz porque o deploy do Pages usa `wrangler-action`. | ticket #13 |
| 2026-10-19 | Removido o Worker `especialista-do-ar-api` no dashboard da Cloudflare e dispensada a permissão `Workers Scripts: Edit` do token (§2.6). | ticket #13 |
| 2026-10-19 | Trilha dupla de CI/CD (ADR-0012): o job `report` só anexa o Relatório de revisão quando o PR adiciona `data/raw/*.csv` (novo job `changes`); nova §1.4. | ticket #14 |
| 2026-10-19 | Verificação de links passa a ser **manual** (`pnpm verificar-links`, ADR-0014): removido o workflow agendado `verificar-links.yml` (criado no ticket #12). Nova §2.7 habilita o Web Analytics (tráfego humano); acesso do Agente segue adiado. | ticket #15 |
| 2026-11-12 | Repositório torna-se **público**; nova §1.5 documenta a visibilidade, o **secret scanning** e a **push protection** (gratuitos só em repo público) e a varredura do histórico antes de publicar. **Executado no mesmo dia:** repo público, os dois controles em `enabled`, histórico limpo no `gitleaks` (102 commits, 0 segredos) e proteção de branch de `main` reaplicada (§1.2). | — |
| 2026-11-29 | Nova §2.8: formulário de contato em Pages Function + Resend (ADR-0024) — secret `RESEND_API_KEY` e variable opcional `CONTATO_REMETENTE` no projeto Pages (não no GitHub); `publish.yml` passa a rodar `wrangler pages deploy dist` de `apps/site` para carregar `functions/`; duas linhas de troubleshooting (`503`/`502`). O teste local com `.dev.vars`, a verificação em produção e o significado de cada status ficam na §2.8. | ticket #84 |
| 2026-12-24 | §1.4 corrigida: a trilha Tabela é disparada por `pnpm build -- --source <csv> --obtido-em <YYYY-MM-DD>` (que grava `data/raw/inmetro-export-<data>.csv`) ou pelo atalho `pnpm selecao` → Atualizar base de aparelhos (.csv); `pnpm build` sozinho não ingere CSV novo. Sem mudança de secrets/variables. | ticket #158 |
