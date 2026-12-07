import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { describe, expect, it } from "vitest";
import type { AmbienteSelecao } from "../scripts/selecao.ts";
import {
  alternarMarcado,
  aparelhosElegiveis,
  lerFrontmatter,
  montarResumo,
  renderizarMenuPrincipal,
  rotuloDoAparelho,
  serializarSelecao,
} from "../scripts/selecao.ts";
import type { FiltrosCurados } from "../src/lib/filtros.ts";
import type { Oferta } from "../src/lib/ofertas.ts";
import {
  CAPACIDADE_INICIAL_HERO,
  criarContextoSelecao,
  type Selecao,
} from "../src/lib/selecao.ts";

/**
 * Fumaça do script de seleção (ticket 118) com dados injetados: o menu, o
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
const contexto = criarContextoSelecao({
  dataset,
  analises,
  ofertas,
  capacidadesDestaques: filtros.btus,
  capacidadesComerciais: [9000, 12000, 18000, 24000],
  capacidadeInicialHero: CAPACIDADE_INICIAL_HERO,
});
const selecao: Selecao = {
  hero: { "9000": A, "12000": null },
  destaques: { "9000": [A] },
  catalogo: [A],
};

const ambiente: AmbienteSelecao = {
  dataset,
  filtros,
  ofertas,
  analises,
  contexto,
  selecao,
};

describe("menu do script", () => {
  it("mostra as ferramentas e a legenda de teclas, sem numeração", () => {
    const menu = renderizarMenuPrincipal();
    expect(menu).toContain("Seleção de vitrines — escolha a ferramenta");
    expect(menu).toContain("↑/↓ navega · Enter escolhe · Esc/b sai");
    expect(menu).toContain("Links quebrados");
    expect(menu).toContain("Hero");
    expect(menu).toContain(
      "Aparelhos em destaque — até 3 Aparelhos por capacidade (home e Assistente)",
    );
    expect(menu).toContain("Catálogo");
    expect(menu).toContain("Ofertas");
    expect(menu).toContain("Sair");
    expect(menu).not.toContain("1. Links quebrados");
    expect(menu).not.toContain("Nova Análise");
    expect(menu).not.toContain("Análises sem Oferta");
  });

  it("marca e desmarca sem passar do limite da tela", () => {
    const marcados = ["a", "b"];
    expect(alternarMarcado(marcados, "c", 3)).toEqual({
      marcados: ["a", "b", "c"],
      limiteAtingido: false,
    });
    expect(alternarMarcado(["a", "b", "c"], "d", 3)).toEqual({
      marcados: ["a", "b", "c"],
      limiteAtingido: true,
    });
    expect(alternarMarcado(marcados, "b", 3)).toEqual({
      marcados: ["a"],
      limiteAtingido: false,
    });
  });

  it("grava a seleção no formato compacto, com capacidades em ordem", () => {
    const texto = serializarSelecao({
      hero: { "12000": A, "9000": null },
      destaques: { "12000": [A], "9000": [A, E] },
      catalogo: [A],
    });
    expect(texto).toBe(
      [
        "{",
        '  "hero": {',
        '    "9000": null,',
        `    "12000": "${A}"`,
        "  },",
        '  "destaques": {',
        `    "9000": ["${A}", "${E}"],`,
        `    "12000": ["${A}"]`,
        "  },",
        `  "catalogo": ["${A}"]`,
        "}",
        "",
      ].join("\n"),
    );
    expect(JSON.parse(texto)).toEqual({
      hero: { "12000": A, "9000": null },
      destaques: { "12000": [A], "9000": [A, E] },
      catalogo: [A],
    });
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

  it("resume a seleção e aponta a Análise sem Oferta como estado inválido", () => {
    const resumo = montarResumo(ambiente);
    expect(resumo).toContain("## Seleção atual");
    expect(resumo).toContain("Catálogo: 1 fixo(s).");
    expect(resumo).toContain("- 9.000 BTU/h: MARCA MODELO A");
    expect(resumo).toContain("- 12.000 BTU/h: sem card");
    expect(resumo).toContain("### Estado inválido: Análise sem Oferta");
    expect(resumo).toContain("MARCA MODELO E");
  });

  it("mostra a pendência quando o insumo atual é inválido", () => {
    const resumo = montarResumo({
      ...ambiente,
      pendencia: "Seleção: catálogo, item 1: Aparelho inexistente.",
    });
    expect(resumo).toContain("### Pendência da seleção");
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
