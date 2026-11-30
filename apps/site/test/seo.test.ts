import { describe, expect, it } from "vitest";
import { jsonLdDaTrilha } from "../src/lib/seo.ts";

const SITE = new URL("https://especialista-do-ar.pages.dev");

describe("jsonLdDaTrilha", () => {
  it("publica um BreadcrumbList com posições, rótulos e URLs absolutas", () => {
    const jsonLd = jsonLdDaTrilha(
      [
        { rotulo: "Início", href: "/" },
        { rotulo: "Análises", href: "/analises/" },
        { rotulo: "Uma análise" },
      ],
      "https://especialista-do-ar.pages.dev/analises/uma-analise/",
      SITE,
    );

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("BreadcrumbList");
    expect(jsonLd.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Início",
        item: "https://especialista-do-ar.pages.dev/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Análises",
        item: "https://especialista-do-ar.pages.dev/analises/",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Uma análise",
        item: "https://especialista-do-ar.pages.dev/analises/uma-analise/",
      },
    ]);
  });

  it("fecha na URL canônica da página e preserva a querystring do recorte", () => {
    const jsonLd = jsonLdDaTrilha(
      [
        { rotulo: "Aparelhos", href: "/aparelhos/" },
        { rotulo: "Midea", href: "/aparelhos/?marca=Midea" },
        { rotulo: "Modelo" },
      ],
      "https://especialista-do-ar.pages.dev/aparelhos/ap-1/",
      SITE,
    );
    const itens = jsonLd.itemListElement as Array<{ item: string }>;

    expect(itens[1]?.item).toBe(
      "https://especialista-do-ar.pages.dev/aparelhos/?marca=Midea",
    );
    expect(itens[2]?.item).toBe(
      "https://especialista-do-ar.pages.dev/aparelhos/ap-1/",
    );
  });

  it("deriva a base da própria URL quando o site não é informado", () => {
    const jsonLd = jsonLdDaTrilha(
      [{ rotulo: "Aparelhos", href: "/aparelhos/" }, { rotulo: "Modelo" }],
      "https://especialista-do-ar.pages.dev/aparelhos/ap-1/",
    );
    const itens = jsonLd.itemListElement as Array<{ item: string }>;

    expect(itens[0]?.item).toBe(
      "https://especialista-do-ar.pages.dev/aparelhos/",
    );
    expect(itens[1]?.item).toBe(
      "https://especialista-do-ar.pages.dev/aparelhos/ap-1/",
    );
  });
});
