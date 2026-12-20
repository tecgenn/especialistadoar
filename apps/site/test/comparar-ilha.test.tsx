// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Comparar from "../src/components/Comparar.tsx";
import type { Oferta } from "../src/lib/ofertas.ts";
import {
  type TarifasCuradas,
  UFS,
  validarTarifas,
} from "../src/lib/tarifas.ts";
import { mesclarChaves } from "../src/lib/url.ts";

/**
 * A ilha da Comparação (ticket 49): três campos de busca que viram cartões com
 * os atributos técnicos e o contrato `?ids=` na URL. Os testes exercitam o que
 * a pessoa vê e o que a URL passa a conter — nunca o estado interno.
 */
const itens: ItemConsulta[] = [
  {
    id: "ap-aaaaaaaaaaaa",
    marca: "SAMSUNG",
    marcaCatalogo: "SAMSUNG",
    modelo: "WindFree AI Pro",
    tipo: "Split Hi-Wall",
    funcao: "Frio",
    capacidadesBtu: [12000],
    tensoes: [220],
    classes: ["A"],
    idrs: [6.2],
    consumosKwh: [320],
  },
  {
    id: "ap-bbbbbbbbbbbb",
    marca: "LG",
    marcaCatalogo: "LG",
    modelo: "Dual Inverter",
    tipo: "Split Hi-Wall",
    funcao: "Frio",
    capacidadesBtu: [12000],
    tensoes: [220],
    classes: ["B"],
    idrs: [5.1],
    consumosKwh: [350],
  },
  {
    id: "ap-cccccccccccc",
    marca: "MIDEA",
    marcaCatalogo: "MIDEA",
    modelo: "Xtreme Save",
    tipo: "Split Hi-Wall",
    funcao: "Quente/Frio",
    capacidadesBtu: [9000, 12000],
    tensoes: [127, 220],
    classes: ["A"],
    idrs: [5.5],
    consumosKwh: [300],
  },
  {
    id: "ap-dddddddddddd",
    marca: "GREE",
    marcaCatalogo: "GREE",
    modelo: "G-Top Inverter",
    tipo: "Janela",
    funcao: "Frio",
    capacidadesBtu: [9000],
    tensoes: [220],
    classes: ["C"],
    idrs: [3.5],
    consumosKwh: [100],
  },
  {
    id: "ap-eeeeeeeeeeee",
    marca: "ELGIN",
    marcaCatalogo: "ELGIN",
    modelo: "Piso Teto",
    tipo: "Split Piso-teto",
    funcao: "Frio",
    capacidadesBtu: [30000],
    tensoes: [220],
    classes: ["D"],
    idrs: [2],
    consumosKwh: [150],
  },
  {
    id: "ap-ffffffffffff",
    marca: "PHILCO",
    marcaCatalogo: "PHILCO",
    modelo: "Sem consumo",
    tipo: "Split Hi-Wall",
    funcao: "Frio",
    capacidadesBtu: [12000],
    tensoes: [220],
    classes: ["A"],
    idrs: [5],
    consumosKwh: [],
  },
];

/** A curadoria do teste, a mesma da ficha: SP a R$ 0,85/kWh. */
const tarifas: TarifasCuradas = validarTarifas({
  ufs: UFS.map(({ uf, nome }) => ({
    uf,
    nome,
    tarifa: uf === "SP" ? 0.85 : uf === "RJ" ? 0.95 : 0.9,
    referencia: "2026-11",
    fonte: "ANEEL",
  })),
});

/** Um Aparelho tem Análise: o selo aparece no cabeçalho da coluna. */
const analisados = new Map([
  [
    "ap-aaaaaaaaaaaa",
    { titulo: "Vale a pena o WindFree?", url: "/analises/windfree/" },
  ],
]);

/**
 * A Oferta de fixture (ticket 59): só o primeiro modelo da base tem uma. A
 * lista chega já resolvida e validada pelo build — a ilha não baixa nada.
 */
const ofertas: Oferta[] = [
  {
    aparelhoId: "ap-aaaaaaaaaaaa",
    loja: "Loja do teste",
    url: "https://loja.example.com/windfree",
  },
];

function servirConsulta(dataset: ItemConsulta[] = itens) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => dataset })),
  );
}

/** Renderiza a ilha na URL dada e espera o dataset; o resto é comportamento. */
async function montar(url = "/comparar/", ofertasDaIlha = ofertas) {
  window.history.replaceState(null, "", url);
  render(
    <Comparar
      analisados={analisados}
      ofertas={ofertasDaIlha}
      tarifas={tarifas}
    />,
  );
  await waitFor(() =>
    expect(screen.queryByText("Carregando a base…")).toBeNull(),
  );
}

function idsDaUrl(): string | null {
  return new URLSearchParams(window.location.search).get("ids");
}

