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
 * A ilha do Assistente (ticket 41) conduz três etapas (ticket 136) e guarda o
 * estado na URL. Os testes exercitam o comportamento externo — o que aparece,
 * para onde o wizard avança, o que fica na URL e o resultado renderizado — em
 * jsdom.
 */
function iniciar(url = "/assistente/") {
  window.history.replaceState(null, "", url);
  render(<Assistente />);
}

function botao(nome: RegExp | string): HTMLElement {
  return screen.getByRole("button", { name: nome });
}

function progresso(): HTMLElement {
  return screen.getByRole("progressbar");
}

function caminhosDoBotao(elemento: HTMLElement): string[] {
  return Array.from(elemento.querySelectorAll("svg path")).map(
    (caminho) => caminho.getAttribute("d") ?? "",
  );
}

/** Completa a Etapa 1 e avança até a Etapa 2 pelo botão Continuar. */
async function irParaEtapa2() {
  fireEvent.click(botao(/^Sala$/));
  fireEvent.click(botao(/^Sol à tarde$/));
  fireEvent.click(botao("Continuar"));
  await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
}

/** Completa a Etapa 2 (24 m² e 1 pessoa) e avança até a Etapa 3. */
async function irParaEtapa3(area = "24") {
  await irParaEtapa2();
  fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
    target: { value: area },
  });
  fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
  fireEvent.click(botao("Continuar"));
  await screen.findByText("O que mais gera calor no ambiente?");
}

async function verResultado() {
  await irParaEtapa3();
  fireEvent.click(botao("Ver resultado"));
  await screen.findByRole("status");
}

