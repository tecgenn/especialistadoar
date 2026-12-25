// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Assistente from "../src/components/Assistente.tsx";
import type { CartaoComImagem } from "../src/lib/cartao-aparelho.ts";
import { caminhosDoIcone } from "../src/lib/icones.ts";

/**
 * A ilha do Assistente (ticket 41; página única do ticket 140) guarda o estado
 * na URL e renderiza o resultado ao vivo. Os testes exercitam o comportamento
 * externo — os grupos e títulos visíveis, o estado de espera, o resultado que
 * aparece ao responder, o que fica na URL e os cartões — em jsdom.
 */
function iniciar(url = "/assistente/") {
  window.history.replaceState(null, "", url);
  render(<Assistente />);
}

function botao(nome: RegExp | string): HTMLElement {
  return screen.getByRole("button", { name: nome });
}

function leitura(): HTMLElement {
  return screen.getByRole("status");
}

function caminhosDoBotao(elemento: HTMLElement): string[] {
  return Array.from(elemento.querySelectorAll("svg path")).map(
    (caminho) => caminho.getAttribute("d") ?? "",
  );
}

interface Respostas {
  ambiente?: RegExp | string;
  sol?: RegExp | string;
  area?: string;
  pessoas?: string;
}

/** Responde o necessário (sala + sol à tarde + 24 m² + 1 pessoa) e espera o resultado. */
async function responderTudo({
  ambiente = /^Sala$/,
  sol = /^Sol à tarde$/,
  area = "24",
  pessoas = "1 pessoa",
}: Respostas = {}) {
  fireEvent.click(botao(ambiente));
  fireEvent.click(botao(sol));
  fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
    target: { value: area },
  });
  fireEvent.click(screen.getByRole("button", { name: pessoas }));
  await waitFor(() => expect(leitura().textContent).toContain("BTU/h"));
}

