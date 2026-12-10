// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SimuladorHero from "../src/components/SimuladorHero.tsx";

/**
 * O console do hero (tickets 104 e 113) exercitado em jsdom. O HTML servido já
 * traz o estado padrão; a ilha acrescenta a interação. O contrato do cálculo e
 * das contagens é conferido no seam de build (`analises-build.test.ts`), então
 * aqui só o que o HTML estático não prova: o resultado padrão renderizado pela
 * ilha, o `aria-pressed` dos chips e as duas saídas contextuais.
 */

/** Contagens de fixture: uma por capacidade comercial usada nos testes. */
const RESUMOS = {
  "12000": { total: 420, classeA: 340 },
  "18000": { total: 318, classeA: 256 },
  "24000": { total: 210, classeA: 150 },
};

function abrir() {
  render(<SimuladorHero resumos={RESUMOS} />);
}

function area(): HTMLElement {
  return screen.getByLabelText("Área");
}

afterEach(() => {
  cleanup();
});

describe("console do hero", () => {
  it("abre com 16 m² e sol à tarde, devolvendo 12.000 BTU/h", () => {
    abrir();

    expect((area() as HTMLInputElement).value).toBe("16");
    expect(screen.getByText("Tarde").getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector(".hero-simulador-leitura")?.textContent).toBe(
      "12.000BTU/h",
    );
    expect(
      screen
        .getByRole("link", { name: /Continuar no Assistente/ })
        .getAttribute("href"),
    ).toBe("/assistente/?forma=metros&area=16&sol=tarde");
    expect(
      screen
        .getByRole("link", { name: /Continuar no Assistente/ })
        .getAttribute("data-astro-prefetch"),
    ).toBe("");
    expect(
      screen
        .getByRole("link", { name: /Ver aparelhos de 12.000 BTU\/h/ })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=12000");
    expect(
      screen
        .getByRole("link", { name: /Ver aparelhos de 12.000 BTU\/h/ })
        .getAttribute("data-astro-prefetch"),
    ).toBe("");
  });

  it("anuncia só a capacidade recomendada, sem reler a conta inteira", () => {
    abrir();

    const anuncio = document.querySelector('[role="status"]') as HTMLElement;
    expect(anuncio.getAttribute("role")).toBe("status");
    expect(anuncio.textContent).toBe("Capacidade recomendada: 12.000 BTU/h");
    const resultado = document.querySelector(".hero-simulador-resultado");
    expect(resultado?.contains(anuncio)).toBe(true);
    expect(resultado?.getAttribute("aria-live")).toBeNull();

    // Mover a área muda só a capacidade anunciada; a conta aberta com
    // "m²" e "BTU/h/m²" continua fora da região viva (ticket 87).
    fireEvent.change(area(), { target: { value: "30" } });
    expect(anuncio.textContent).toBe("Capacidade recomendada: 24.000 BTU/h");
    expect(anuncio.textContent).not.toContain("m²");
    expect(resultado?.textContent).toContain("22.500 BTU/h");
  });

  it("troca o aria-pressed do sol e leva área e sol para as duas saídas", () => {
    abrir();

    fireEvent.click(screen.getByRole("button", { name: "Manhã" }));

    expect(screen.getByText("Manhã").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Tarde").getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(
      screen
        .getByRole("link", { name: /Continuar no Assistente/ })
        .getAttribute("href"),
    ).toBe("/assistente/?forma=metros&area=16&sol=manha");
    expect(
      screen
        .getByRole("link", { name: /Ver aparelhos de 12.000 BTU\/h/ })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=12000");
  });

  it("emite a capacidade do hero no mount e a cada mudança", () => {
    const eventos: CustomEvent[] = [];
    const ouvinte = (evento: Event) => {
      eventos.push(evento as CustomEvent);
    };
    window.addEventListener("capacidade-hero", ouvinte);
    try {
      abrir();

      expect(eventos).toHaveLength(1);
      expect(eventos[0]?.detail).toEqual({ capacidadeBtu: 12000 });

      fireEvent.change(area(), { target: { value: "30" } });

      expect(eventos).toHaveLength(2);
      expect(eventos[1]?.detail).toEqual({ capacidadeBtu: 24000 });
    } finally {
      window.removeEventListener("capacidade-hero", ouvinte);
    }
  });
});
