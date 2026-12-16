import { describe, expect, it } from "vitest";
import { tipoDoCartao } from "../src/lib/cartao-aparelho.ts";

/** O Tipo do cartão (ticket 128): qualquer "Split …" vira só "Split". */
describe("tipoDoCartao", () => {
  it("mostra Split para todo dado que começa com Split", () => {
    expect(tipoDoCartao("Split Hi-Wall")).toBe("Split");
    expect(tipoDoCartao("Split Cassete")).toBe("Split");
    expect(tipoDoCartao("Split Piso-teto")).toBe("Split");
  });

  it("mantém o texto oficial quando não começa com Split", () => {
    expect(tipoDoCartao("Janela")).toBe("Janela");
    expect(tipoDoCartao("  Janela  ")).toBe("Janela");
    expect(tipoDoCartao("")).toBe("");
  });
});
