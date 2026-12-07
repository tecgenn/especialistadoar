import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { describe, expect, it } from "vitest";
import {
  CAPACIDADE_INICIAL_HERO,
  CURADORIA_VAZIA,
  type Curadoria,
  capacidadesDoHero,
  criarContextoCuradoria,
  definirCatalogo,
  definirDestaques,
  definirHero,
  editarOferta,
  heroDaCapacidade,
  idsCuradosCatalogo,
  idsCuradosDestaques,
  validarCuradoria,
} from "../src/lib/curadoria.ts";
import type { Oferta } from "../src/lib/ofertas.ts";

/**
 * O módulo puro da curadoria (ticket 118): schema, elegibilidade, limites,
 * duplicatas, capacidade desconhecida, avisos, fallback e "o hero só reage às
 * chaves". Nenhum I/O: a base, as Análises e as Ofertas são fixtures.
 */

const A = "ap-00000000000a";
const B = "ap-00000000000b";
const C = "ap-00000000000c";
const D = "ap-00000000000d";
const E = "ap-00000000000e";
const F = "ap-00000000000f";

function item(id: string, capacidadesBtu: number[]): ItemConsulta {
  return {
    id,
    marca: "MARCA",
    marcaCatalogo: "MARCA",
    modelo: `MODELO ${id.slice(-1).toUpperCase()}`,
    tipo: "Split Hi-Wall",
    funcao: "Refrigerar",
    capacidadesBtu,
    tensoes: [220],
    classes: ["A"],
    idrs: [7],
    consumosKwh: [300],
  };
}

const dataset: ItemConsulta[] = [
  item(A, [9000, 12000]),
  item(B, [12000]),
  item(C, [18000]),
  item(D, [9000]),
  item(E, [24000]),
  item(F, [12000]),
];

const analises = [
  { aparelhoId: A, imagem: "analises/a/abertura.webp" },
  { aparelhoId: B, imagem: "analises/b/abertura.webp" },
  { aparelhoId: C, imagem: "analises/c/abertura.webp" },
  { aparelhoId: F, imagem: "analises/f/abertura.webp" },
  // Análise sem Oferta: estado inválido, nunca vira card.
  { aparelhoId: E, imagem: "analises/e/abertura.webp" },
  // Análise sem imagem: fora das vitrines.
  { aparelhoId: D, imagem: undefined },
];

const ofertas: Oferta[] = [
  { aparelhoId: A, loja: "Amazon", url: "https://www.amazon.com.br/a" },
  { aparelhoId: B, loja: "Amazon", url: "https://www.amazon.com.br/b" },
  { aparelhoId: C, loja: "Mercado Livre", url: "https://meli.la/c" },
  { aparelhoId: F, loja: "Amazon", url: "https://www.amazon.com.br/f" },
];

const contexto = criarContextoCuradoria({
  dataset,
  analises,
  ofertas,
  capacidadesDestaques: [9000, 12000, 18000, 24000, 30000],
  capacidadesComerciais: [9000, 12000, 18000, 22000, 24000, 30000, 36000],
  capacidadeInicialHero: CAPACIDADE_INICIAL_HERO,
});

const curadoriaValida: Curadoria = {
  hero: { "9000": A, "12000": B, "18000": null },
  destaques: { "9000": [A], "12000": [B, A] },
  catalogo: [A, B, C],
};

function validar(entrada: unknown) {
  return validarCuradoria(entrada, contexto);
}

describe("contexto da curadoria", () => {
  it("deriva elegibilidade (Análise com imagem + Oferta) e o estado inválido", () => {
    expect([...contexto.idsElegiveis].sort()).toEqual([A, B, C, F].sort());
    expect([...contexto.analisesSemOferta].sort()).toEqual([D, E].sort());
    expect(contexto.analisesComImagem.has(D)).toBe(false);
    expect(contexto.capacidadesBase.has(12000)).toBe(true);
    expect(contexto.capacidadesBase.has(30000)).toBe(false);
    expect(contexto.capacidadesComElegivel.has(18000)).toBe(true);
    expect(contexto.capacidadesComElegivel.has(24000)).toBe(false);
  });
});

