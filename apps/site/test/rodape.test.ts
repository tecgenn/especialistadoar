import { describe, expect, it } from "vitest";
import { dataDaVersao, textoDaVersao } from "../src/lib/rodape.ts";

describe("rodapé", () => {
  it("formata a data de obtenção como dd/mm/aaaa", () => {
    expect(dataDaVersao("2026-11-25")).toBe("25/11/2026");
    expect(dataDaVersao("2026-01-02")).toBe("02/01/2026");
  });

  it("recusa uma data fora do formato AAAA-MM-DD", () => {
    expect(() => dataDaVersao("25/11/2026")).toThrow(/AAAA-MM-DD/);
  });

  it("monta a linha da versão com hash curto, data e contagem em pt-BR", () => {
    expect(
      textoDaVersao({
        hash: "f54badb067eea9ff540f7bf3d9ed932f6b097f4310c7a21827842fb843bd22d6",
        obtidoEm: "2026-11-25",
        contagemLinhas: 6169,
      }),
    ).toBe("Versão: f54badb067ee · Atualizada em 25/11/2026 · 6.169 registros");
  });

  it("omite a contagem quando ela não existe", () => {
    expect(
      textoDaVersao({
        hash: "f54badb067eea9ff540f7bf3d9ed932f6b097f4310c7a21827842fb843bd22d6",
        obtidoEm: "2026-11-25",
        contagemLinhas: null,
      }),
    ).toBe("Versão: f54badb067ee · Atualizada em 25/11/2026");
  });
});
