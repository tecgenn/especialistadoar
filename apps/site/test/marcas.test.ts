import { describe, expect, it } from "vitest";
import {
  AREA_OPTICA_COM_FOTO,
  AREA_OPTICA_SEM_FOTO,
  dadosDoLogoDaMarca,
  tamanhoOpticoDoLogo,
} from "../src/lib/marcas.ts";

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

    const medidaSamsung = tamanhoOpticoDoLogo(samsung, AREA_OPTICA_COM_FOTO);
    const medidaMidea = tamanhoOpticoDoLogo(midea, AREA_OPTICA_COM_FOTO);
    const areaSamsung = medidaSamsung.largura * medidaSamsung.altura;
    const areaMidea = medidaMidea.largura * medidaMidea.altura;

    expect(Math.abs(areaSamsung - AREA_OPTICA_COM_FOTO)).toBeLessThanOrEqual(
      20,
    );
    expect(Math.abs(areaMidea - AREA_OPTICA_COM_FOTO)).toBeLessThanOrEqual(20);
    expect(medidaSamsung.altura).toBeLessThan(medidaMidea.altura);
  });

  it("respeita a área-alvo nos dois formatos do cartão", () => {
    const logo = dadosDoLogoDaMarca("LG");
    expect(logo).toBeDefined();
    if (logo === undefined) {
      return;
    }

    expect(tamanhoOpticoDoLogo(logo, AREA_OPTICA_COM_FOTO)).toEqual({
      largura: 52,
      altura: 22,
    });
    expect(tamanhoOpticoDoLogo(logo, AREA_OPTICA_SEM_FOTO)).toEqual({
      largura: 43,
      altura: 18,
    });
  });
});