function busca(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

/**
 * Só os campos de busca, pelos rótulos visíveis — o `<select>` de UF do painel
 * também tem papel de combobox e não entra aqui.
 */
const ROTULOS_BUSCA = ["Modelo 1", "Modelo 2", "Modelo 3"] as const;

function campos(): HTMLElement[] {
  return ROTULOS_BUSCA.map((rotulo) =>
    screen.queryByRole("combobox", { name: rotulo }),
  ).filter((campo): campo is HTMLElement => campo !== null);
}

/** O painel de custo pelo título, sem depender de classe. */
function painelCusto(): HTMLElement | null {
  return screen.queryByRole("region", {
    name: /custo estimado — seu cenário/i,
  });
}

/** Os cartões de modelo são os `<article>` da ilha. */
function cartoes(): HTMLElement[] {
  return screen.queryAllByRole("article");
}

/** O texto de cada cartão, na ordem dos slots: a comparação é cartão a cartão. */
function colunas(): string[] {
  return cartoes().map((cartao) => cartao.textContent ?? "");
}

/** O CSS-fonte: o jsdom não calcula layout, então o contrato visual é lido aqui. */
function cssFonte(): string {
  return readFileSync(
    join(process.cwd(), "apps/site/src/styles/global.css"),
    "utf8",
  );
}

/** Extrai as declarações de uma regra, sem depender da ordem delas. */
function regraCss(css: string, seletor: string): string {
  const escapado = seletor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const padrao = new RegExp(`${escapado}\\s*\\{([^}]*)\\}`, "g");
  for (const encontrada of css.matchAll(padrao)) {
    const indice = encontrada.index ?? 0;
    // Um seletor pode aparecer primeiro como membro de um grupo (a linha
    // anterior termina em vírgula); queremos a regra que é só dele.
    if (!css.slice(0, indice).trimEnd().endsWith(",")) {
      return encontrada[1] ?? "";
    }
  }
  throw new Error(`Regra CSS não encontrada: ${seletor}`);
}

/** Escolhe uma sugestão digitando no campo indicado. */
async function escolherNoCampo(slot: number, termo: string, modelo: string) {
  fireEvent.change(campos()[slot] as HTMLElement, {
    target: { value: termo },
  });
  const opcao = await screen.findByRole("option", { name: new RegExp(modelo) });
  fireEvent.click(opcao);
}

beforeEach(() => {
  servirConsulta();
  window.history.replaceState(null, "", "/comparar/");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Comparação vazia", () => {
  it("mostra os três campos e um estado que explica como comparar", async () => {
    await montar();

    expect(campos()).toHaveLength(3);
    expect(
      screen.getByRole("heading", { name: /nada para comparar/i }),
    ).toBeDefined();
    expect(screen.getByText(/Escolha até três modelos/)).toBeDefined();
    const frase = document.querySelector(".estado-vazio-frase");
    expect(frase?.querySelectorAll(".estado-vazio-frase-linha")).toHaveLength(
      2,
    );
    expect(
      screen.getByRole("link", { name: "Ver todos os aparelhos" }),
    ).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos" })
        .getAttribute("data-astro-prefetch"),
    ).toBe("");
    expect(screen.queryByRole("table")).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Limpar comparação" }),
    ).toBeNull();
  });
});

