import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { describe, expect, it } from "vitest";
import type { Analise } from "../src/lib/analises.ts";
import {
  capacidadesComDestaque,
  cartoesDoHero,
  contarBase,
  destaquesPorCapacidade,
  EXPLICACAO_DO_RECORTE,
  formatarCapacidade,
  formatarClasse,
  formatarNumero,
  jsonLdPerguntasFrequentes,
  PERGUNTAS_FREQUENTES,
} from "../src/lib/home.ts";
import type { Oferta } from "../src/lib/ofertas.ts";

function item(over: Partial<ItemConsulta> = {}): ItemConsulta {
  return {
    id: "x",
    modelo: "M",
    tipo: null,
    funcao: null,
    capacidadesBtu: [],
    tensoes: [],
    classes: [],
    idrs: [],
    consumosKwh: [],
    ...over,
    marca: over.marca ?? "X",
    marcaCatalogo: over.marcaCatalogo ?? over.marca ?? "X",
  };
}

const curadoria = {
  marcas: [
    { valor: "MIDEA", rotulo: "Midea" },
    { valor: "SAMSUNG", rotulo: "Samsung" },
    { valor: "DAIKIN", rotulo: "Daikin" },
  ],
  btus: [36000, 9000, 12000],
  classes: [],
};

describe("contagens da base", () => {
  it("conta Aparelhos, Marcas de catálogo e capacidades distintas", () => {
    const contagens = contarBase([
      item({
        id: "a",
        marca: "MIDEA",
        marcaCatalogo: "MIDEA",
        capacidadesBtu: [9000, 12000],
      }),
      item({
        id: "b",
        marca: "SPRINGER MIDEA",
        marcaCatalogo: "MIDEA",
        capacidadesBtu: [12000],
      }),
      item({ id: "c", marca: "LG", capacidadesBtu: [18000] }),
    ]);
    expect(contagens).toEqual({ aparelhos: 3, marcas: 2, capacidades: 3 });
  });

  it("não conta Marca de catálogo vazia nem capacidade duplicada", () => {
    const contagens = contarBase([
      item({ id: "a", marcaCatalogo: "", capacidadesBtu: [9000, 9000] }),
      item({ id: "b", marcaCatalogo: "", capacidadesBtu: [9000] }),
    ]);
    expect(contagens.aparelhos).toBe(2);
    expect(contagens.marcas).toBe(0);
    expect(contagens.capacidades).toBe(1);
  });
});

describe("formatação pt-BR", () => {
  it("usa o separador de milhar", () => {
    expect(formatarNumero(2227)).toBe("2.227");
    expect(formatarCapacidade(9000)).toBe("9.000 BTU/h");
  });

  it("lê a Classe como letra única ou como faixa, com travessão no dado ausente", () => {
    expect(formatarClasse(["A"])).toBe("A");
    expect(formatarClasse(["A", "C"])).toBe("A – C");
    expect(formatarClasse([])).toBe("—");
  });
});