beforeEach(() => {
  window.history.replaceState(null, "", "/assistente/");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("wizard do Assistente", () => {
  it("abre na Etapa 1 de 3, com progresso antes do conteúdo e quatro marcos", () => {
    iniciar();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();
    expect(
      screen.getByText("Onde você vai usar o ar-condicionado?"),
    ).toBeDefined();
    expect(screen.getByText("Qual é a incidência de sol?")).toBeDefined();
    expect(progresso().getAttribute("aria-valuenow")).toBe("1");
    expect(progresso().getAttribute("aria-valuemin")).toBe("1");
    expect(progresso().getAttribute("aria-valuemax")).toBe("3");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 1 de 3");

    const conteudo = document.querySelector(".assistente-conteudo");
    expect(conteudo).not.toBeNull();
    expect(
      progresso().compareDocumentPosition(conteudo as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const marcos = Array.from(
      document.querySelectorAll<HTMLElement>(".assistente-trilho-etapa"),
    );
    expect(marcos).toHaveLength(4);
    expect(
      marcos.map(
        (marco) => marco.querySelector("span:last-child")?.textContent,
      ),
    ).toEqual([
      "Ambiente e sol",
      "Tamanho e pessoas",
      "Equipamentos",
      "Resultado",
    ]);
    expect(marcos.map((marco) => marco.getAttribute("data-estado"))).toEqual([
      "atual",
      "futuro",
      "futuro",
      "futuro",
    ]);
  });

  it("conduz as três etapas e a seleção de cartão/chip nunca avança sozinha", async () => {
    iniciar();

    fireEvent.click(botao(/^Sala$/));
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 1 de 3");

    fireEvent.click(botao(/^Sol à tarde$/));
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();

    fireEvent.click(botao("Continuar"));
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
    expect(progresso().getAttribute("aria-valuenow")).toBe("2");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 2 de 3");

    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Qual é o tamanho e quantas pessoas usam?",
      }),
    ).toBeDefined();

    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");
    expect(progresso().getAttribute("aria-valuenow")).toBe("3");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 3 de 3");

    fireEvent.click(botao("Ver resultado"));
    await screen.findByText("Sua capacidade recomendada");
    expect(progresso().getAttribute("aria-valuenow")).toBe("3");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Resultado");
  });

  it("move o foco para o título ao avançar e ao voltar", async () => {
    iniciar();
    await irParaEtapa2();

    await waitFor(() =>
      expect(document.activeElement?.textContent).toContain(
        "Qual é o tamanho e quantas pessoas usam?",
      ),
    );

    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");
    await waitFor(() =>
      expect(document.activeElement?.textContent).toContain(
        "O que mais gera calor no ambiente?",
      ),
    );

    fireEvent.click(botao("Voltar"));
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
    await waitFor(() =>
      expect(document.activeElement?.textContent).toContain(
        "Qual é o tamanho e quantas pessoas usam?",
      ),
    );
  });

  it("explica o bloqueio da Etapa 1, mantém o botão clicável e foca a opção que falta", async () => {
    iniciar();

    const continuar = botao("Continuar");
    expect(continuar.getAttribute("aria-disabled")).toBe("true");
    const motivo = document.getElementById(
      continuar.getAttribute("aria-describedby") ?? "",
    );
    expect(motivo?.textContent).toContain(
      "Escolha o ambiente e a incidência de sol para continuar.",
    );

    fireEvent.click(continuar);

    const alertas = screen.getAllByRole("alert");
    expect(alertas.map((alerta) => alerta.textContent)).toEqual([
      "Escolha onde o aparelho vai ficar.",
      "Escolha a incidência de sol.",
    ]);
    expect(document.activeElement).toBe(botao(/^Quarto$/));

    fireEvent.click(botao(/^Sala$/));
    expect(botao(/^Sala$/).getAttribute("aria-pressed")).toBe("true");
    expect(botao("Continuar").getAttribute("aria-disabled")).toBe("true");
    expect(
      document.getElementById(
        botao("Continuar").getAttribute("aria-describedby") ?? "",
      )?.textContent,
    ).toContain("Escolha a incidência de sol para continuar.");

    fireEvent.click(botao("Continuar"));
    expect(
      screen.getAllByRole("alert").map((alerta) => alerta.textContent),
    ).toEqual(["Escolha a incidência de sol."]);
    expect(document.activeElement).toBe(botao(/^Sem sol$/));

    fireEvent.click(botao(/^Sol à tarde$/));
    expect(botao("Continuar").getAttribute("aria-disabled")).toBeNull();
  });

  it("volta e mantém as respostas anteriores", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");

    fireEvent.click(botao("Voltar"));
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
    expect(
      (screen.getByLabelText("Área em metros quadrados") as HTMLInputElement)
        .value,
    ).toBe("24");
    expect(
      screen
        .getByRole("button", { name: "1 pessoa" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    fireEvent.click(botao("Voltar"));
    await screen.findByText("Onde este aparelho vai ficar e como bate o sol?");
    expect(botao(/^Sala$/).getAttribute("aria-pressed")).toBe("true");
    expect(botao(/^Sol à tarde$/).getAttribute("aria-pressed")).toBe("true");
  });

  it("aceita largura × comprimento", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.click(botao("Tenho largura × comprimento"));
    fireEvent.change(screen.getByLabelText("Largura (m)"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Comprimento (m)"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");

    const busca = new URLSearchParams(window.location.search);
    expect(busca.get("forma")).toBe("dimensoes");
    expect(busca.get("largura")).toBe("5");
    expect(busca.get("comprimento")).toBe("4");
  });

  it("oferece referências visuais para quem não sabe as medidas", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.click(botao("Não sei as medidas"));

    expect(screen.getByText("Pequeno (~9 m²)")).toBeDefined();
    expect(screen.getByText("Médio (~20 m²)")).toBeDefined();
    expect(screen.getByText("Grande (~35 m²)")).toBeDefined();

    fireEvent.click(botao(/^Médio/));
    expect(botao(/^Médio/).getAttribute("aria-pressed")).toBe("true");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Qual é o tamanho e quantas pessoas usam?",
      }),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "2 pessoas" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");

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
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Onde este aparelho vai ficar e como bate o sol?",
      }),
    ).toBeDefined();

    fireEvent.click(botao(/^Sala$/));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
  });
});