describe("combobox de modelos", () => {
  it("filtra o consulta.json e mostra marca, modelo, capacidade e tipo", async () => {
    await montar();

    fireEvent.change(campos()[0] as HTMLElement, {
      target: { value: "midea" },
    });

    const opcao = await screen.findByRole("option", {
      name: /Xtreme Save/,
    });
    expect(opcao.textContent).toContain("MIDEA");
    expect(opcao.textContent).toContain("9.000 – 12.000 BTU/h");
    expect(opcao.textContent).toContain("Split Hi-Wall");
    expect(
      (campos()[0] as HTMLInputElement).getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("navega com as setas e escolhe com Enter", async () => {
    await montar();

    const campo = campos()[0] as HTMLElement;
    fireEvent.change(campo, { target: { value: "gree" } });
    await screen.findByRole("option", { name: /G-Top Inverter/ });

    fireEvent.keyDown(campo, { key: "ArrowDown" });
    fireEvent.keyDown(campo, { key: "Enter" });

    expect(
      await screen.findByRole("button", {
        name: "Trocar GREE G-Top Inverter",
      }),
    ).toBeDefined();
    expect(idsDaUrl()).toBe("ap-dddddddddddd");
  });

  it("fecha a lista com Esc sem escolher", async () => {
    await montar();

    const campo = campos()[0] as HTMLElement;
    fireEvent.change(campo, { target: { value: "dual" } });
    await screen.findByRole("option", { name: /Dual Inverter/ });

    fireEvent.keyDown(campo, { key: "Escape" });

    expect(screen.queryByRole("option")).toBeNull();
    expect((campo as HTMLInputElement).value).toBe("");
    expect(idsDaUrl()).toBeNull();
  });

  it("escolher vira cartão com Trocar e Remover, com os dados técnicos", async () => {
    await montar();

    await escolherNoCampo(0, "midea", "Xtreme Save");

    expect(
      screen.getByRole("button", { name: "Trocar MIDEA Xtreme Save" }),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Remover MIDEA Xtreme Save" }),
    ).toBeDefined();
    expect(idsDaUrl()).toBe("ap-cccccccccccc");
    expect(campos()).toHaveLength(2);
    expect(colunas()).toHaveLength(1);
    expect(colunas()[0]).toContain("MIDEA");
    expect(colunas()[0]).toContain("Xtreme Save");
    expect(colunas()[0]).toContain("Ver ficha");
    expect(screen.getByText(/Adicione um segundo modelo/)).toBeDefined();
  });

  it("não repete um Aparelho já escolhido nas sugestões", async () => {
    await montar();
    await escolherNoCampo(0, "midea", "Xtreme Save");

    fireEvent.change(campos()[0] as HTMLElement, {
      target: { value: "midea" },
    });

    expect(screen.queryByRole("option", { name: /Xtreme Save/ })).toBeNull();
    expect(screen.getByText("Nenhum modelo encontrado.")).toBeDefined();
  });
});

describe("slots de instrumento (ticket 79)", () => {
  it("mostra três slots posicionais e numerados antes de qualquer escolha", async () => {
    await montar();

    const lista = screen.getByRole("list", { name: "Modelos em comparação" });
    const slots = Array.from(lista.children) as HTMLElement[];
    expect(slots).toHaveLength(3);
    for (const [indice, slot] of slots.entries()) {
      expect(slot.textContent).toContain(`0${indice + 1}`);
      expect(within(slot).getByRole("combobox")).toBeDefined();
    }
  });

  it("preenche as posições na ordem e deixa o último slot livre", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const lista = screen.getByRole("list", { name: "Modelos em comparação" });
    const slots = Array.from(lista.children) as HTMLElement[];
    expect(slots).toHaveLength(3);
    expect(
      slots.map((slot) => within(slot).queryAllByRole("article").length),
    ).toEqual([1, 1, 0]);
    expect(
      within(slots[2] as HTMLElement).getByRole("combobox", {
        name: "Modelo 3",
      }),
    ).toBeDefined();
    for (const rotulo of ["Consumo mensal", "Custo mensal", "Custo anual"]) {
      expect(within(slots[0] as HTMLElement).getByText(rotulo)).toBeDefined();
    }
  });

  it("usa o Cartão de Aparelho sem foto, com placa, dois links de leitura e custo", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const primeiro = cartoes()[0] as HTMLElement;
    // A placa 2×2 traz os quatro dados técnicos, como nas vitrines; marca e
    // modelo ficam no cabeçalho do cartão.
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(within(primeiro).getByText(rotulo)).toBeDefined();
    }
    expect(within(primeiro).queryByText("Marca:")).toBeNull();
    expect(within(primeiro).queryByText("Modelo:")).toBeNull();
    expect(primeiro.textContent).toContain("SAMSUNG");
    expect(primeiro.textContent).toContain("WindFree AI Pro");
    expect(primeiro.textContent).toContain("12.000 BTU/h");
    expect(primeiro.textContent).toContain("6,2");
    const etiquetaClasse = primeiro.querySelector(
      ".cartao-aparelho-dado--classe .etiqueta-classe",
    );
    expect(etiquetaClasse?.getAttribute("data-classe")).toBe("A");
    expect(etiquetaClasse?.textContent).toContain("A");

    const analise = within(primeiro).getByRole("link", {
      name: "Ver análise",
    });
    expect(analise.getAttribute("href")).toBe("/analises/windfree/");
    const ficha = within(primeiro).getByRole("link", {
      name: "Ver ficha técnica",
    });
    expect(ficha.getAttribute("href")).toBe("/aparelhos/ap-aaaaaaaaaaaa/");

    // Custo, "Trocar" e "Remover" continuam no slot, agora dentro do cartão.
    for (const rotulo of ["Consumo mensal", "Custo mensal", "Custo anual"]) {
      expect(within(primeiro).getByText(rotulo)).toBeDefined();
    }
    expect(
      within(primeiro).getByRole("button", {
        name: "Trocar SAMSUNG WindFree AI Pro",
      }),
    ).toBeDefined();
    expect(
      within(primeiro).getByRole("button", {
        name: "Remover SAMSUNG WindFree AI Pro",
      }),
    ).toBeDefined();

    // O formato `slot` não baixa imagem: nenhuma foto no cartão preenchido.
    expect(primeiro.querySelector("img")).toBeNull();
    expect(
      screen
        .getByRole("list", { name: "Modelos em comparação" })
        .querySelectorAll("img"),
    ).toHaveLength(0);
  });

  it("degrada o Aparelho sem Análise e sem Oferta, sem reservar vão", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const semExtras = cartoes()[1] as HTMLElement;
    expect(semExtras.textContent).toContain("LG");
    expect(semExtras.textContent).toContain("Dual Inverter");
    expect(
      within(semExtras).queryByRole("link", { name: "Ver análise" }),
    ).toBeNull();
    expect(
      within(semExtras).getByRole("link", { name: "Ver ficha técnica" }),
    ).toBeDefined();
    expect(semExtras.querySelector(".cartao-aparelho-ofertas")).toBeNull();
    expect(within(semExtras).getByText("Consumo mensal")).toBeDefined();
    expect(
      within(semExtras).getByRole("button", {
        name: "Remover LG Dual Inverter",
      }),
    ).toBeDefined();
  });

  it("liga as sugestões ao campo, marca a ativa e fecha com Esc", async () => {
    await montar();

    const campo = campos()[0] as HTMLInputElement;
    fireEvent.change(campo, { target: { value: "gree" } });
    const opcao = await screen.findByRole("option", { name: /G-Top Inverter/ });
    const lista = screen.getByRole("listbox");
    expect(campo.getAttribute("aria-controls")).toBe(lista.id);

    fireEvent.keyDown(campo, { key: "ArrowDown" });
    expect(campo.getAttribute("aria-activedescendant")).toBe(opcao.id);
    expect(opcao.getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(campo, { key: "Escape" });
    expect(campo.getAttribute("aria-expanded")).toBe("false");
    expect(campo.getAttribute("aria-activedescendant")).toBeNull();
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});

describe("dados do cartão e painel de instrumento (ticket 80, revisado)", () => {
  it("não há mais tabela/matriz: cada cartão traz Função, Tensão e Consumo anual abaixo da placa, antes das ações", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    expect(screen.queryByRole("table")).toBeNull();
    const cartao = cartoes()[0] as HTMLElement;
    const dados = cartao.querySelector(".comparar-cartao-dados") as HTMLElement;
    expect(dados).not.toBeNull();
    expect(
      Array.from(dados.querySelectorAll("dt")).map(
        (rotulo) => rotulo.textContent,
      ),
    ).toEqual(["Função", "Tensão", "Consumo anual"]);
    expect(dados.textContent).toContain("Frio");
    expect(dados.textContent).toContain("220 V");
    expect(dados.textContent).toContain("320 kWh");
    const placa = cartao.querySelector(".cartao-aparelho-placa") as HTMLElement;
    const acoes = cartao.querySelector(".cartao-aparelho-acoes") as HTMLElement;
    expect(
      placa.compareDocumentPosition(dados) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      dados.compareDocumentPosition(acoes) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const seletor of [
      "[data-melhor]",
      "[data-vencedor]",
      '[class*="melhor"]',
      '[class*="vencedor"]',
    ]) {
      expect(cartao.querySelectorAll(seletor)).toHaveLength(0);
    }
  });

  it("mostra faixa nas Variantes e travessão no dado ausente", async () => {
    await montar(
      "/comparar/?ids=ap-cccccccccccc,ap-ffffffffffff,ap-aaaaaaaaaaaa",
    );

    const midea = cartoes()[0] as HTMLElement;
    // A placa do cartão mantém a capacidade da primeira Variante (contrato do
    // Cartão de Aparelho); o bloco de dados usa faixa em Tensão e Consumo.
    expect(midea.textContent).toContain("9.000 BTU/h");
    expect(midea.textContent).toContain("127 – 220 V");
    expect(midea.textContent).toContain("300 kWh");

    const philco = cartoes()[1] as HTMLElement;
    const dados = philco.querySelector(".comparar-cartao-dados") as HTMLElement;
    const valores = Array.from(dados.querySelectorAll("dd"));
    const consumo = valores[2];
    expect(consumo?.textContent).toBe("—");
    expect(philco.textContent?.match(/—/g)?.length).toBeGreaterThanOrEqual(4);
  });

  it("o bloco de dados usa o mesmo par rótulo/valor do custo e números tabulares", async () => {
    const css = cssFonte();
    const bloco = regraCss(css, ".comparar-cartao-dados");
    expect(bloco).toContain("display: grid");
    expect(regraCss(css, ".comparar-cartao-dados > div")).toContain(
      "justify-content: space-between",
    );
    const dd = regraCss(css, ".comparar-cartao-dados dd");
    expect(dd).toContain("font-family: var(--fonte-mono)");
    expect(dd).toContain("font-variant-numeric: tabular-nums");
    // A placa 2×2 continua igual em todos os formatos: o slot não ganha 3×3.
    const placa = regraCss(css, ".cartao-aparelho-placa");
    expect(placa).toContain("grid-template-columns: repeat(2, minmax(0, 1fr))");
  });

  it("mantém o painel de custo no sistema", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const css = cssFonte();
    const painel = regraCss(css, ".comparar-painel-custo");
    expect(painel).toContain("border: 1px solid var(--linha)");
    expect(painel).toContain("background: var(--giz)");
    expect(painel).toContain("border-radius: var(--raio-sm)");
    expect(regraCss(css, ".comparar-painel-metodo")).toContain(
      "font-family: var(--fonte-mono)",
    );
  });

  it("a referência do painel ocupa largura cheia com a hairline do método", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const css = cssFonte();
    const referencia = regraCss(
      css,
      ".comparar-painel-custo .calculadora-referencia",
    );
    expect(referencia).toContain("border-top: 1px solid var(--linha)");
    expect(referencia).toContain("padding-top: var(--esp-3)");
    expect(referencia).toContain("font-family: var(--fonte-mono)");
    const metodo = regraCss(css, ".comparar-painel-metodo");
    expect(referencia).toContain("line-height: var(--entrelinha-pequena)");
    expect(metodo).toContain("line-height: var(--entrelinha-pequena)");
    expect(
      regraCss(css, ".comparar-painel-custo .calculadora-campos"),
    ).not.toContain("width:");
  });

  it("os inputs de horas e dias do painel usam 46 px de padding-inline-end", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const css = cssFonte();
    const campos = regraCss(
      css,
      ".comparar-painel-custo .campo-entrada:has(+ .campo-sufixo)",
    );
    expect(campos).toContain("padding-inline-end: 46px");
  });

  it("'Limpar comparação' usa o botão secundário do sistema, com ícone", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const botao = screen.getByRole("button", { name: "Limpar comparação" });
    expect(botao.className).toContain("botao-secundario");
    expect(botao.querySelector("svg")).not.toBeNull();
  });
});

