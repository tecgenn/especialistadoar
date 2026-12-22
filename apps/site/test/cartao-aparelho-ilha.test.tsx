// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import CartaoAparelhoIsla from "../src/components/cartao-aparelho/CartaoAparelhoIsla.tsx";
import type { CartaoDeAparelho } from "../src/lib/cartao-aparelho.ts";

/**
 * O Cartão de Aparelho nas ilhas (ticket 119): a implementação React tem de
 * renderizar o mesmo contrato da Astro — com foto no formato `compacto`, sem
 * quadro nos formatos sem foto, a placa 2×2 com a Classe colorida e degradando
 * com elegância quando falta Análise ou Oferta. Nenhuma cor, medida ou rótulo
 * vive no componente.
 */

const oferta = {
  loja: "amazon",
  url: "https://www.amazon.com.br/dp/B0TESTE",
  rotulo: "Ver oferta",
};

const base: CartaoDeAparelho = {
  aparelhoId: "ap-03be1a749866",
  marca: "LG",
  modelo: "S3NQ09AA31F+S3UQ09AA31F",
  tipo: "Split Hi-Wall",
  capacidadeBtu: 9000,
  classes: ["A"],
  idrs: [7],
  analise: {
    url: "/analises/lg-dual-inverter-ai-voice-9000/",
    titulo: "LG Dual Inverter AI Voice 9.000 BTUs",
    imagemAlt: "Unidade interna do LG Dual Inverter",
    imagemFoco: "50% 40%",
  },
  ofertas: [oferta],
  formato: "compacto",
};

afterEach(cleanup);