describe("FAQ e JSON-LD", () => {
  it("tem oito perguntas reais com resposta curta", () => {
    expect(PERGUNTAS_FREQUENTES).toHaveLength(8);
    for (const { pergunta, resposta } of PERGUNTAS_FREQUENTES) {
      expect(pergunta.trim().length).toBeGreaterThan(0);
      expect(resposta.trim().length).toBeGreaterThan(0);
    }
  });

  it("não repete a pergunta de consumo removida no alinhamento do #109", () => {
    expect(
      PERGUNTAS_FREQUENTES.some(
        ({ pergunta }) => pergunta === "Como comparar o consumo de energia?",
      ),
    ).toBe(false);
  });

  it("responde o que é BTU/h e como escolher a tensão pela instalação", () => {
    const btu = PERGUNTAS_FREQUENTES.find(
      ({ pergunta }) => pergunta === "O que é BTU/h?",
    );
    expect(btu).toBeDefined();
    expect(btu?.resposta).toContain("capacidade");
    expect(btu?.resposta).toContain("calor");

    const tensao = PERGUNTAS_FREQUENTES.find(
      ({ pergunta }) => pergunta === "Qual tensão escolher: 127 V ou 220 V?",
    );
    expect(tensao).toBeDefined();
    expect(tensao?.resposta).toContain("instalação");
    expect(tensao?.resposta).toContain("127 V");
    expect(tensao?.resposta).toContain("220 V");
  });

  it("explica o recorte da tabela sem confundir linha excluída, ausência e status do Registro", () => {
    const recorte = PERGUNTAS_FREQUENTES.find(
      ({ pergunta }) => pergunta === "Por que um modelo não aparece na tabela?",
    );
    expect(recorte?.resposta).toBe(EXPLICACAO_DO_RECORTE);
    for (const trecho of [
      "descartadas ao montar a tabela",
      "duplicatas",
      "está ausente",
      "Cancelado e Inativo são status do Registro INMETRO",
      "não o removem da tabela",
    ]) {
      expect(EXPLICACAO_DO_RECORTE).toContain(trecho);
    }
  });

  it("publica um FAQPage válido com as mesmas perguntas e respostas", () => {
    const jsonLd = jsonLdPerguntasFrequentes();
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("FAQPage");

    const entidades = jsonLd.mainEntity as Array<Record<string, unknown>>;
    expect(entidades).toHaveLength(PERGUNTAS_FREQUENTES.length);
    entidades.forEach((entidade, indice) => {
      const esperada = PERGUNTAS_FREQUENTES[indice];
      expect(entidade["@type"]).toBe("Question");
      expect(entidade.name).toBe(esperada?.pergunta);
      expect(entidade.acceptedAnswer).toEqual({
        "@type": "Answer",
        text: esperada?.resposta,
      });
    });
  });
});

