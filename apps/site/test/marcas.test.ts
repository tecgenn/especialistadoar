import { describe, expect, it } from "vitest";
import { dadosDoLogoDaMarca, tamanhoOpticoDoLogo } from "../src/lib/marcas.ts";

/**
 * A área óptica do logo (ticket 128): dois logos de proporções opostas ocupam
 * a mesma área no cartão, e o wordmark largo fica mais baixo que o estreito.
 */
describe("tamanhoOpticoDoLogo", () => {
  it("dá a mesma área à Samsung (larga) e à Midea (estreita)", () => {
    const samsung = dadosDoLogoDaMarca("SAMSUNG");
    const midea = dadosDoLogoDaMarca("MIDEA");
    expect(samsung).toBeDefined();
    expect(midea).toBeDefined();
    if (samsung === undefined || midea === undefined) {
      return;
    }

    const medidaSamsung = tamanhoOpticoDoLogo(samsung, 1320);
    const medidaMidea = tamanhoOpticoDoLogo(midea, 1320);
    const areaSamsung = medidaSamsung.largura * medidaSamsung.altura;
    const areaMidea = medidaMidea.largura * medidaMidea.altura;

    expect(Math.abs(areaSamsung - areaMidea)).toBeLessThanOrEqual(1);
    expect(medidaSamsung.altura).toBeLessThan(medidaMidea.altura);
  });

  it("respeita a área-alvo nos dois formatos do cartão", () => {
    const logo = dadosDoLogoDaMarca("LG");
    expect(logo).toBeDefined();
    if (logo === undefined) {
      return;
    }

    expect(tamanhoOpticoDoLogo(logo, 1320)).toEqual({
      largura: 56,
      altura: 23,
    });
    expect(tamanhoOpticoDoLogo(logo, 900)).toEqual({ largura: 46, altura: 19 });
  });
});