describe("schema e validação", () => {
  it("aceita a curadoria preenchida e normaliza as posições", () => {
    const { curadoria } = validar(curadoriaValida);
    expect(curadoria).toEqual(curadoriaValida);
  });

  it("aceita a curadoria vazia e lista vazia como fallback", () => {
    expect(validar(CURADORIA_VAZIA).curadoria).toEqual(CURADORIA_VAZIA);
    expect(
      validar({ hero: {}, destaques: { "9000": [] }, catalogo: [] }).curadoria,
    ).toEqual(CURADORIA_VAZIA);
  });

  it("aceita `null` no hero como capacidade monitorada sem card", () => {
    const { curadoria } = validar({
      hero: { "12000": null },
      destaques: {},
      catalogo: [],
    });
    expect(curadoria.hero).toEqual({ "12000": null });
    expect(heroDaCapacidade(curadoria, 12000)).toEqual({
      monitorada: true,
      aparelhoId: null,
    });
  });

  it("recusa insumo que não é objeto, campo desconhecido e hero que não é objeto", () => {
    expect(() => validar(null)).toThrow(/precisa ser um objeto/);
    expect(() =>
      validar({ hero: {}, destaques: {}, catalogo: [], x: 1 }),
    ).toThrow(/campo desconhecido: x/);
    expect(() => validar({ hero: [], destaques: {}, catalogo: [] })).toThrow(
      /`hero` precisa ser um objeto/,
    );
  });

  it("recusa capacidade mal formada, não comercial no hero e fora dos filtros nos destaques", () => {
    expect(() => validar({ hero: { abc: null }, destaques: {} })).toThrow(
      /inteiro positivo/,
    );
    expect(() => validar({ hero: { "11000": null }, destaques: {} })).toThrow(
      /capacidade não comercial/,
    );
    expect(() => validar({ hero: {}, destaques: { "11000": [A] } })).toThrow(
      /fora da curadoria de filtros/,
    );
  });

  it("recusa id mal formado, inexistente, sem imagem ou sem Oferta", () => {
    expect(() =>
      validar({ hero: {}, destaques: { "9000": ["ap-xyz"] } }),
    ).toThrow(/id mal formado/);
    expect(() => validar({ catalogo: ["ap-111111111111"] })).toThrow(
      /inexistente na base/,
    );
    expect(() => validar({ catalogo: [D] })).toThrow(
      /Análise publicada com imagem/,
    );
    expect(() => validar({ catalogo: [E] })).toThrow(/não tem Oferta/);
    expect(() => validar({ destaques: { "9000": [null] } })).toThrow(
      /id de texto/,
    );
  });

  it("recusa id repetido na mesma lista e lista acima do limite", () => {
    expect(() => validar({ destaques: { "12000": [A, A] } })).toThrow(
      /id repetido/,
    );
    expect(() => validar({ catalogo: [A, B, C, F] })).toThrow(/limite é 3/);
  });

  it("avisa, sem falhar, capacidade monitorada sem card, a inicial sem escolha e capacidade fora da base", () => {
    const { avisos } = validar({
      hero: { "12000": null, "24000": null, "30000": null },
      destaques: { "9000": [] },
      catalogo: [],
    });
    expect(avisos).toContainEqual(
      expect.stringContaining("capacidade inicial do hero"),
    );
    expect(avisos).toContainEqual(
      expect.stringContaining("capacidade monitorada sem card elegível"),
    );
    expect(avisos).toContainEqual(
      expect.stringContaining("não existe na base"),
    );
    expect(avisos).toContainEqual(
      expect.stringContaining("Análise sem Oferta"),
    );
  });
});

describe("seleção e fallback", () => {
  it("devolve a lista curada e deixa a posição automática quando não há lista", () => {
    expect(idsCuradosDestaques(curadoriaValida, 12000)).toEqual([B, A]);
    expect(idsCuradosDestaques(curadoriaValida, 18000)).toBeUndefined();
    expect(idsCuradosCatalogo(curadoriaValida)).toEqual([A, B, C]);
    expect(idsCuradosCatalogo(CURADORIA_VAZIA)).toBeUndefined();
    expect(
      idsCuradosDestaques(
        { ...CURADORIA_VAZIA, destaques: { "9000": [] } },
        9000,
      ),
    ).toBeUndefined();
  });

  it("o hero só reage às capacidades com chave", () => {
    expect(capacidadesDoHero(curadoriaValida)).toEqual([9000, 12000, 18000]);
    expect(heroDaCapacidade(curadoriaValida, 12000)).toEqual({
      monitorada: true,
      aparelhoId: B,
    });
    expect(heroDaCapacidade(curadoriaValida, 24000)).toEqual({
      monitorada: false,
      aparelhoId: null,
    });
    expect(capacidadesDoHero(CURADORIA_VAZIA)).toEqual([]);
  });
});

describe("curadoria site-only", () => {
  const raiz = fileURLToPath(new URL("../../../", import.meta.url));

  it("não é um arquivo público nem entra em data/build ou reports", () => {
    expect(existsSync(join(raiz, "apps/site/public/curadoria.json"))).toBe(
      false,
    );
    for (const pasta of ["data/build", "reports"]) {
      const nomes = readdirSync(join(raiz, pasta));
      expect(nomes.some((nome) => nome.includes("curadoria"))).toBe(false);
    }
    for (const artefato of ["consulta.json", "aparelhos.json", "schema.json"]) {
      expect(
        readFileSync(join(raiz, "data/build", artefato), "utf8"),
      ).not.toContain("curadoria");
    }
  });
});

describe("mutações do script", () => {
  it("define e limpa o hero, os destaques e o catálogo pelo mesmo módulo", () => {
    const comHero = definirHero(curadoriaValida, 30000, null, contexto);
    expect(comHero.hero["30000"]).toBeNull();

    const comDestaques = definirDestaques(comHero, 12000, [A, B], contexto);
    expect(comDestaques.destaques["12000"]).toEqual([A, B]);

    const semDestaques = definirDestaques(comDestaques, 12000, [], contexto);
    expect(semDestaques.destaques["12000"]).toBeUndefined();

    const comCatalogo = definirCatalogo(semDestaques, [C], contexto);
    expect(comCatalogo.catalogo).toEqual([C]);

    const semCatalogo = definirCatalogo(comCatalogo, [], contexto);
    expect(semCatalogo.catalogo).toEqual([]);
  });

  it("recusa gravar uma curadoria inválida", () => {
    expect(() => definirCatalogo(CURADORIA_VAZIA, [E], contexto)).toThrow(
      /não tem Oferta/,
    );
  });

  it("edita URL e loja de uma Oferta existente, validando o contrato", () => {
    const ofertasEditadas = editarOferta(ofertas, 0, {
      url: "https://www.amazon.com.br/novo",
      loja: "Amazon",
    });
    expect(ofertasEditadas[0]?.url).toBe("https://www.amazon.com.br/novo");
    expect(() => editarOferta(ofertas, 0, { url: "ftp://x" })).toThrow(
      /http\(s\)/,
    );
    expect(() => editarOferta(ofertas, 99, { url: "https://x.dev" })).toThrow(
      /índice 99/,
    );
  });
});