describe("destaques por capacidade (ticket 114)", () => {
  function oferta(
    aparelhoId: string,
    titulo?: string,
    loja = "Loja Fixture",
    indice = 1,
  ): Oferta {
    return {
      aparelhoId,
      loja,
      url: `https://loja.example.com/${aparelhoId}${indice === 1 ? "" : `/${indice}`}`,
      ...(titulo === undefined ? {} : { titulo }),
    };
  }

  function analise(over: Partial<Analise> = {}): Analise {
    return {
      aparelhoId: "ap-aaaaaaaaaaaa",
      slug: "analise-a",
      titulo: "Análise A",
      descricao: "Resumo da Análise A.",
      data: "2026-10-20",
      url: "/analises/analise-a/",
      imagem: "analises/a/abertura.webp",
      imagemAlt: "Abertura da Análise A",
      ...over,
    };
  }

  it("só inclui Aparelho com Análise publicada com imagem e ao menos uma Oferta", () => {
    const dataset = [
      item({ id: "sem", capacidadesBtu: [9000] }),
      item({ id: "valido", capacidadesBtu: [9000] }),
      item({ id: "sem-oferta", capacidadesBtu: [9000] }),
      item({ id: "sem-imagem", capacidadesBtu: [9000] }),
      item({ id: "so-oferta", capacidadesBtu: [9000] }),
    ];
    const cartoes = destaquesPorCapacidade(
      {
        dataset,
        analisesPorAparelho: new Map([
          ["valido", analise({ aparelhoId: "valido" })],
          ["sem-oferta", analise({ aparelhoId: "sem-oferta" })],
          [
            "sem-imagem",
            analise({ aparelhoId: "sem-imagem", imagem: undefined }),
          ],
        ]),
        ofertasPorAparelho: new Map([
          ["valido", [oferta("valido")]],
          ["sem-imagem", [oferta("sem-imagem")]],
          ["so-oferta", [oferta("so-oferta")]],
        ]),
      },
      9000,
    );
    expect(cartoes.map((cartao) => cartao.aparelhoId)).toEqual(["valido"]);
  });

  it("ordena pela recência da Análise e limita a quatro cartões", () => {
    const dataset = ["a", "b", "c", "d", "e"].map((id) =>
      item({ id, capacidadesBtu: [12000] }),
    );
    const cartoes = destaquesPorCapacidade(
      {
        dataset,
        analisesPorAparelho: new Map([
          ["a", analise({ aparelhoId: "a", data: "2026-10-10" })],
          ["b", analise({ aparelhoId: "b", data: "2026-10-24" })],
          ["c", analise({ aparelhoId: "c", data: "2026-10-22" })],
          ["d", analise({ aparelhoId: "d", data: "2026-10-23" })],
          ["e", analise({ aparelhoId: "e", data: "2026-10-21" })],
        ]),
        ofertasPorAparelho: new Map(
          ["a", "b", "c", "d", "e"].map((id) => [id, [oferta(id)]]),
        ),
      },
      12000,
    );
    expect(cartoes.map((cartao) => cartao.aparelhoId)).toEqual([
      "b",
      "d",
      "c",
      "e",
    ]);
  });

  it("não altera a ordem recebida no empate de datas", () => {
    const dataset = [
      item({ id: "a", capacidadesBtu: [9000] }),
      item({ id: "b", capacidadesBtu: [9000] }),
    ];
    const cartoes = destaquesPorCapacidade(
      {
        dataset,
        analisesPorAparelho: new Map([
          ["a", analise({ aparelhoId: "a", data: "2026-10-20" })],
          ["b", analise({ aparelhoId: "b", data: "2026-10-20" })],
        ]),
        ofertasPorAparelho: new Map([
          ["a", [oferta("a")]],
          ["b", [oferta("b")]],
        ]),
      },
      9000,
    );
    expect(cartoes.map((cartao) => cartao.aparelhoId)).toEqual(["a", "b"]);
  });

  it("expõe marca, modelo, capacidade, Classe, IDRS, Análise e Ofertas", () => {
    const [cartao] = destaquesPorCapacidade(
      {
        dataset: [
          item({
            id: "a",
            marca: "MIDEA",
            modelo: "Modelo A",
            tipo: "Split Hi-Wall",
            capacidadesBtu: [12000],
            classes: ["A", "C"],
            idrs: [3.5, 4.2],
          }),
        ],
        analisesPorAparelho: new Map([["a", analise({ aparelhoId: "a" })]]),
        ofertasPorAparelho: new Map([["a", [oferta("a", "Comprar na Loja")]]]),
      },
      12000,
    );
    expect(cartao).toEqual({
      aparelhoId: "a",
      marca: "MIDEA",
      modelo: "Modelo A",
      tipo: "Split Hi-Wall",
      capacidadeBtu: 12000,
      classes: ["A", "C"],
      idrs: [3.5, 4.2],
      analise: analise({ aparelhoId: "a" }),
      ofertas: [
        {
          url: "https://loja.example.com/a",
          loja: "Loja Fixture",
          rotulo: "Comprar na Loja",
        },
      ],
    });
  });

  it("mantém as duas Ofertas na ordem do arquivo, sem escolher a melhor loja", () => {
    const [cartao] = destaquesPorCapacidade(
      {
        dataset: [item({ id: "a", capacidadesBtu: [12000] })],
        analisesPorAparelho: new Map([["a", analise({ aparelhoId: "a" })]]),
        ofertasPorAparelho: new Map([
          [
            "a",
            [
              oferta("a", undefined, "Mercado Livre", 1),
              oferta("a", undefined, "Amazon", 2),
            ],
          ],
        ]),
      },
      12000,
    );
    expect(cartao?.ofertas).toEqual([
      {
        url: "https://loja.example.com/a",
        loja: "Mercado Livre",
        rotulo: "Ver oferta",
      },
      {
        url: "https://loja.example.com/a/2",
        loja: "Amazon",
        rotulo: "Ver oferta",
      },
    ]);
  });

  it("escolhe só capacidades curadas com destaque, na ordem da curadoria e sem teto", () => {
    const dataset = [
      item({ id: "a", capacidadesBtu: [9000] }),
      item({ id: "b", capacidadesBtu: [12000] }),
      item({ id: "c", capacidadesBtu: [18000] }),
      item({ id: "d", capacidadesBtu: [36000] }),
    ];
    const analisesPorAparelho = new Map<string, Analise>([
      ["a", analise({ aparelhoId: "a" })],
      ["b", analise({ aparelhoId: "b" })],
      ["d", analise({ aparelhoId: "d" })],
    ]);
    const ofertasPorAparelho = new Map<string, Oferta[]>([
      ["a", [oferta("a")]],
      ["b", [oferta("b")]],
      // 18.000 só tem Oferta, sem Análise: não vira bloco.
      ["c", [oferta("c")]],
      ["d", [oferta("d")]],
    ]);
    const blocos = capacidadesComDestaque(
      { dataset, analisesPorAparelho, ofertasPorAparelho },
      curadoria,
    );
    expect(blocos.map((bloco) => bloco.capacidadeBtu)).toEqual([
      36000, 9000, 12000,
    ]);
    expect(
      blocos.map((bloco) => bloco.cartoes.map((cartao) => cartao.aparelhoId)),
    ).toEqual([["d"], ["a"], ["b"]]);
  });

  it("não cria bloco para capacidade curada sem destaque", () => {
    const blocos = capacidadesComDestaque(
      {
        dataset: [item({ id: "a", capacidadesBtu: [9000] })],
        analisesPorAparelho: new Map(),
        ofertasPorAparelho: new Map([["a", [oferta("a")]]]),
      },
      curadoria,
    );
    expect(blocos).toEqual([]);
  });
});