beforeEach(() => {
  window.history.replaceState(null, "", "/assistente/");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("página única do Assistente (ticket 140)", () => {
  it("mostra os três grupos numerados com os títulos, sem progresso nem botões de etapa", () => {
    iniciar();

    for (const titulo of [
      "Onde este aparelho vai ficar e como bate o sol?",
      "Qual é o tamanho e quantas pessoas usam?",
      "O que mais gera calor no ambiente?",
      "Sua capacidade recomendada",
    ]) {
      expect(
        screen.getByRole("heading", { level: 2, name: titulo }),
      ).toBeDefined();
    }

    const grupos = Array.from(
      document.querySelectorAll<HTMLElement>(".assistente-grupo-numero"),
    );
    expect(grupos.map((grupo) => grupo.textContent)).toEqual([
      "01Ambiente e sol",
      "02Tamanho e pessoas",
      "03Equipamentos",
    ]);

    expect(screen.queryByRole("progressbar")).toBeNull();
    for (const nome of ["Continuar", "Voltar", "Ver resultado"]) {
      expect(screen.queryByRole("button", { name: nome })).toBeNull();
    }
    expect(screen.queryByText(/Etapa \d de 3/)).toBeNull();
    expect(screen.queryByText("Resultado")).toBeNull();
  });

  it("mostra quanto falta em cada etapa e vira Completo ao responder (ticket 146)", () => {
    iniciar();
    const status = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(".assistente-grupo-status"),
      ).map((elemento) => elemento.textContent?.trim());

    expect(status()).toEqual([
      "Faltam 2 respostas",
      "Faltam 2 respostas",
      "Opcional",
    ]);
    expect(
      document.querySelectorAll(".assistente-grupo-status svg"),
    ).toHaveLength(0);

    fireEvent.click(botao(/^Sala$/));
    expect(status()).toEqual([
      "Falta 1 resposta",
      "Faltam 2 respostas",
      "Opcional",
    ]);

    fireEvent.click(botao(/^Sol à tarde$/));
    expect(status()).toEqual(["Completo", "Faltam 2 respostas", "Opcional"]);
    expect(
      document.querySelectorAll(".assistente-grupo-status svg"),
    ).toHaveLength(1);

    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    expect(status()).toEqual(["Completo", "Falta 1 resposta", "Opcional"]);

    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    expect(status()).toEqual(["Completo", "Completo", "Opcional"]);
    expect(
      document.querySelectorAll(".assistente-grupo-status svg"),
    ).toHaveLength(2);
  });

  it("mostra o estado de espera no painel até as respostas obrigatórias estarem completas", async () => {
    iniciar();

    expect(leitura().getAttribute("aria-live")).toBe("polite");
    expect(leitura().textContent).toContain("Capacidade comercial estimada");
    expect(leitura().textContent).toContain(
      "Complete as respostas para ver a recomendação.",
    );

    fireEvent.click(botao(/^Sala$/));
    fireEvent.click(botao(/^Sol à tarde$/));
    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    expect(leitura().textContent).toContain(
      "Complete as respostas para ver a recomendação.",
    );
    expect(screen.queryByText("Fatores usados")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    await waitFor(() =>
      expect(leitura().textContent).toContain("18.000 BTU/h"),
    );
    expect(leitura().textContent).not.toContain(
      "Complete as respostas para ver a recomendação.",
    );
  });

  it("atualiza o resultado ao vivo com a mesma leitura, orientações e aviso", async () => {
    iniciar();
    await responderTudo();

    expect(leitura().textContent).toContain("18.000 BTU/h");
    expect(leitura().textContent).toContain("Confiança alta");
    for (const rotulo of [
      "Ambiente",
      "Área",
      "Incidência de sol",
      "Pessoas",
      "Eletrônicos",
      "Lâmpadas",
      "Janelas",
      "Fatores usados",
      "Soma dos fatores",
    ]) {
      expect(leitura().textContent).toContain(rotulo);
    }

    const extras = document.querySelector(".assistente-resultado-extra");
    expect(extras).not.toBeNull();
    expect(extras?.textContent).toContain("Como escolher e instalar");
    expect(extras?.textContent).toContain("Inverter");
    expect(extras?.textContent).toContain("Limpe os filtros");
    expect(extras?.textContent).toContain("estimativa");
    expect(extras?.textContent).not.toContain("Valor oficial");
  });

  it("os contadores começam em zero e não bloqueiam o resultado", async () => {
    iniciar();
    await responderTudo();

    expect(leitura().textContent).toContain("18.000 BTU/h");
    for (const rotulo of ["Eletrônicos", "Lâmpadas", "Janelas"]) {
      const contador = Array.from(
        document.querySelectorAll<HTMLElement>(".assistente-contador"),
      ).find((elemento) => elemento.textContent?.includes(rotulo));
      expect(
        contador?.querySelector(".assistente-contador-valor")?.textContent,
      ).toBe("0");
    }
  });

  it("soma eletrônicos, lâmpadas e janelas no resultado ao vivo", async () => {
    iniciar();
    await responderTudo();

    fireEvent.click(botao("Mais eletrônicos"));
    fireEvent.click(botao("Mais eletrônicos"));
    fireEvent.click(botao("Mais lâmpadas"));
    fireEvent.click(botao("Mais janelas"));
    fireEvent.click(botao("Mais janelas"));
    fireEvent.click(botao("Mais janelas"));

    // 24 m² × 750 = 18.000; + 1.200 (2 eletrônicos) + 100 (1 lâmpada)
    // + 200 (1 janela acima de 2) = 19.500 → 22.000.
    expect(leitura().textContent).toContain("22.000 BTU/h");
    expect(leitura().textContent).toContain("19.500 BTU/h");
  });

  it("aceita largura × comprimento e grava na URL", async () => {
    iniciar();
    fireEvent.click(botao(/^Sala$/));
    fireEvent.click(botao(/^Sol à tarde$/));
    fireEvent.click(botao("Tenho largura × comprimento"));
    fireEvent.change(screen.getByLabelText("Largura (m)"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Comprimento (m)"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));

    await waitFor(() =>
      expect(leitura().textContent).toContain("15.000 BTU/h"),
    );
    const busca = new URLSearchParams(window.location.search);
    expect(busca.get("forma")).toBe("dimensoes");
    expect(busca.get("largura")).toBe("5");
    expect(busca.get("comprimento")).toBe("4");
  });

  it("oferece referências visuais para quem não sabe as medidas", async () => {
    iniciar();
    fireEvent.click(botao(/^Sala$/));
    fireEvent.click(botao(/^Sol à tarde$/));
    fireEvent.click(botao("Não sei as medidas"));

    expect(screen.getByText("Pequeno (~9 m²)")).toBeDefined();
    expect(screen.getByText("Médio (~20 m²)")).toBeDefined();
    expect(screen.getByText("Grande (~35 m²)")).toBeDefined();

    fireEvent.click(botao(/^Médio/));
    expect(botao(/^Médio/).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "2 pessoas" }));
    await waitFor(() =>
      expect(leitura().textContent).toContain("15.000 BTU/h"),
    );

    const busca = new URLSearchParams(window.location.search);
    expect(busca.get("forma")).toBe("referencia");
    expect(busca.get("referencia")).toBe("medio");
  });

  it("assume sol à tarde quando a pessoa responde 'não sei'", async () => {
    iniciar();
    fireEvent.click(botao(/^Não sei$/));

    expect(new URLSearchParams(window.location.search).get("sol")).toBe(
      "nao-sei",
    );

    await responderTudo({
      ambiente: /^Sala$/,
      sol: /^Não sei$/,
      pessoas: "1 pessoa",
    });
    const extras = document.querySelector(".assistente-resultado-extra");
    expect(extras?.textContent).toContain("assumimos sol à tarde");
  });

  it("recomeça, limpa a URL e volta ao estado de espera", async () => {
    iniciar();
    await responderTudo();

    fireEvent.click(botao("Recomeçar"));

    expect(leitura().textContent).toContain(
      "Complete as respostas para ver a recomendação.",
    );
    expect(window.location.search).toBe("");
    expect(botao(/^Sala$/).getAttribute("aria-pressed")).toBe("false");
    expect(
      (screen.getByLabelText("Área em metros quadrados") as HTMLInputElement)
        .value,
    ).toBe("");
  });

  it("posiciona o resultado ao lado das perguntas e os extras abaixo, antes da vitrine", async () => {
    iniciar();
    await responderTudo({
      ambiente: /^Sala$/,
      sol: /^Não sei$/,
      pessoas: "1 pessoa",
    });

    const layout = document.querySelector(".assistente-layout");
    const perguntas = document.querySelector(".assistente-perguntas");
    const lateral = document.querySelector(".assistente-resultado-lateral");
    expect(layout?.contains(perguntas)).toBe(true);
    expect(layout?.contains(lateral)).toBe(true);
    expect(lateral?.contains(leitura())).toBe(true);

    const extras = document.querySelector(".assistente-resultado-extra");
    const duas = document.querySelector(".assistente-extra-duas");
    expect(duas?.querySelector(".assistente-suposicoes")).not.toBeNull();
    expect(duas?.querySelector(".assistente-orientacoes")).not.toBeNull();
    expect(extras?.textContent).toContain("O que assumimos");

    const vitrine = document.querySelector(".assistente-resultado-vitrine");
    expect(vitrine).not.toBeNull();
    expect(layout?.contains(vitrine)).toBe(false);
    expect(
      extras &&
        vitrine &&
        extras.compareDocumentPosition(vitrine) &
          Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("cartões de Aparelhos em destaque no resultado (tickets 42 e 122)", () => {
  function cartao(
    capacidadeBtu: number,
    over: {
      aparelhoId?: string;
      marca?: string;
      modelo?: string;
      analiseTitulo?: string;
      semAnalise?: boolean;
      semOferta?: boolean;
    } = {},
  ): CartaoComImagem {
    const aparelhoId = over.aparelhoId ?? "ap-aaaaaaaaaaaa";
    const modelo = over.modelo ?? "AR60H12D1CWNAZ";
    return {
      cartao: {
        aparelhoId,
        marca: over.marca ?? "SAMSUNG",
        modelo,
        capacidadeBtu,
        classes: ["A"],
        idrs: [6.2],
        analise: over.semAnalise
          ? undefined
          : {
              url:
                over.analiseTitulo === undefined
                  ? `/analises/modelo-analisado-${aparelhoId}/`
                  : "/analises/modelo-analisado/",
              titulo: over.analiseTitulo ?? "Vale a pena o modelo analisado?",
            },
        ofertas: over.semOferta
          ? []
          : [
              {
                loja: "Mercado Livre",
                url: `https://www.mercadolivre.com.br/${aparelhoId}`,
                rotulo: "Ver oferta",
              },
            ],
        formato: "compacto",
      },
      imagem: {
        src: "/_astro/ar-condicionado-padrao.webp",
        srcSet:
          "/_astro/ar-condicionado-padrao-168.webp 168w, /_astro/ar-condicionado-padrao-252.webp 252w",
        sizes: "84px",
        largura: 168,
        altura: 125,
      },
    };
  }

  function mapa(
    entradas: Array<[number, CartaoComImagem[]]> = [],
  ): Map<number, CartaoComImagem[]> {
    return new Map(entradas);
  }

  function secaoDoResultado(nome: RegExp): HTMLElement {
    const titulo = screen.getByRole("heading", { name: nome });
    const secao = titulo.closest("section");
    expect(secao).not.toBeNull();
    return secao as HTMLElement;
  }

  // O caminho de `responderTudo`: sala + sol à tarde, 24 m², 1 pessoa e zero
  // equipamentos — 18.000 BTU/h, com alternativa de 2 × 9.000 BTU/h.
  it("mostra até quatro cartões com foto, placa, os dois links e a Oferta", async () => {
    const buscar = vi.fn();
    vi.stubGlobal("fetch", buscar);
    window.history.replaceState(null, "", "/assistente/");
    render(
      <Assistente
        cartoes={mapa([
          [
            18000,
            [
              cartao(18000, {
                aparelhoId: "ap-aaaaaaaaaaaa",
                modelo: "Modelo Um",
              }),
              cartao(18000, {
                aparelhoId: "ap-bbbbbbbbbbbb",
                marca: "LG",
                modelo: "Modelo Dois",
              }),
              cartao(18000, {
                aparelhoId: "ap-cccccccccccc",
                marca: "MIDEA",
                modelo: "Modelo Três",
              }),
              cartao(18000, {
                aparelhoId: "ap-dddddddddddd",
                marca: "FUJITSU",
                modelo: "Modelo Quatro",
              }),
            ],
          ],
        ])}
      />,
    );
    await responderTudo();

    expect(
      screen.getByRole("heading", {
        name: "Aparelhos em destaque de 18.000 BTU/h",
      }),
    ).toBeDefined();

    const secao = secaoDoResultado(/Aparelhos em destaque de 18\.000/);
    const cartoes = within(secao).getAllByRole("article");
    expect(cartoes).toHaveLength(4);

    const vitrine = document.querySelector(".assistente-resultado-vitrine");
    expect(vitrine).not.toBeNull();
    expect(vitrine?.contains(secao)).toBe(true);
    const layout = document.querySelector(".assistente-layout");
    expect(layout).not.toBeNull();
    expect(layout?.contains(vitrine)).toBe(false);
    expect(layout?.contains(leitura())).toBe(true);

    const primeiro = cartoes[0] as HTMLElement;
    expect(
      within(primeiro).getByRole("img", { name: "Samsung" }),
    ).toBeDefined();
    expect(primeiro.textContent).toContain("Modelo Um");
    expect(primeiro.textContent).toContain("18.000 BTU/h");
    expect(primeiro.textContent).toContain("6,2");
    expect(primeiro.textContent).toContain("A");

    const fotos = Array.from(
      secao.querySelectorAll<HTMLImageElement>(".cartao-aparelho-foto img"),
    );
    expect(fotos).toHaveLength(4);
    for (const imagem of fotos) {
      expect(imagem.getAttribute("src")).toBe(
        "/_astro/ar-condicionado-padrao.webp",
      );
      expect(imagem.getAttribute("alt")).toBe("");
      expect(imagem.getAttribute("aria-hidden")).toBe("true");
      expect(imagem.getAttribute("style")).toBeNull();
    }

    const foto = primeiro.querySelector<HTMLImageElement>(
      ".cartao-aparelho-foto img",
    );
    expect(foto?.getAttribute("src")).toBe(
      "/_astro/ar-condicionado-padrao.webp",
    );
    expect(foto?.getAttribute("srcset")).toContain("168w");
    expect(foto?.getAttribute("sizes")).toBe("84px");
    expect(foto?.getAttribute("alt")).toBe("");
    expect(foto?.getAttribute("aria-hidden")).toBe("true");
    expect(foto?.getAttribute("width")).toBe("168");
    expect(foto?.getAttribute("height")).toBe("125");
    expect(foto?.getAttribute("loading")).toBe("lazy");
    expect(foto?.getAttribute("decoding")).toBe("async");
    expect(foto?.getAttribute("style")).toBeNull();

    expect(
      within(primeiro)
        .getByRole("link", { name: "Ver análise" })
        .getAttribute("href"),
    ).toBe("/analises/modelo-analisado-ap-aaaaaaaaaaaa/");
    expect(
      within(primeiro)
        .getByRole("link", { name: "Ver ficha técnica" })
        .getAttribute("href"),
    ).toBe("/aparelhos/ap-aaaaaaaaaaaa/");
    const oferta = within(primeiro).getByRole("link", {
      name: "Ver oferta — Mercado Livre — link de afiliado",
    });
    expect(oferta.getAttribute("href")).toBe(
      "https://www.mercadolivre.com.br/ap-aaaaaaaaaaaa",
    );
    expect(oferta.getAttribute("rel")).toBe("sponsored nofollow noopener");
    expect(oferta.getAttribute("target")).toBe("_blank");

    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos de 18.000 BTU/h" })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=18000");
    expect(buscar).not.toHaveBeenCalled();
  });

  it("sem cartão na capacidade exata, mantém o botão da tabela e não deixa bloco vazio", async () => {
    window.history.replaceState(null, "", "/assistente/");
    render(<Assistente cartoes={mapa([[12000, [cartao(12000)]]])} />);
    await responderTudo();

    expect(
      screen.queryByRole("heading", {
        name: /Aparelhos em destaque de 18\.000/,
      }),
    ).toBeNull();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos de 18.000 BTU/h" })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=18000");
  });

  it("oferece a alternativa dividida com os cartões da capacidade alternativa", async () => {
    window.history.replaceState(null, "", "/assistente/");
    render(
      <Assistente
        cartoes={mapa([
          [18000, [cartao(18000, { aparelhoId: "ap-aaaaaaaaaaaa" })]],
          [
            9000,
            [
              cartao(9000, {
                aparelhoId: "ap-bbbbbbbbbbbb",
                marca: "LG",
              }),
              cartao(9000, {
                aparelhoId: "ap-cccccccccccc",
                marca: "MIDEA",
              }),
            ],
          ],
        ])}
      />,
    );
    await responderTudo();

    expect(
      screen.getByRole("heading", { name: "Duas unidades de 9.000 BTU/h" }),
    ).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos de 9.000 BTU/h" })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=9000");
    const principal = secaoDoResultado(/Aparelhos em destaque de 18\.000/);
    const alternativa = secaoDoResultado(/Duas unidades de 9\.000/);
    expect(within(principal).getAllByRole("article")).toHaveLength(1);
    expect(within(alternativa).getAllByRole("article")).toHaveLength(2);
    expect(
      within(principal).getByRole("link", { name: "Ver análise" }),
    ).toBeDefined();
  });

  it("sem nenhum cartão, mantém o caminho para a tabela e não cria cartões órfãos", async () => {
    window.history.replaceState(null, "", "/assistente/");
    render(<Assistente />);
    await responderTudo();

    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos de 18.000 BTU/h" })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=18000");
    expect(
      screen
        .getByRole("link", { name: "Ver todos os aparelhos de 9.000 BTU/h" })
        .getAttribute("href"),
    ).toBe("/aparelhos/?btu=9000");
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("href")?.startsWith("/analises/")).not.toBe(
        true,
      );
    }
  });
});

describe("cartões compactos, ícones e segmentado (tickets 135 e 140)", () => {
  it("renderiza os seis ambientes com ícone próprio, sem descrição e aria-pressed", () => {
    iniciar();
    const esperados = [
      ["Quarto", "quarto"],
      ["Sala", "sala"],
      ["Escritório", "escritorio"],
      ["Cozinha", "cozinha"],
      ["Comércio", "comercio"],
      ["Ambiente integrado", "integrado"],
    ] as const;

    for (const [nome, icone] of esperados) {
      const cartao = botao(new RegExp(`^${nome}$`));
      expect(cartao.className).toBe("assistente-cartao");
      expect(cartao.getAttribute("aria-pressed")).toBe("false");
      expect(caminhosDoBotao(cartao)).toEqual([...caminhosDoIcone(icone)]);
      expect(cartao.textContent).toBe(nome);
    }
    expect(screen.queryByText(/Onde você dorme/)).toBeNull();

    fireEvent.click(botao(/^Sala$/));
    expect(botao(/^Sala$/).getAttribute("aria-pressed")).toBe("true");
    expect(botao(/^Quarto$/).getAttribute("aria-pressed")).toBe("false");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();
  });

  it("renderiza cinco cartões de sol com ícones distintos e a nota Não sei abaixo do grupo", () => {
    iniciar();
    const esperados = [
      ["Sem sol", "sem-sol"],
      ["Sol pela manhã", "manha"],
      ["Sol à tarde", "tarde"],
      ["Sol o dia todo", "sol"],
      ["Não sei", "ajuda"],
    ] as const;
    const conjuntos = new Set<string>();

    for (const [nome, icone] of esperados) {
      const cartao = botao(new RegExp(`^${nome}$`));
      expect(cartao.getAttribute("aria-pressed")).toBe("false");
      const caminhos = caminhosDoBotao(cartao);
      expect(caminhos).toEqual([...caminhosDoIcone(icone)]);
      expect(cartao.textContent).toBe(nome);
      conjuntos.add(caminhos.join("|"));
    }
    expect(conjuntos.size).toBe(5);

    const nota = screen.getByText(/assumimos sol à tarde/i);
    expect(nota.className).toBe("assistente-nota-sol");
    expect(botao(/^Não sei$/).contains(nota)).toBe(false);

    fireEvent.click(botao(/^Sol à tarde$/));
    expect(botao(/^Sol à tarde$/).getAttribute("aria-pressed")).toBe("true");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();
  });

  it("apresenta pessoas em controle segmentado com aria-pressed", () => {
    iniciar();
    const grupo = screen.getByRole("group", {
      name: "Quantas pessoas usam o ambiente?",
    });
    const segmentos = within(grupo).getAllByRole("button");
    expect(segmentos).toHaveLength(5);
    expect(segmentos.map((segmento) => segmento.textContent)).toEqual([
      "1",
      "2",
      "3–4",
      "5–6",
      "7+",
    ]);
    const rotulos = [
      "1 pessoa",
      "2 pessoas",
      "3 a 4 pessoas",
      "5 a 6 pessoas",
      "7 ou mais",
    ];
    for (const [indice, segmento] of segmentos.entries()) {
      expect(segmento.className).toBe("assistente-segmento");
      expect(segmento.getAttribute("aria-label")).toBe(rotulos[indice]);
      expect(segmento.getAttribute("aria-pressed")).toBe("false");
    }

    fireEvent.click(screen.getByRole("button", { name: "3 a 4 pessoas" }));
    expect(
      screen
        .getByRole("button", { name: "3 a 4 pessoas" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "1 pessoa" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Qual é o tamanho e quantas pessoas usam?",
      }),
    ).toBeDefined();
  });

  it("usa ícones próprios nos contadores: eletronicos, lampada e janela", () => {
    iniciar();
    const contadores = Array.from(
      document.querySelectorAll<HTMLElement>(".assistente-contador"),
    );
    expect(contadores).toHaveLength(3);
    const esperados = [
      ["Eletrônicos", "eletronicos"],
      ["Lâmpadas", "lampada"],
      ["Janelas", "janela"],
    ] as const;

    const caminhosDoRotulo = (contador: HTMLElement): string[] =>
      Array.from(
        contador.querySelectorAll(".assistente-contador-rotulo svg path"),
      ).map((caminho) => caminho.getAttribute("d") ?? "");

    for (const [indice, [rotulo, icone]] of esperados.entries()) {
      expect(contadores[indice].textContent).toContain(rotulo);
      expect(caminhosDoRotulo(contadores[indice])).toEqual([
        ...caminhosDoIcone(icone),
      ]);
    }
    expect(caminhosDoRotulo(contadores[0])).not.toEqual([
      ...caminhosDoIcone("info"),
    ]);
    expect(caminhosDoRotulo(contadores[2]).join(" ")).toContain("M2 21h20");

    fireEvent.click(botao("Mais eletrônicos"));
    expect(within(contadores[0]).getByText("1")).toBeDefined();
  });
});

describe("estado do Assistente na URL", () => {
  it("grava as respostas na URL enquanto a pessoa responde", async () => {
    iniciar();
    await responderTudo();

    const busca = new URLSearchParams(window.location.search);
    expect(busca.get("ambiente")).toBe("sala");
    expect(busca.get("forma")).toBe("metros");
    expect(busca.get("area")).toBe("24");
    expect(busca.get("sol")).toBe("tarde");
    expect(busca.get("pessoas")).toBe("1");
  });

  it("abre direto no resultado ao recarregar um link completo", () => {
    iniciar(
      "/assistente/?ambiente=sala&forma=metros&area=24&sol=tarde&pessoas=1&eletronicos=0&lampadas=0&janelas=0",
    );

    const resultado = leitura();
    expect(resultado.textContent).toContain("18.000 BTU/h");
    expect(resultado.textContent).not.toContain(
      "Complete as respostas para ver a recomendação.",
    );
  });

  it("abre com o link parcial preenchido e o estado de espera", () => {
    iniciar("/assistente/?ambiente=quarto&forma=metros&area=20");

    expect(botao(/^Quarto$/).getAttribute("aria-pressed")).toBe("true");
    expect(
      (screen.getByLabelText("Área em metros quadrados") as HTMLInputElement)
        .value,
    ).toBe("20");
    expect(leitura().textContent).toContain(
      "Complete as respostas para ver a recomendação.",
    );
  });
});
