import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequestPost } from "../functions/api/contato.ts";
import { EMAIL_CONTATO } from "../src/lib/institucionais.ts";

/**
 * A Pages Function de contato (ticket 84, revisto) testada por inteiro sem
 * rede: `fetch` é falso e o `env` é um objeto comum, como o runtime do
 * Cloudflare entrega. O que se confere é o contrato HTTP, a armadilha, a
 * ausência de chave e o corpo enviado ao Resend. ADR-0024.
 */

const MENSAGEM = {
  nome: "Ana Souza",
  email: "ana@exemplo.com",
  assunto: "correcao",
  mensagem: "O consumo do modelo X parece trocado na ficha.",
};

interface EnvFalso {
  RESEND_API_KEY?: string;
  CONTATO_REMETENTE?: string;
}

function pedido(corpo: unknown): Request {
  return new Request("https://especialista-do-ar.pages.dev/api/contato", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

function enviar(
  corpo: unknown,
  env: EnvFalso = { RESEND_API_KEY: "re_teste" },
) {
  return onRequestPost({ request: pedido(corpo), env });
}

function respostaFalsa(status = 200): Response {
  return new Response(JSON.stringify({ id: "email-1" }), { status });
}

/** `fetch` falso com a assinatura que a função usa, para conferir o corpo. */
function fetchFalso(status = 200) {
  return vi.fn(async (_url: string, _opcoes?: RequestInit) =>
    respostaFalsa(status),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("POST /api/contato", () => {
  it("entrega a mensagem ao Resend com destinatário, assunto e resposta", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const resposta = await enviar(MENSAGEM);

    expect(resposta.status).toBe(200);
    await expect(resposta.json()).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledTimes(1);

    const [url, opcoes] = fetch.mock.calls[0] ?? [];
    expect(url).toBe("https://api.resend.com/emails");
    const corpo = JSON.parse(String(opcoes?.body));
    expect(corpo.to).toEqual([EMAIL_CONTATO]);
    expect(corpo.subject).toBe(
      "[Especialista do Ar] Correção de dado do INMETRO",
    );
    expect(corpo.reply_to).toBe("ana@exemplo.com");
    expect(corpo.from).toBe("Especialista do Ar <onboarding@resend.dev>");
    expect(corpo.text).toContain(
      "O consumo do modelo X parece trocado na ficha.",
    );
    expect(opcoes?.headers).toMatchObject({
      authorization: "Bearer re_teste",
    });
  });

  it("respeita o remetente configurado quando o domínio próprio existir", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    await enviar(MENSAGEM, {
      RESEND_API_KEY: "re_teste",
      CONTATO_REMETENTE: "Especialista do Ar <contato@especialistadoar.com.br>",
    });

    const corpo = JSON.parse(String(fetch.mock.calls[0]?.[1]?.body));
    expect(corpo.from).toBe(
      "Especialista do Ar <contato@especialistadoar.com.br>",
    );
  });

  it("ignora a armadilha preenchida sem chamar o provedor", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const resposta = await enviar({ ...MENSAGEM, botcheck: "https://spam" });

    expect(resposta.status).toBe(200);
    await expect(resposta.json()).resolves.toEqual({ ok: true });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("devolve os erros por campo e não envia mensagem inválida", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const resposta = await enviar({ nome: "", email: "nao-e-email" });

    expect(resposta.status).toBe(400);
    const dados = await resposta.json();
    expect(dados.ok).toBe(false);
    expect(Object.keys(dados.erros).sort()).toEqual([
      "assunto",
      "email",
      "mensagem",
      "nome",
    ]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("recusa corpo que não é um objeto JSON", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const resposta = await onRequestPost({
      request: new Request("https://especialista-do-ar.pages.dev/api/contato", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "não é json",
      }),
      env: { RESEND_API_KEY: "re_teste" },
    });

    expect(resposta.status).toBe(400);
    await expect(resposta.json()).resolves.toEqual({
      erro: "Pedido inválido.",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("recusa pedido grande demais antes de ler o corpo", async () => {
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const grande = {
      headers: new Headers({ "content-length": "999999" }),
      json: async () => MENSAGEM,
    } as unknown as Request;

    const resposta = await onRequestPost({
      request: grande,
      env: { RESEND_API_KEY: "re_teste" },
    });

    expect(resposta.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fica indisponível sem a chave do Resend, sem vazar segredo na resposta", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetch = fetchFalso();
    vi.stubGlobal("fetch", fetch);

    const resposta = await enviar(MENSAGEM, {});

    expect(resposta.status).toBe(503);
    const dados = await resposta.json();
    expect(dados.erro).toContain("indisponível");
    expect(JSON.stringify(dados)).not.toContain("re_teste");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("devolve 502 quando o provedor recusa o envio", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () => new Response("domínio não verificado", { status: 403 }),
      ),
    );

    const resposta = await enviar(MENSAGEM);

    expect(resposta.status).toBe(502);
    await expect(resposta.json()).resolves.toEqual({
      erro: "Não foi possível enviar agora. Tente de novo em instantes.",
    });
  });

  it("devolve 502 quando a rede falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("connection reset");
      }),
    );

    const resposta = await enviar(MENSAGEM);

    expect(resposta.status).toBe(502);
  });
});