describe("cartões do hero (ticket 120)", () => {
  const analise = (aparelhoId: string): Analise => ({
    aparelhoId,
    slug: `analise-${aparelhoId}`,
    titulo: `Análise ${aparelhoId}`,
    descricao: `Resumo ${aparelhoId}.`,
    data: "2026-10-20",
    url: `/analises/analise-${aparelhoId}/`,
    imagem: `analises/${aparelhoId}/abertura.webp`,
    imagemAlt: `Abertura ${aparelhoId}`,
  });

  const oferta = (aparelhoId: string): Oferta => ({
    aparelhoId,
    loja: "Loja Fixture",
    url: `https://loja.example.com/${aparelhoId}`,
  });

  it("monta um cartão por capacidade monitorada, em ordem crescente, e ignora null e id ausente", () => {
    const indice = {
      dataset: [
        item({ id: "a", capacidadesBtu: [9000] }),
        item({ id: "b", capacidadesBtu: [18000] }),
        item({ id: "sem-oferta", capacidadesBtu: [24000] }),
      ],
      analisesPorAparelho: new Map([
        ["a", analise("a")],
        ["b", analise("b")],
        ["sem-oferta", analise("sem-oferta")],
      ]),
      ofertasPorAparelho: new Map([
        ["a", [oferta("a")]],
        ["b", [oferta("b")]],
      ]),
    };
    const selecao = {
      hero: {
        "18000": "b",
        "12000": null,
        "9000": "a",
        "24000": "sem-oferta",
        "30000": "ap-ausente",
      },
      destaques: {},
      catalogo: [],
    };
    const cartoes = cartoesDoHero(indice, selecao);
    expect(cartoes.map((cartao) => cartao.capacidadeBtu)).toEqual([
      9000, 18000,
    ]);
    expect(cartoes.map((cartao) => cartao.aparelhoId)).toEqual(["a", "b"]);
  });

  it("não monta cartão com a seleção vazia", () => {
    expect(
      cartoesDoHero(
        {
          dataset: [],
          analisesPorAparelho: new Map(),
          ofertasPorAparelho: new Map(),
        },
        { hero: {}, destaques: {}, catalogo: [] },
      ),
    ).toEqual([]);
  });
});
