/**
 * `POST /api/contato` — Pages Function que recebe o formulário de `/contato/` e
 * entrega a mensagem na caixa de entrada do site pelo Resend (ADR-0024).
 *
 * A regra (validação, armadilha, montagem do e-mail) mora no módulo puro
 * `src/lib/contato.ts`; aqui só ficam o transporte e o mapeamento para HTTP. A
 * chave do Resend vem do secret `RESEND_API_KEY` (nunca do bundle do site) e o
 * remetente pode ser trocado por `CONTATO_REMETENTE` quando o domínio próprio
 * estiver verificado — nenhum dado de contato aparece no HTML da página.
 */

import {
  type EntradaContato,
  LIMITES_CONTATO,
  montarEmailContato,
  pareceRobo,
  validarContato,
} from "../../src/lib/contato.ts";
import { EMAIL_CONTATO } from "../../src/lib/institucionais.ts";

const ENDPOINT_RESEND = "https://api.resend.com/emails";

/**
 * Remetente de teste do Resend: sem domínio verificado, o plano gratuito só
 * envia assim e só para o e-mail dono da conta — que é o `EMAIL_CONTATO`.
 */
const REMETENTE_PADRAO = "Especialista do Ar <onboarding@resend.dev>";

/** O que a Pages Function recebe em `context.env`. */
export interface EnvContato {
  RESEND_API_KEY?: string;
  CONTATO_REMETENTE?: string;
}

interface ContextoContato {
  request: Request;
  env: EnvContato;
}

function json(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/** Lê o JSON do pedido; devolve `undefined` para corpo inválido ou grande demais. */
async function lerCorpo(request: Request): Promise<EntradaContato | undefined> {
  const tamanho = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(tamanho) && tamanho > LIMITES_CONTATO.pedido) {
    return undefined;
  }

  try {
    const dados: unknown = await request.json();
    if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
      return undefined;
    }
    return dados as EntradaContato;
  } catch {
    return undefined;
  }
}

async function enviarPeloResend(
  chave: string,
  remetente: string,
  dados: ReturnType<typeof montarEmailContato>,
): Promise<boolean> {
  try {
    const resposta = await fetch(ENDPOINT_RESEND, {
      method: "POST",
      headers: {
        authorization: `Bearer ${chave}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: remetente,
        to: [EMAIL_CONTATO],
        subject: dados.assunto,
        text: dados.texto,
        reply_to: dados.respostaPara,
      }),
    });

    if (!resposta.ok) {
      const detalhe = await resposta.text().catch(() => "");
      console.error(
        `Contato: Resend respondeu ${resposta.status} — ${detalhe.slice(0, 300)}`,
      );
      return false;
    }

    return true;
  } catch (erro) {
    console.error("Contato: falha de rede ao chamar o Resend.", erro);
    return false;
  }
}

export async function onRequestPost(
  contexto: ContextoContato,
): Promise<Response> {
  const corpo = await lerCorpo(contexto.request);
  if (corpo === undefined) {
    return json({ erro: "Pedido inválido." }, 400);
  }

  // Armadilha preenchida: resposta de sucesso falsa, sem chamar o provedor.
  if (pareceRobo(corpo)) {
    return json({ ok: true });
  }

  const resultado = validarContato(corpo);
  if (!resultado.ok) {
    return json({ ok: false, erros: resultado.erros }, 400);
  }

  const chave = contexto.env.RESEND_API_KEY?.trim();
  if (!chave) {
    console.error("Contato: RESEND_API_KEY ausente — nada foi enviado.");
    return json(
      { erro: "O formulário está indisponível agora. Tente mais tarde." },
      503,
    );
  }

  const remetente = contexto.env.CONTATO_REMETENTE?.trim() || REMETENTE_PADRAO;
  const enviado = await enviarPeloResend(
    chave,
    remetente,
    montarEmailContato(resultado.mensagem),
  );

  if (!enviado) {
    return json(
      { erro: "Não foi possível enviar agora. Tente de novo em instantes." },
      502,
    );
  }

  return json({ ok: true });
}