describe("Cartão de Aparelho na ilha", () => {
  it("renderiza a foto padrão decorativa, a placa 2×2, ações e Oferta no formato compacto", () => {
    const { container } = render(
      <CartaoAparelhoIsla
        cartao={base}
        imagem={{
          src: "/_astro/ar-condicionado-padrao.webp",
          largura: 720,
          altura: 480,
        }}
      />,
    );
    const cartao = container.querySelector(".cartao-aparelho--compacto");
    expect(cartao).not.toBeNull();

    const foto = container.querySelector<HTMLImageElement>(
      ".cartao-aparelho-foto img",
    );
    expect(foto).not.toBeNull();
    expect(foto?.getAttribute("src")).toBe(
      "/_astro/ar-condicionado-padrao.webp",
    );
    expect(foto?.getAttribute("alt")).toBe("");
    expect(foto?.getAttribute("aria-hidden")).toBe("true");
    expect(foto?.getAttribute("loading")).toBe("lazy");
    expect(foto?.getAttribute("decoding")).toBe("async");
    expect(foto?.getAttribute("style")).toBeNull();
    expect(foto?.style.objectPosition).toBe("");

    expect(container.querySelector(".cartao-aparelho-ident")).not.toBeNull();
    expect(screen.getByText("S3NQ09AA31F+S3UQ09AA31F")).toBeTruthy();
    expect(screen.queryByText("Marca:")).toBeNull();
    expect(screen.queryByText("Modelo:")).toBeNull();

    expect(container.querySelector(".cartao-aparelho-placa")).not.toBeNull();
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(screen.getByText(rotulo)).toBeTruthy();
    }
    expect(screen.getByText("9.000 BTU/h")).toBeTruthy();
    expect(screen.getByText("Split")).toBeTruthy();
    expect(screen.queryByText("Split Hi-Wall")).toBeNull();

    const etiqueta = container.querySelector(".etiqueta-classe");
    expect(etiqueta).not.toBeNull();
    expect(etiqueta?.getAttribute("data-classe")).toBe("A");
    expect(etiqueta?.textContent).toContain("A");

    const analise = screen.getByRole("link", { name: "Ver análise" });
    expect(analise.getAttribute("href")).toBe(
      "/analises/lg-dual-inverter-ai-voice-9000/",
    );
    const ficha = screen.getByRole("link", { name: "Ver ficha técnica" });
    expect(ficha.getAttribute("href")).toBe("/aparelhos/ap-03be1a749866/");

    const badge = screen.getByRole("link", {
      name: "Ver oferta na Amazon — link de afiliado",
    });
    const link = screen.getByRole("link", {
      name: "Ver oferta — Amazon — link de afiliado",
    });
    for (const alvo of [badge, link]) {
      expect(alvo.getAttribute("href")).toBe(oferta.url);
      expect(alvo.getAttribute("rel")).toBe("sponsored nofollow noopener");
      expect(alvo.getAttribute("target")).toBe("_blank");
    }
    expect(badge.querySelector("img")?.getAttribute("title")).toBe(
      "link de afiliado",
    );
    expect(link.querySelector(".cartao-aparelho-oferta-icone")).not.toBeNull();
  });

  it("renderiza o formato retangular denso com cabeçalho, placa 2×2 e Classe colorida", () => {
    const { container } = render(
      <CartaoAparelhoIsla
        cartao={{ ...base, formato: "retangular" }}
        imagem={{ src: "/_astro/foto.webp", largura: 720, altura: 480 }}
      />,
    );
    expect(container.querySelector(".cartao-aparelho-foto")).toBeNull();
    expect(container.querySelector(".cartao-aparelho-cabeca")).not.toBeNull();
    expect(screen.getByText("S3NQ09AA31F+S3UQ09AA31F")).toBeTruthy();
    expect(container.querySelector(".cartao-aparelho-placa")).not.toBeNull();
    expect(container.querySelector(".cartao-aparelho-faixa")).toBeNull();
    expect(container.querySelector(".cartao-aparelho-tipo")).toBeNull();
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(screen.getByText(rotulo)).toBeTruthy();
    }
    expect(screen.getByText("Split")).toBeTruthy();
    expect(screen.queryByText("Split Hi-Wall")).toBeNull();
    expect(screen.queryByText("Marca:")).toBeNull();
    expect(screen.queryByText("Modelo:")).toBeNull();
    expect(
      container.querySelector(".etiqueta-classe")?.getAttribute("data-classe"),
    ).toBe("A");
  });

  it("não reserva quadro nos formatos sem foto", () => {
    for (const formato of ["retangular", "slot"] as const) {
      const { container, unmount } = render(
        <CartaoAparelhoIsla
          cartao={{ ...base, formato }}
          imagem={{ src: "/_astro/foto.webp", largura: 720, altura: 480 }}
        />,
      );
      expect(
        container.querySelector(".cartao-aparelho-foto"),
        formato,
      ).toBeNull();
      expect(
        container.querySelector(".cartao-aparelho-cabeca"),
        formato,
      ).not.toBeNull();
      expect(
        container.querySelector(".cartao-aparelho-placa"),
        formato,
      ).not.toBeNull();
      expect(
        screen.getByRole("link", { name: "Ver ficha técnica" }),
      ).toBeTruthy();
      unmount();
    }
  });

  it("mostra o nome da marca em texto no slot e a etiqueta em faixa quando as classes divergem", () => {
    const { container } = render(
      <CartaoAparelhoIsla
        cartao={{
          ...base,
          marca: "Midea",
          classes: ["B", "A"],
          formato: "slot",
        }}
      />,
    );
    const fallback = container.querySelector(".marca-logo-fallback");
    expect(fallback?.textContent).toBe("Midea");
    const etiqueta = container.querySelector(".etiqueta-classe");
    expect(etiqueta?.getAttribute("data-classe")).toBe("B");
    expect(etiqueta?.textContent).toContain("A – B");
  });

  it("usa travessão na Classe quando não há Classe informada", () => {
    render(
      <CartaoAparelhoIsla
        cartao={{ ...base, classes: [], formato: "retangular" }}
      />,
    );
    expect(screen.queryByText("Classe:")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
    expect(document.querySelector(".etiqueta-classe")).toBeNull();
  });

  it("mantém a placa e a ficha quando falta Análise e Oferta", () => {
    const { container } = render(
      <CartaoAparelhoIsla
        cartao={{
          ...base,
          analise: undefined,
          ofertas: undefined,
          formato: "slot",
        }}
      />,
    );
    expect(container.querySelector(".cartao-aparelho-placa")).not.toBeNull();
    expect(
      container.querySelector(".cartao-aparelho-acoes--unica"),
    ).not.toBeNull();
    expect(screen.queryByText("Ver análise")).toBeNull();
    expect(container.querySelector(".cartao-aparelho-ofertas")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Ver ficha técnica" }),
    ).toBeTruthy();
  });

  it("renderiza o conteúdo próprio do formato slot", () => {
    render(
      <CartaoAparelhoIsla cartao={{ ...base, formato: "slot" }}>
        <p>Custo estimado: R$ 40,61</p>
        <button type="button">Trocar</button>
        <button type="button">Remover</button>
      </CartaoAparelhoIsla>,
    );
    expect(screen.getByText("Custo estimado: R$ 40,61")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Trocar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remover" })).toBeTruthy();
  });
});
