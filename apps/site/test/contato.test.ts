import { describe, expect, it } from "vitest";
import {
  CHAVES_ASSUNTO,
  LIMITES_CONTATO,
  type MensagemContato,
  montarEmailContato,
  pareceRobo,
  validarContato,
} from "../src/lib/contato.ts";

/**
 * Seam puro do formulário de contato (ticket 84, revisto): a mesma regra que a
 * Pages Function aplica é testável sem rede, sem Astro e sem o provedor de
 * e-mail. ADR-0024.
 */

const MENSAGEM: MensagemContato = {
  nome: "Ana Souza",
  email: "ana@exemplo.com",
  assunto: "parceria",
  mensagem: "Gostaria de propor uma parceria com o site.",
};

describe("validarContato", () => {
  it("aceita uma mensagem completa e apara os espaços das pontas", () => {
    const resultado = validarContato({
      nome: "  Ana Souza  ",
      email: " ana@exemplo.com ",
      assunto: "duvida",
      mensagem: "  Como funciona a calculadora?  ",
    });

    expect(resultado).toEqual({
      ok: true,
      mensagem: {
        nome: "Ana Souza",
        email: "ana@exemplo.com",
        assunto: "duvida",
        mensagem: "Como funciona a calculadora?",
      },
    });
  });

  it("recusa nome curto, e-mail inválido, assunto fora da lista e mensagem curta", () => {
    const resultado = validarContato({
      nome: "A",
      email: "ana.exemplo.com",
      assunto: "outro-assunto",
      mensagem: "curta",
    });

    expect(resultado.ok).toBe(false);
    if (resultado.ok) {
      return;
    }
    expect(Object.keys(resultado.erros).sort()).toEqual([
      "assunto",
      "email",
      "mensagem",
      "nome",
    ]);
  });

  it("recusa valores que não são texto", () => {
    const resultado = validarContato({
      nome: 42,
      email: null,
      assunto: {},
      mensagem: [],
    });

    expect(resultado.ok).toBe(false);
    if (resultado.ok) {
      return;
    }
    expect(Object.keys(resultado.erros).sort()).toEqual([
      "assunto",
      "email",
      "mensagem",
      "nome",
    ]);
  });

  it("respeita os limites de tamanho compartilhados com a página", () => {
    const longo = validarContato({
      ...MENSAGEM,
      nome: "a".repeat(LIMITES_CONTATO.nome + 1),
      mensagem: "b".repeat(LIMITES_CONTATO.mensagem + 1),
    });

    expect(longo.ok).toBe(false);
    if (longo.ok) {
      return;
    }
    expect(longo.erros.nome).toContain(String(LIMITES_CONTATO.nome));
    expect(longo.erros.mensagem).toContain(String(LIMITES_CONTATO.mensagem));
  });
});

describe("assuntos", () => {
  it("usa as três chaves estáveis do site", () => {
    expect(CHAVES_ASSUNTO).toEqual(["duvida", "correcao", "parceria"]);
  });
});

describe("pareceRobo", () => {
  it("só acusa robô quando a armadilha vem preenchida", () => {
    expect(pareceRobo({})).toBe(false);
    expect(pareceRobo({ botcheck: "" })).toBe(false);
    expect(pareceRobo({ botcheck: "   " })).toBe(false);
    expect(pareceRobo({ botcheck: "https://spam.example" })).toBe(true);
  });
});

describe("montarEmailContato", () => {
  it("marca o assunto, abre a conta em texto puro e responde ao visitante", () => {
    const email = montarEmailContato(MENSAGEM);

    expect(email.assunto).toBe("[Especialista do Ar] Parceria");
    expect(email.respostaPara).toBe("ana@exemplo.com");
    expect(email.texto).toContain("Nome: Ana Souza");
    expect(email.texto).toContain("E-mail: ana@exemplo.com");
    expect(email.texto).toContain("Assunto: Parceria");
    expect(email.texto).toContain(
      "Gostaria de propor uma parceria com o site.",
    );
  });

  it("não monta HTML nem interpreta o que o visitante escreveu", () => {
    const email = montarEmailContato({
      ...MENSAGEM,
      mensagem: "<script>alert(1)</script>",
    });

    expect(email.texto).toContain("<script>alert(1)</script>");
  });
});
