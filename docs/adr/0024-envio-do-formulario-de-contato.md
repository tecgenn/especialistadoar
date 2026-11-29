# Envio do formulário de contato: Pages Function + Resend

**Status:** aceito

**Data:** 2026-11-29

**Ticket:** 84 — Institucionais: Contato, Privacidade e Termos (revisão do envio)

## Contexto

O ticket 84 entregou `/contato/` como formulário, mas o envio só abria o
aplicativo de e-mail do visitante num `mailto:` pré-preenchido. O produto pediu
a entrega direta: o formulário deve mandar nome, e-mail, assunto e mensagem para
o endereço de contato do projeto (`EMAIL_CONTATO`) e a página não deve expor
destinatário nem chave.

Duas restrições de ambiente mandam na decisão:

- O site é um **build estático** no Cloudflare Pages, publicado no subdomínio
  `especialista-do-ar.pages.dev`. Não há domínio próprio `.com.br` ainda.
- O plano é o **gratuito**, e o projeto só tem credenciais Cloudflare (CI).

Os fatos que fecharam a escolha foram conferidos na documentação oficial em
2026-11-29:

1. **O Cloudflare Email Service exige domínio.** O remetente precisa pertencer a
   um domínio onboardado na conta; sem domínio não há envio. Além disso, no
   Workers **Free** só se envia para *verified destination addresses* —
   destinatários arbitrários exigem Workers Paid.
2. **Pages Functions não têm o binding `send_email`.** A página de bindings do
   Pages lista KV, D1, R2, Durable Objects, service bindings, Queues, Hyperdrive,
   variáveis e secrets; o binding de e-mail não está lá. O caminho Cloudflare
   pediria um **Worker separado** (mais um service binding) — justamente o Worker
   que o ADR-0011 aposentou.
3. **O Web3Forms só funciona no navegador.** A chave de acesso é pública por
   desenho (é um apelido do e-mail), a chamada server-side exige plano pago, e a
   própria documentação avisa que subdomínios gratuitos de plataformas costumam
   ser bloqueados por padrão, com aprovação manual.

## Decisão

O formulário de contato passa a postar em **`POST /api/contato`**, uma **Pages
Function** em `apps/site/functions/api/contato.ts`, que entrega a mensagem pelo
**Resend** (`POST https://api.resend.com/emails`).

- **Regra pura, transporte fino.** `apps/site/src/lib/contato.ts` normaliza e
  valida os quatro campos, lê a armadilha (honeypot), aplica os limites de
  tamanho e monta o e-mail em **texto puro** com `reply_to` do visitante. A
  Function só lê o JSON, chama o provedor e traduz o resultado em HTTP. A mesma
  regra roda nos testes, sem rede.
- **Segredo no servidor.** A chave vive no secret de projeto `RESEND_API_KEY`
  (dashboard do Pages); o remetente padrão é o de teste do Resend
  (`onboarding@resend.dev`), que é o que o plano gratuito permite sem domínio
  verificado. `CONTATO_REMETENTE` (variable opcional) troca o remetente quando o
  domínio próprio existir, sem mudar código.
- **Destinatário único.** `EMAIL_CONTATO` — a mesma constante de
  `institucionais.ts` usada pela Política de Privacidade. Nenhum destinatário ou
  chave aparece no HTML: a página só conhece `/api/contato`.
- **Assuntos do site.** As três opções (`duvida`, `correcao`, `parceria`) vêm de
  `ASSUNTOS_CONTATO`, com chave estável própria e o assunto que o e-mail leva.
- **Armadilha em vez de captcha.** Um campo escondido (invisível, fora do foco,
  sem `display: none`) descarta robôs com sucesso falso e sem chamar o provedor,
  junto dos limites de tamanho no servidor. Turnstile fica para depois, se o
  formulário começar a receber spam.
- **Rotas restritas.** `apps/site/public/_routes.json` limita as Functions a
  `/api/*`: as páginas continuam sendo arquivos estáticos e não gastam
  invocação.
- **Sem chave, sem envio.** Sem `RESEND_API_KEY` a Function responde `503` com
  mensagem clara e registra o motivo no log; falha do provedor vira `502`. Nada
  de fingir sucesso.

O `publish.yml` passa a rodar o `wrangler pages deploy` de dentro de `apps/site`,
para o wrangler achar `functions/` ao lado de `dist/`.

## Consequências

- O site ganha **uma** superfície com servidor, isolada num caminho `/api/`. A
  API de dados continua estática (ADR-0003), o Worker dinâmico continua
  aposentado (ADR-0011) e nenhuma página passa a depender de runtime.
- O envio funciona hoje, no `pages.dev`, sem domínio e sem cartão — ao custo de
  um segundo serviço (Resend) e de um secret no dashboard do Pages.
- O plano gratuito do Resend tem limite diário e mensal de envios, folgado para
  um formulário de contato, e sem domínio verificado só entrega para o e-mail
  dono da conta — que é exatamente o destinatário do site.
- Quando o `.com.br` chegar, há dois caminhos, ambos sem mexer na página:
  verificar o domínio no Resend (e definir `CONTATO_REMETENTE`) ou trocar o
  transporte da Function por Cloudflare Email Service — este último exigindo um
  Worker separado, porque Pages Functions não aceitam o binding de e-mail.
- A Política de Privacidade precisa dizer a verdade nova: o formulário é o único
  ponto que coleta dados, o Resend atua como operador do envio e nada fica
  guardado no site.

## Alternativas descartadas

- **Web3Forms no navegador (plano gratuito).** Menos código e zero infra, mas a
  entrega depende de o `pages.dev` ser aprovado, a chave fica pública e o
  caminho server-side é pago. A troca futura jogaria fora o trabalho de qualquer
  forma.
- **Cloudflare Email Service agora.** Atende o desenho original, mas não entrega
  nada até existir domínio (e Workers Paid para destinatários arbitrários), e
  ainda exigiria um Worker separado — o formulário nasceria sem envio real.
- **`mailto:` (estado anterior do ticket 84).** Não entrega nada: depende do
  aplicativo de e-mail do visitante, perde a mensagem quando não há cliente
  configurado e não dá nenhuma confirmação confiável.

## Notas

- Substitui, no ticket 84, a decisão de abrir o aplicativo de e-mail do
  visitante. O desenho de leitura das três páginas institucionais (H1 display,
  lead em serifa, hairlines) permanece, e a seção “Antes de escrever” saiu a
  pedido do produto.
- Este ADR não muda o contrato de dados: nada entra em `data/build/` nem em
  `reports/`.