describe("estados de 2 e 3 modelos", () => {
  it("com 2 ids abre os cartões lado a lado, na ordem da URL", async () => {
    await montar("/comparar/?ids=ap-bbbbbbbbbbbb,ap-aaaaaaaaaaaa");

    expect(campos()).toHaveLength(1);
    expect(colunas()).toHaveLength(2);
    expect(colunas()[0]).toContain("LG");
    expect(colunas()[0]).toContain("Dual Inverter");
    expect(colunas()[1]).toContain("SAMSUNG");
    expect(colunas()[1]).toContain("WindFree AI Pro");
    expect(
      within(cartoes()[1] as HTMLElement).getByRole("link", {
        name: "Ver análise",
      }),
    ).toBeDefined();
    expect(screen.queryByText(/Adicione um segundo modelo/)).toBeNull();
  });

  it("compara os atributos nos cartões, com faixas quando há Variantes", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-cccccccccccc");

    const texto = cartoes()
      .map((cartao) => cartao.textContent ?? "")
      .join("\n");
    expect(texto).toContain("Split");
    expect(texto).toContain("Quente/Frio");
    expect(texto).toContain("9.000 BTU/h");
    expect(texto).toContain("127 – 220 V");
    expect(texto).toContain("300 kWh");
    expect(texto).toContain("6,2");
    expect(texto).toContain("5,5");
    expect(texto).toContain("IDRS:");
  });

  it("com 3 modelos todos os campos viram cartões", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb,ap-dddddddddddd",
    );

    expect(campos()).toHaveLength(0);
    expect(colunas()).toHaveLength(3);
    expect(colunas()[0]).toContain("SAMSUNG");
    expect(colunas()[1]).toContain("LG");
    expect(colunas()[2]).toContain("GREE");
  });

  it("cada cartão traz o link da ficha e, quando há, o da Análise", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const fichas = screen.getAllByRole("link", { name: "Ver ficha técnica" });
    expect(fichas.map((link) => link.getAttribute("href"))).toEqual([
      "/aparelhos/ap-aaaaaaaaaaaa/",
      "/aparelhos/ap-bbbbbbbbbbbb/",
    ]);
    for (const ficha of fichas) {
      expect(ficha.getAttribute("data-astro-prefetch")).toBe("");
    }
    const analise = within(cartoes()[0] as HTMLElement).getByRole("link", {
      name: "Ver análise",
    });
    expect(analise.getAttribute("href")).toBe("/analises/windfree/");
    expect(analise.getAttribute("data-astro-prefetch")).toBe("");
    expect(
      within(cartoes()[1] as HTMLElement).queryByRole("link", {
        name: "Ver análise",
      }),
    ).toBeNull();
  });
});

