import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { describe, expect, it } from "vitest";
import type { AmbienteCuradoria } from "../scripts/curadoria.ts";
import {
  aparelhosElegiveis,
  lerFrontmatter,
  montarResumo,
  renderizarMenuPrincipal,
  rotuloDoAparelho,
} from "../scripts/curadoria.ts";
import {
  CAPACIDADE_INICIAL_HERO,
  type Curadoria,
  criarContextoCuradoria,
} from "../src/lib/curadoria.ts";
import type { FiltrosCurados } from "../src/lib/filtros.ts";
import type { Oferta } from "../src/lib/ofertas.ts";

/**
 * Fumaça do script de curadoria (ticket 118) com dados injetados: o menu, o
 * resumo, o rótulo dos Aparelhos e o parser de frontmatter. Nenhuma rede, sem
 * gravar arquivo e sem abrir o menu interativo.
 */

const A = "ap-00000000000a";
const E = "ap-00000000000e";

function item(
  id: string,
  modelo: string,
  capacidadesBtu: number[],
): ItemConsulta {
  return {
    id,
    marca: "MARCA",
    marcaCatalogo: "MARCA",
    modelo,
    tipo: "Split Hi-Wall",
    funcao: "Refrigerar",
    capacidadesBtu,
    tensoes: [220],
    classes: ["A"],
    idrs: [7],
    consumosKwh: [300],
  };
}

const dataset = [
  item(A, "MODELO A", [9000, 12000]),
  item(E, "MODELO E", [24000]),
];
const filtros: FiltrosCurados = {
  marcas: [],
  btus: [9000, 12000],
  classes: [],
};
const analises = [
  { aparelhoId: A, imagem: "analises/a.webp" },
  { aparelhoId: E, imagem: "analises/e.webp" },
];
const ofertas: Oferta[] = [
  { aparelhoId: A, loja: "Amazon", url: "https://www.amazon.com.br/a" },
];
const contexto = criarContextoCuradoria({
  dataset,
  analises,
  ofertas,
  capacidadesDestaques: filtros.btus,
  capacidadesComerciais: [9000, 12000, 18000, 24000],
  capacidadeInicialHero: CAPACIDADE_INICIAL_HERO,
});
const curadoria: Curadoria = {
  hero: { "9000": A, "12000": null },
  destaques: { "9000": [A] },
  catalogo: [A],
};

const ambiente: AmbienteCuradoria = {
  dataset,
  filtros,
  ofertas,
  analises,
  contexto,
  curadoria,
};

describe("menu do script", () => {
  it("tem as opções numeradas e reusa destaques no Assistente", () => {
    const menu = renderizarMenuPrincipal();
    expect(menu).toContain("1. Links quebrados");
    expect(menu).toContain("2. Hero");
    expect(menu).toContain("3. Aparelhos em destaque (home e Assistente)");
    expect(menu).toContain("4. Catálogo");
    expect(menu).toContain("5. Ofertas");
    expect(menu).toContain("0. Sair");
    expect(menu).not.toContain("Nova Análise");
    expect(menu).not.toContain("Análises sem Oferta");
  });

  it("lista só Aparelhos elegíveis, opcionalmente por capacidade", () => {
    expect(aparelhosElegiveis(ambiente).map((aparelho) => aparelho.id)).toEqual(
      [A],
    );
    expect(
      aparelhosElegiveis(ambiente, 9000).map((aparelho) => aparelho.id),
    ).toEqual([A]);
    expect(aparelhosElegiveis(ambiente, 24000)).toEqual([]);
  });

  it("imprime marca, modelo e capacidade no rótulo", () => {
    expect(rotuloDoAparelho(dataset[0] as ItemConsulta)).toBe(
      "MARCA MODELO A — 9.000 BTU/h / 12.000 BTU/h",
    );
  });

  it("resume a curadoria e aponta a Análise sem Oferta como estado inválido", () => {
    const resumo = montarResumo(ambiente);
    expect(resumo).toContain("## Curadoria atual");
    expect(resumo).toContain("Catálogo: 1 fixo(s).");
    expect(resumo).toContain("- 9.000 BTU/h: MARCA MODELO A");
    expect(resumo).toContain("- 12.000 BTU/h: sem card");
    expect(resumo).toContain("### Estado inválido: Análise sem Oferta");
    expect(resumo).toContain("MARCA MODELO E");
  });

  it("mostra a pendência quando o insumo atual é inválido", () => {
    const resumo = montarResumo({
      ...ambiente,
      pendencia: "Curadoria: catálogo, item 1: Aparelho inexistente.",
    });
    expect(resumo).toContain("### Pendência da curadoria");
    expect(resumo).toContain("Aparelho inexistente");
  });
});

describe("frontmatter", () => {
  it("lê chave/valor, remove aspas e ignora listas e aninhados", () => {
    const dados = lerFrontmatter(
      [
        "---",
        'aparelhoId: "ap-00000000000a"',
        "slug: analise-fixture",
        "data: 2026-10-20",
        "aparelhosComparados:",
        "  - ap-00000000000b",
        "imagem: analises/a.webp",
        "---",
        "",
        "Corpo.",
      ].join("\n"),
    );
    expect(dados.aparelhoId).toBe(A);
    expect(dados.slug).toBe("analise-fixture");
    expect(dados.data).toBe("2026-10-20");
    expect(dados.imagem).toBe("analises/a.webp");
    expect(dados.aparelhosComparados).toBeUndefined();
  });

  it("devolve objeto vazio sem frontmatter", () => {
    expect(lerFrontmatter("Corpo sem frontmatter.")).toEqual({});
  });
});
