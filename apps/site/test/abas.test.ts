import { describe, expect, it } from "vitest";
import { indiceDaAba, teclaDeAba } from "../src/lib/abas.ts";

describe("estado das abas de Antes de decidir", () => {
  it("reconhece só as teclas do controle", () => {
    for (const tecla of ["ArrowRight", "ArrowLeft", "Home", "End"] as const) {
      expect(teclaDeAba(tecla)).toBe(tecla);
    }
    for (const tecla of ["", "ArrowUp", "ArrowDown", "Escape", "Enter", " "]) {
      expect(teclaDeAba(tecla)).toBeUndefined();
    }
  });

  it("alterna para a próxima e para a anterior, circulando nas pontas", () => {
    expect(indiceDaAba(0, 2, "ArrowRight")).toBe(1);
    expect(indiceDaAba(1, 2, "ArrowRight")).toBe(0);
    expect(indiceDaAba(0, 2, "ArrowLeft")).toBe(1);
    expect(indiceDaAba(1, 2, "ArrowLeft")).toBe(0);
  });

  it("Home vai à primeira e End à última", () => {
    expect(indiceDaAba(1, 2, "Home")).toBe(0);
    expect(indiceDaAba(0, 2, "End")).toBe(1);
    expect(indiceDaAba(2, 5, "Home")).toBe(0);
    expect(indiceDaAba(0, 5, "End")).toBe(4);
  });

  it("prende um índice fora da faixa antes de calcular", () => {
    expect(indiceDaAba(-3, 2, "ArrowRight")).toBe(1);
    expect(indiceDaAba(9, 2, "ArrowRight")).toBe(0);
    expect(indiceDaAba(9, 2, "End")).toBe(1);
  });

  it("não move quando não há aba", () => {
    expect(indiceDaAba(0, 0, "ArrowRight")).toBe(0);
    expect(indiceDaAba(0, 0, "End")).toBe(0);
  });
});