describe("contrato `ids` na URL", () => {
  it("descarta repetidos, desconhecidos e o excedente, e avisa quantos foram", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-aaaaaaaaaaaa,ap-zzzzzzzzzzzz,ap-bbbbbbbbbbbb,ap-cccccccccccc,ap-dddddddddddd",
    );

    expect(
      screen.getByText(
        "3 ids repetidos ou desconhecidos foram descartados do link.",
      ),
    ).toBeDefined();
    expect(colunas()).toHaveLength(3);
    expect(colunas()[0]).toContain("SAMSUNG");
    expect(colunas()[1]).toContain("LG");
    expect(colunas()[2]).toContain("MIDEA");
  });

  it("avisa no singular quando só um id é descartado", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-aaaaaaaaaaaa");

    expect(
      screen.getByText(
        "Um id repetido ou desconhecido foi descartado do link.",
      ),
    ).toBeDefined();
    expect(colunas()).toHaveLength(1);
  });

  it("remover o cartão do meio aproxima os seguintes", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb,ap-cccccccccccc",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Remover LG Dual Inverter" }),
    );

    await waitFor(() => expect(colunas()).toHaveLength(2));
    expect(colunas()[0]).toContain("SAMSUNG");
    expect(colunas()[1]).toContain("MIDEA");
    expect(idsDaUrl()).toBe("ap-aaaaaaaaaaaa,ap-cccccccccccc");
  });

  it("Trocar devolve o campo no mesmo slot e substitui o modelo", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Trocar SAMSUNG WindFree AI Pro",
      }),
    );

    expect(campos()).toHaveLength(2);
    await waitFor(() =>
      expect(document.activeElement).toBe(campos()[0] ?? null),
    );

    await escolherNoCampo(0, "gree", "G-Top Inverter");

    expect(
      screen.getByRole("button", { name: "Trocar GREE G-Top Inverter" }),
    ).toBeDefined();
    expect(colunas()[0]).toContain("GREE");
    expect(colunas()[1]).toContain("LG");
    expect(idsDaUrl()).toBe("ap-dddddddddddd,ap-bbbbbbbbbbbb");
  });

  it("'Limpar comparação' zera os três campos e remove ids da URL", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    fireEvent.click(screen.getByRole("button", { name: "Limpar comparação" }));

    await waitFor(() => expect(campos()).toHaveLength(3));
    expect(window.location.search).toBe("");
    expect(idsDaUrl()).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
    expect(
      screen.getByRole("heading", { name: /nada para comparar/i }),
    ).toBeDefined();
  });
});