describe("resultado do Assistente", () => {
  it("mostra a capacidade comercial, os fatores, a confiança e as orientações", async () => {
    iniciar();
    await verResultado();

    const resultado = screen.getByRole("status");
    expect(resultado.textContent).toContain("18.000 BTU/h");
    expect(resultado.textContent).toContain("Confiança alta");
    expect(resultado.textContent).toContain("Ambiente");
    expect(resultado.textContent).toContain("Incidência de sol");
    expect(resultado.textContent).toContain("Pessoas");
    expect(resultado.textContent).toContain("Eletrônicos");
    expect(resultado.textContent).toContain("Lâmpadas");
    expect(resultado.textContent).toContain("Janelas");
    expect(resultado.textContent).toContain("Inverter");
    expect(resultado.textContent).toContain("Limpe os filtros");
    expect(resultado.textContent).toContain("estimativa");
    expect(resultado.textContent).not.toContain("Valor oficial");
  });

  it("marca o marco Resultado no trilho com check em azul-frio e contorno ciano", async () => {
    iniciar();
    await verResultado();

    const marcoResultado = document.querySelector<HTMLElement>(
      '.assistente-trilho-etapa[data-resultado="true"]',
    );
    expect(marcoResultado).not.toBeNull();
    expect(marcoResultado?.getAttribute("data-estado")).toBe("atual");
    expect(marcoResultado?.textContent).toContain("Resultado");
    expect(
      Array.from(
        marcoResultado?.querySelectorAll(".assistente-trilho-no svg path") ??
          [],
      ).map((caminho) => caminho.getAttribute("d")),
    ).toEqual([...caminhosDoIcone("check")]);
    const marcos = Array.from(
      document.querySelectorAll<HTMLElement>(".assistente-trilho-etapa"),
    );
    expect(
      marcos.slice(0, 3).map((marco) => marco.getAttribute("data-estado")),
    ).toEqual(["done", "done", "done"]);
  });

  it("declara a suposição de área estimada e a confiança média", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.click(botao("Não sei as medidas"));
    fireEvent.click(botao(/^Grande/));
    fireEvent.click(screen.getByRole("button", { name: "2 pessoas" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");
    fireEvent.click(botao("Ver resultado"));

    const resultado = await screen.findByRole("status");
    expect(resultado.textContent).toContain("referência visual");
    expect(resultado.textContent).toContain("Confiança média");
  });

  it("soma eletrônicos, lâmpadas e janelas no resultado", async () => {
    iniciar();
    await irParaEtapa3();

    fireEvent.click(botao("Mais eletrônicos"));
    fireEvent.click(botao("Mais eletrônicos"));
    fireEvent.click(botao("Mais lâmpadas"));
    fireEvent.click(botao("Mais janelas"));
    fireEvent.click(botao("Mais janelas"));
    fireEvent.click(botao("Mais janelas"));
    fireEvent.click(botao("Ver resultado"));

    // 24 m² × 750 = 18.000; + 1.200 (2 eletrônicos) + 100 (1 lâmpada)
    // + 200 (1 janela acima de 2) = 19.500 → 22.000.
    const resultado = await screen.findByRole("status");
    expect(resultado.textContent).toContain("22.000 BTU/h");
    expect(resultado.textContent).toContain("19.500 BTU/h");
  });

  it("volta do resultado para a Etapa 3 com o foco no título", async () => {
    iniciar();
    await verResultado();

    fireEvent.click(botao("Voltar"));
    const titulo = await screen.findByText(
      "O que mais gera calor no ambiente?",
    );
    expect(titulo.tagName).toBe("H2");
    expect(document.activeElement).toBe(titulo);
  });

  it("recomeça e limpa a URL", async () => {
    iniciar();
    await verResultado();

    fireEvent.click(botao("Recomeçar"));
    await screen.findByText("Onde este aparelho vai ficar e como bate o sol?");
    expect(window.location.search).toBe("");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 1 de 3");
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
              imagemAlt: `Foto do ${modelo}`,
              imagemFoco: "50% 40%",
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
        src: `/_astro/${aparelhoId}.webp`,
        srcSet: `/_astro/${aparelhoId}-168.webp 168w, /_astro/${aparelhoId}-252.webp 252w`,
        sizes: "84px",
        largura: 168,
        altura: 240,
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

  // O caminho de `verResultado`: sala + sol à tarde, 24 m², 1 pessoa e zero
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
    await verResultado();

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
    const conteudo = document.querySelector(".assistente-conteudo");
    expect(conteudo).not.toBeNull();
    expect(conteudo?.contains(vitrine)).toBe(false);
    expect(vitrine?.contains(conteudo)).toBe(false);

    const primeiro = cartoes[0] as HTMLElement;
    expect(
      within(primeiro).getByRole("img", { name: "Samsung" }),
    ).toBeDefined();
    expect(primeiro.textContent).toContain("Modelo Um");
    expect(primeiro.textContent).toContain("18.000 BTU/h");
    expect(primeiro.textContent).toContain("6,2");
    expect(primeiro.textContent).toContain("A");

    const foto = primeiro.querySelector("img");
    expect(foto?.getAttribute("src")).toBe("/_astro/ap-aaaaaaaaaaaa.webp");
    expect(foto?.getAttribute("srcset")).toContain("168w");
    expect(foto?.getAttribute("sizes")).toBe("84px");
    expect(foto?.getAttribute("alt")).toBe("Foto do Modelo Um");
    expect(foto?.getAttribute("width")).toBe("168");
    expect(foto?.getAttribute("height")).toBe("240");
    expect(foto?.getAttribute("loading")).toBe("lazy");
    expect(foto?.getAttribute("decoding")).toBe("async");
    expect(foto?.getAttribute("style")).toContain("object-position");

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
    await verResultado();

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
    await verResultado();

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
    await verResultado();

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

describe("trilho, foco e erro de campo (tickets 81 e 136)", () => {
  function segmentos(): HTMLElement[] {
    return Array.from(
      progresso().querySelectorAll<HTMLElement>(
        ".assistente-progresso-segmento",
      ),
    );
  }

  function indiceAtual(): number {
    return segmentos().findIndex(
      (segmento) => segmento.getAttribute("data-atual") === "true",
    );
  }

  it("mostra três segmentos e marca o atual em cada etapa", async () => {
    iniciar();

    expect(segmentos()).toHaveLength(3);
    expect(indiceAtual()).toBe(0);
    expect(screen.getByText("Etapa 1 de 3")).toBeDefined();

    fireEvent.click(botao(/^Sala$/));
    fireEvent.click(botao(/^Sol à tarde$/));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
    expect(indiceAtual()).toBe(1);

    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });
    fireEvent.click(screen.getByRole("button", { name: "1 pessoa" }));
    fireEvent.click(botao("Continuar"));
    await screen.findByText("O que mais gera calor no ambiente?");
    expect(indiceAtual()).toBe(2);

    fireEvent.click(botao("Ver resultado"));
    await screen.findByRole("status");
    expect(
      segmentos().map((segmento) => segmento.getAttribute("data-preenchido")),
    ).toEqual(["true", "true", "true"]);
    expect(progresso().getAttribute("aria-valuetext")).toBe("Resultado");
  });

  it("explica o bloqueio da área e liga o erro ao campo, com foco nele", async () => {
    iniciar();
    await irParaEtapa2();

    const continuar = botao("Continuar");
    expect(continuar.getAttribute("aria-disabled")).toBe("true");
    const motivo = document.getElementById(
      continuar.getAttribute("aria-describedby") ?? "",
    );
    expect(motivo?.textContent).toContain("Preencha a área");

    fireEvent.click(continuar);

    const campo = screen.getByLabelText("Área em metros quadrados");
    expect(campo.getAttribute("aria-describedby")).toBe("assistente-area-erro");
    expect(screen.getByRole("alert").textContent).toContain(
      "Informe uma área maior que zero.",
    );
    expect(document.activeElement).toBe(campo);
  });

  it("explica o bloqueio de pessoas na Etapa 2 e foca o segmentado", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.change(screen.getByLabelText("Área em metros quadrados"), {
      target: { value: "24" },
    });

    const continuar = botao("Continuar");
    expect(continuar.getAttribute("aria-disabled")).toBe("true");
    expect(
      document.getElementById(continuar.getAttribute("aria-describedby") ?? "")
        ?.textContent,
    ).toContain("Escolha quantas pessoas usam o ambiente para continuar.");

    fireEvent.click(continuar);

    expect(screen.getByRole("alert").textContent).toBe(
      "Escolha quantas pessoas usam o ambiente.",
    );
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "1 pessoa" }),
    );
  });

  it("mostra um erro por dimensão e foca o primeiro campo inválido", async () => {
    iniciar();
    await irParaEtapa2();
    fireEvent.click(botao("Tenho largura × comprimento"));
    fireEvent.click(botao("Continuar"));

    const largura = screen.getByLabelText("Largura (m)");
    const comprimento = screen.getByLabelText("Comprimento (m)");
    expect(largura.getAttribute("aria-describedby")).toBe(
      "assistente-largura-erro",
    );
    expect(comprimento.getAttribute("aria-describedby")).toBe(
      "assistente-comprimento-erro",
    );
    expect(document.activeElement).toBe(largura);
    expect(screen.getAllByRole("alert")).toHaveLength(2);
  });

  it("usa o teclado numérico nos campos de medida", async () => {
    iniciar();
    await irParaEtapa2();

    expect(
      screen
        .getByLabelText("Área em metros quadrados")
        .getAttribute("inputmode"),
    ).toBe("decimal");

    fireEvent.click(botao("Tenho largura × comprimento"));
    for (const rotulo of ["Largura (m)", "Comprimento (m)"]) {
      expect(screen.getByLabelText(rotulo).getAttribute("inputmode")).toBe(
        "decimal",
      );
    }
  });

  it("deixa a leitura completa antes dos cartões de Aparelhos analisados", async () => {
    iniciar();
    await verResultado();

    const status = screen.getByRole("status");
    const vitrine = document.querySelector(".assistente-resultado-vitrine");
    expect(vitrine).not.toBeNull();
    expect(status.textContent).toContain("Fatores usados");
    expect(status.textContent).toContain("Como escolher e instalar");
    expect(
      status.compareDocumentPosition(vitrine as Node) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("cartões compactos, ícones e segmentado (tickets 135 e 136)", () => {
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

  it("apresenta pessoas em controle segmentado com aria-pressed, sem avançar sozinho", async () => {
    iniciar();
    await irParaEtapa2();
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

  it("usa ícones próprios nos contadores: eletronicos, lampada e janela", async () => {
    iniciar();
    await irParaEtapa3();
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
  it("grava as respostas na URL enquanto o wizard avança", async () => {
    iniciar();
    await verResultado();

    const busca = new URLSearchParams(window.location.search);
    expect(busca.get("ambiente")).toBe("sala");
    expect(busca.get("forma")).toBe("metros");
    expect(busca.get("area")).toBe("24");
    expect(busca.get("sol")).toBe("tarde");
    expect(busca.get("pessoas")).toBe("1");
    expect(busca.get("eletronicos")).toBe("0");
    expect(busca.get("lampadas")).toBe("0");
    expect(busca.get("janelas")).toBe("0");
  });

  it("abre direto no resultado ao recarregar um link completo", async () => {
    iniciar(
      "/assistente/?ambiente=sala&forma=metros&area=24&sol=tarde&pessoas=1&eletronicos=0&lampadas=0&janelas=0",
    );

    const resultado = await screen.findByRole("status");
    expect(resultado.textContent).toContain("18.000 BTU/h");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Resultado");
    expect(progresso().getAttribute("aria-valuenow")).toBe("3");
  });

  it("restaura a etapa em que o link parou", async () => {
    iniciar("/assistente/?ambiente=quarto&forma=metros&area=20");
    await screen.findByText("Onde este aparelho vai ficar e como bate o sol?");
    expect(progresso().getAttribute("aria-valuenow")).toBe("1");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 1 de 3");

    cleanup();
    iniciar("/assistente/?ambiente=quarto&forma=metros&area=20&sol=tarde");
    await screen.findByText("Qual é o tamanho e quantas pessoas usam?");
    expect(progresso().getAttribute("aria-valuenow")).toBe("2");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 2 de 3");

    cleanup();
    iniciar(
      "/assistente/?ambiente=quarto&forma=metros&area=20&sol=tarde&pessoas=2",
    );
    await screen.findByText("O que mais gera calor no ambiente?");
    expect(progresso().getAttribute("aria-valuenow")).toBe("3");
    expect(progresso().getAttribute("aria-valuetext")).toBe("Etapa 3 de 3");
  });
});