/** O custo de energia na comparação (ticket 56), no mesmo cenário da ficha. */
describe("custo estimado na comparação", () => {
  it("com um modelo só não há painel: permanece só o convite", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa");

    expect(screen.queryByLabelText("Estado (UF)")).toBeNull();
    expect(painelCusto()).toBeNull();
    expect(screen.getByText(/Adicione um segundo modelo/)).toBeDefined();
  });

  it("com 2 modelos o painel de quatro campos fica acima dos cartões", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    for (const rotulo of [
      "Estado (UF)",
      "Tarifa (R$/kWh)",
      "Horas por dia",
      "Dias por mês",
    ]) {
      expect(screen.getByLabelText(rotulo)).toBeDefined();
    }
    const painel = painelCusto() as HTMLElement;
    const primeiroCartao = cartoes()[0] as HTMLElement;
    expect(painel).not.toBeNull();
    expect(
      painel.compareDocumentPosition(primeiroCartao) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("com 3 modelos o painel continua acima dos cartões", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb,ap-cccccccccccc",
    );

    expect(painelCusto()).not.toBeNull();
    expect(cartoes()).toHaveLength(3);
    const painel = painelCusto() as HTMLElement;
    const primeiroCartao = cartoes()[0] as HTMLElement;
    expect(
      painel.compareDocumentPosition(primeiroCartao) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("explica o método e deixa claro que o custo é estimativa, não Valor oficial", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const metodo = screen.getByText(/2\.080 h\/ano/);
    expect(metodo.textContent).toContain("12 meses iguais");
    expect(metodo.textContent).toContain("estimativa");
    expect(metodo.textContent).toContain("não um Valor oficial");
    expect(screen.getByText(/custos acima são estimativas/)).toBeDefined();
  });

  it("cada cartão mostra consumo mensal, custo mensal e custo anual", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const modelos = cartoes();
    expect(modelos).toHaveLength(2);
    // 320 kWh/ano no cenário padrão: 36,92 kWh/mês, R$ 31,38/mês, R$ 376,62/ano.
    expect(modelos[0]?.textContent).toContain("Consumo mensal");
    expect(modelos[0]?.textContent).toContain("36,92 kWh");
    expect(modelos[0]?.textContent).toContain("R$ 31,38");
    expect(modelos[0]?.textContent).toContain("R$ 376,62");
    // 350 kWh/ano: R$ 34,33/mês e R$ 411,92/ano.
    expect(modelos[1]?.textContent).toContain("40,38 kWh");
    expect(modelos[1]?.textContent).toContain("R$ 34,33");
    expect(modelos[1]?.textContent).toContain("R$ 411,92");
  });

  it("mostra as três linhas com travessão quando o modelo não declara consumo", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-ffffffffffff");

    const semConsumo = cartoes()[1] as HTMLElement;
    expect(semConsumo.textContent).toContain("Consumo mensal");
    expect(semConsumo.textContent).toContain("Custo mensal");
    expect(semConsumo.textContent).toContain("Custo anual");
    expect(semConsumo.textContent).toContain("Sem consumo declarado");
    const custo = semConsumo.querySelector(
      ".comparar-cartao-custo",
    ) as HTMLElement;
    expect(custo.querySelectorAll("dd")).toHaveLength(3);
    for (const valor of custo.querySelectorAll("dd")) {
      expect(valor.textContent).toBe("—");
    }
    // O Consumo anual ausente no bloco técnico também é travessão.
    const dados = semConsumo.querySelector(
      ".comparar-cartao-dados",
    ) as HTMLElement;
    expect(dados.querySelectorAll("dd")[2]?.textContent).toBe("—");
  });

  it("o custo aparece só nos cartões: não há tabela de custo", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    expect(screen.queryByRole("table")).toBeNull();
    const texto = colunas().join("\n");
    expect(texto).toContain("Consumo mensal");
    expect(texto).toContain("Custo mensal");
    expect(texto).toContain("Custo anual");
    expect(texto).toContain("R$ 376,62");
    expect(texto).toContain("R$ 411,92");
  });

  it("mostra a frase factual com a diferença entre o maior e o menor custo anual", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const frase = screen.getByText(/diferença de R\$/);
    expect(frase.textContent).toContain("R$ 376,62");
    expect(frase.textContent).toContain("R$ 411,92");
    expect(frase.textContent).toContain("R$ 35,31");
    expect(frase.textContent).toContain("/ano");

    // É prosa corrida: interface, nunca mono, com algarismos tabulares.
    const css = regraCss(cssFonte(), ".comparar-diferenca");
    expect(css).toContain("font-family: var(--fonte-interface)");
    expect(css).not.toContain("var(--fonte-mono)");
    expect(css).toContain("font-variant-numeric: tabular-nums");
  });

  it("avisa quando as capacidades diferem, apontando o IDRS", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-eeeeeeeeeeee");

    const aviso = screen.getByText(/capacidades diferentes/i);
    expect(aviso.textContent).toContain("IDRS");
    expect(aviso.textContent).toContain("eficiência");
  });

  it("não avisa quando as capacidades são iguais", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    expect(screen.queryByText(/capacidades diferentes/i)).toBeNull();
  });

  it("não marca nenhum valor como melhor, ★ ou vencedor", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb,ap-cccccccccccc",
    );

    const texto =
      cartoes()
        .map((cartao) => cartao.textContent)
        .join("") +
      (screen.getByText(/dados técnicos são os Dados declarados/).textContent ??
        "");
    expect(texto).not.toMatch(/melhor/i);
    expect(texto).not.toMatch(/vencedor/i);
    expect(texto).not.toMatch(/menor custo/i);
    expect(texto).not.toContain("★");
    for (const seletor of [
      "[data-melhor]",
      "[data-vencedor]",
      '[class*="melhor"]',
      '[class*="vencedor"]',
    ]) {
      expect(document.body.querySelectorAll(seletor)).toHaveLength(0);
    }
  });

  it("abre um link vindo da ficha com o mesmo recorte de tarifa e uso", async () => {
    // O cenário é o que a ficha escreve na própria URL; a comparação só junta
    // `ids` às mesmas chaves, sem recalcular nem trocar os padrões.
    const daFicha = new URLSearchParams("uf=RJ&tarifa=1.2&horas=6&dias=22");
    const busca = mesclarChaves(
      daFicha,
      ["ids"],
      new URLSearchParams("ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb"),
    );
    await montar(`/comparar/?${busca.toString()}`);

    expect(
      (screen.getByLabelText("Estado (UF)") as HTMLSelectElement).value,
    ).toBe("RJ");
    expect(
      (screen.getByLabelText("Tarifa (R$/kWh)") as HTMLInputElement).value,
    ).toBe("1,2");
    expect(
      (screen.getByLabelText("Horas por dia") as HTMLInputElement).value,
    ).toBe("6");
    expect(
      (screen.getByLabelText("Dias por mês") as HTMLInputElement).value,
    ).toBe("22");
  });

  it("muda os números de todos os modelos de uma vez e mantém ids na URL", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    fireEvent.change(screen.getByLabelText("Horas por dia"), {
      target: { value: "4" },
    });

    // 320 kWh/ano a 4 h/dia: 18,46 kWh/mês, R$ 15,69/mês.
    const modelos = cartoes();
    expect(modelos[0]?.textContent).toContain("18,46 kWh");
    expect(modelos[0]?.textContent).toContain("R$ 15,69");
    expect(modelos[1]?.textContent).toContain("R$ 17,16");
    expect(busca().get("ids")).toBe("ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");
    expect(busca().get("horas")).toBe("4");
  });

  it("trocar a seleção não apaga o recorte da calculadora da URL", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb&uf=RJ");

    fireEvent.click(
      screen.getByRole("button", { name: "Remover LG Dual Inverter" }),
    );

    await waitFor(() => expect(idsDaUrl()).toBe("ap-aaaaaaaaaaaa"));
    expect(busca().get("uf")).toBe("RJ");
  });
});

/**
 * O CTA de Oferta no cartão de cada modelo (ticket 59): mesma linguagem e mesmo
 * marcador da ficha, agora na faixa do Cartão de Aparelho compartilhado. A
 * matriz continua neutra.
 */
describe("CTA de Oferta no cartão", () => {
  it("mostra 'Ver oferta' com loja e marcador no modelo que tem Oferta", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const comOferta = cartoes()[0] as HTMLElement;
    const badge = within(comOferta).getByRole("link", {
      name: "Ver oferta no Loja do teste — link de afiliado",
    });
    const cta = within(comOferta).getByRole("link", {
      name: "Ver oferta — Loja do teste — link de afiliado",
    });
    for (const link of [badge, cta]) {
      expect(link.getAttribute("href")).toBe(
        "https://loja.example.com/windfree",
      );
      expect(link.getAttribute("rel")).toBe("sponsored nofollow noopener");
      expect(link.getAttribute("target")).toBe("_blank");
    }
    expect(badge.className).toBe("cartao-aparelho-oferta-loja");
    expect(cta.className).toBe("cartao-aparelho-oferta-cta");
    // Loja desconhecida: o nome continua legível como texto, sem SVG.
    expect(badge.querySelector(".loja-logo-fallback")?.textContent).toBe(
      "Loja do teste",
    );
    expect(badge.querySelector("img.loja-logo")).toBeNull();
  });

  it("substitui o nome da loja pelos logotipos oficiais em cartão de marca", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb", [
      {
        aparelhoId: "ap-aaaaaaaaaaaa",
        loja: "Mercado Livre",
        url: "https://www.mercadolivre.com.br/windfree",
      },
      {
        aparelhoId: "ap-bbbbbbbbbbbb",
        loja: "amazon",
        url: "https://www.amazon.com.br/dual-inverter",
      },
    ]);

    const primeiro = cartoes()[0] as HTMLElement;
    const segundo = cartoes()[1] as HTMLElement;
    const badgeUm = within(primeiro).getByRole("link", {
      name: "Ver oferta no Mercado Livre — link de afiliado",
    });
    const badgeDois = within(segundo).getByRole("link", {
      name: "Ver oferta na Amazon — link de afiliado",
    });
    const ctaUm = within(primeiro).getByRole("link", {
      name: "Ver oferta — Mercado Livre — link de afiliado",
    });
    const ctaDois = within(segundo).getByRole("link", {
      name: "Ver oferta — Amazon — link de afiliado",
    });

    // As duas lojas usam o SVG oficial em cartão de marca: amarelo do Mercado
    // Livre e fundo escuro com wordmark branco da Amazon. O aviso de afiliado
    // vive no `title` do logo, não em texto.
    const logoMercadoLivre = badgeUm.querySelector("img.loja-logo");
    expect(badgeUm.querySelector(".loja-marca--mercado-livre")).not.toBeNull();
    expect(logoMercadoLivre?.getAttribute("alt")).toBe("Mercado Livre");
    expect(logoMercadoLivre?.getAttribute("src")).toMatch(
      /mercado-livre.*\.svg/,
    );
    expect(logoMercadoLivre?.getAttribute("title")).toBe("link de afiliado");
    const logoAmazon = badgeDois.querySelector("img.loja-logo");
    expect(badgeDois.querySelector(".loja-marca--amazon")).not.toBeNull();
    expect(logoAmazon?.getAttribute("alt")).toBe("Amazon");
    // O SVG da Amazon é inlinado como data URI; se o Vite parar de inlinar,
    // o caminho termina em `amazon....svg`. As duas formas são oficiais.
    const srcAmazon = logoAmazon?.getAttribute("src") ?? "";
    expect(
      /amazon.*\.svg/.test(srcAmazon) ||
        decodeURIComponent(srcAmazon).includes("<title>Amazon</title>"),
    ).toBe(true);
    expect(logoAmazon?.getAttribute("title")).toBe("link de afiliado");
    expect(primeiro.textContent).not.toContain("Mercado Livre");
    expect(segundo.textContent).not.toContain("amazon");
    // O aviso não é texto do CTA: só o `title` do logo o carrega.
    expect(ctaUm.textContent).not.toContain("link de afiliado");
    expect(ctaDois.textContent).not.toContain("link de afiliado");
  });

  it("fica na faixa do cartão, antes de custo, Trocar e Remover", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const cartao = cartoes()[0] as HTMLElement;
    const faixa = cartao.querySelector(
      ".cartao-aparelho-ofertas",
    ) as HTMLElement;
    const cta = within(faixa).getByRole("link", {
      name: "Ver oferta — Loja do teste — link de afiliado",
    });
    const trocar = within(cartao).getByRole("button", {
      name: "Trocar SAMSUNG WindFree AI Pro",
    });
    const remover = within(cartao).getByRole("button", {
      name: "Remover SAMSUNG WindFree AI Pro",
    });
    const custo = within(cartao).getByText("Consumo mensal");
    expect(cta).toBeDefined();
    // A ordem do DOM é a ordem de leitura: a Oferta vem antes do custo e das
    // ações (ticket 69), nunca depois das ações destrutivas.
    expect(
      cta.compareDocumentPosition(custo) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      cta.compareDocumentPosition(trocar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      trocar.compareDocumentPosition(remover) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("não renderiza CTA, espaço reservado nem botão desabilitado sem Oferta", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb");

    const semOferta = cartoes()[1] as HTMLElement;
    expect(
      within(semOferta).queryByRole("link", { name: /Ver oferta/ }),
    ).toBeNull();
    expect(semOferta.querySelector(".cartao-aparelho-ofertas")).toBeNull();
    expect(
      within(semOferta).queryByRole("button", { name: /oferta/i }),
    ).toBeNull();
    expect(
      within(semOferta)
        .getAllByRole("button")
        .map((botao) => botao.textContent),
    ).toEqual(["Trocar", "Remover"]);
    // Só o modelo com Oferta ganha a faixa (dois links para o mesmo destino);
    // nada é reservado no outro cartão.
    expect(screen.getAllByRole("link", { name: /Ver oferta/ })).toHaveLength(2);
  });

  it("sem nenhuma Oferta publicada não há CTA em cartão nenhum", async () => {
    await montar("/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb", []);

    expect(screen.queryByRole("link", { name: /Ver oferta/ })).toBeNull();
    expect(screen.queryByText(/link de afiliado/)).toBeNull();
  });

  it("o bloco de dados técnicos não ganha link comercial", async () => {
    await montar(
      "/comparar/?ids=ap-aaaaaaaaaaaa,ap-bbbbbbbbbbbb,ap-cccccccccccc",
    );

    for (const cartao of cartoes()) {
      const dados = cartao.querySelector(
        ".comparar-cartao-dados",
      ) as HTMLElement;
      expect(dados).not.toBeNull();
      expect(within(dados).queryByRole("link")).toBeNull();
      expect(dados.textContent).not.toMatch(/oferta|afiliado/i);
      expect(dados.querySelector('[rel~="sponsored"]')).toBeNull();
    }
  });
});
