import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import CartaoAparelhoIsla from "../src/components/cartao-aparelho/CartaoAparelhoIsla.tsx";
import type { CartaoDeAparelho } from "../src/lib/cartao-aparelho.ts";

/**
 * Seam de build do **Cartão de Aparelho** (ticket 119): um build real do Astro
 * sobre o fixture `test/cartao-aparelho-fixture`, que não é uma rota do site.
 * O teste olha o HTML gerado nos três formatos — a foto só no compacto, a
 * identidade, a placa 2×2 com a Classe como etiqueta colorida, as duas ações, a
 * faixa da Oferta com dois links de afiliado — e compara a estrutura com a
 * implementação React do mesmo contrato.
 */

const siteDir = fileURLToPath(new URL("../", import.meta.url));
const fixtureDir = join(siteDir, "test", "cartao-aparelho-fixture");
const distDir = join(fixtureDir, "dist");

const exigir = createRequire(import.meta.url);
const pacoteAstro = exigir.resolve("astro/package.json");
const binAstro = join(
  dirname(pacoteAstro),
  (JSON.parse(readFileSync(pacoteAstro, "utf8")) as { bin: { astro: string } })
    .bin.astro,
);

let html = "";

beforeAll(() => {
  rmSync(distDir, { recursive: true, force: true });
  const build = spawnSync(
    process.execPath,
    [binAstro, "build", "--root", fixtureDir],
    { cwd: siteDir, encoding: "utf8" },
  );
  if (build.status !== 0) {
    throw new Error(
      `Build do fixture do Cartão de Aparelho falhou:\n${build.stdout}\n${build.stderr}`,
    );
  }
  html = readFileSync(join(distDir, "index.html"), "utf8");
}, 120_000);

afterAll(() => {
  rmSync(distDir, { recursive: true, force: true });
});

/** A tag de abertura de um link do cartão, pela classe. */
function aberturaDoLink(htmlDoCartao: string, classe: string): string {
  const tag = htmlDoCartao.match(new RegExp(`<a class="${classe}"[^>]*>`))?.[0];
  expect(tag, `link ${classe} ausente`).toBeDefined();
  return tag ?? "";
}

/** O HTML do cartão de um formato, pela classe da variante. */
function cartaoDe(formato: "compacto" | "retangular" | "slot"): string {
  const inicio = html.indexOf(
    `<article class="cartao-aparelho cartao-aparelho--${formato}">`,
  );
  expect(inicio, `cartão ${formato} ausente`).toBeGreaterThan(-1);
  return html.slice(inicio, html.indexOf("</article>", inicio) + 10);
}

/** Sequência de tags e classes, sem atributos de imagem/SVG, para a paridade. */
function assinaturaEstrutural(markup: string): string[] {
  const semSvg = markup.replace(/<svg[\s\S]*?<\/svg>/g, "");
  return [...semSvg.matchAll(/<(\/?)([a-z0-9-]+)([^>]*)>/gi)]
    .map((achado) => {
      const [, fechando = "", tag = "", atributos = ""] = achado;
      const classes = atributos.match(/\bclass="([^"]*)"/)?.[1];
      return tag === "svg"
        ? `${fechando}${tag}`
        : `${fechando}${tag}${classes ? `.${classes}` : ""}`;
    })
    .filter(Boolean);
}

function textoSimples(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

describe("Cartão de Aparelho no build", () => {
  it("não cria ilha, hidratação nem JavaScript de cliente", () => {
    expect(html).not.toContain("astro-island");
    expect(html).not.toContain("<script");
  });

  it("renderiza o formato compacto com foto, identidade, placa 2×2, ações e Oferta", () => {
    const cartao = cartaoDe("compacto");

    // Imagem padrão 4:3 de 84 px no CSS: a imagem decorativa, com `alt`
    // vazio e `aria-hidden`, sem o `imagemAlt`/`imagemFoco` da Análise.
    expect(cartao).toContain('class="cartao-aparelho-foto"');
    const foto =
      /<span class="cartao-aparelho-foto">[\s\S]*?(<img\b[^>]*>)/.exec(
        cartao,
      )?.[1] ?? "";
    expect(foto).toContain("<img");
    expect(foto).toMatch(/\bsrc="[^"]*ar-condicionado-padrao\.[^"]*"/);
    expect(foto).toMatch(/\balt(?:=""|\s|>)/);
    expect(foto).not.toMatch(/\balt="[^"]+"/);
    expect(foto).toContain('aria-hidden="true"');
    expect(foto).not.toContain("object-position");
    expect(cartao).not.toContain("object-position");
    expect(cartao).not.toContain("Unidade interna do LG Dual Inverter");
    expect(foto).toContain('sizes="84px"');

    // A identidade traz marca e modelo fora da placa.
    expect(cartao).toContain('class="cartao-aparelho-ident"');
    expect(cartao).toContain('class="cartao-aparelho-modelo"');
    expect(cartao).toContain("S3NQ09AA31F+S3UQ09AA31F");
    expect(cartao).not.toContain("Marca:");
    expect(cartao).not.toContain("Modelo:");

    // A placa 2×2 traz os quatro dados técnicos; a Classe é a etiqueta
    // colorida da tabela, com o `data-classe` e a explicação acessível.
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(cartao).toContain(rotulo);
    }
    expect(cartao).toContain("9.000 BTU/h");
    expect(cartao).toContain("7");
    expect(cartao).toContain(
      'class="etiqueta-classe" data-classe="A" title="Classe energética A, declarada pelo INMETRO."',
    );
    expect(cartao).toContain(
      '<span class="apenas-leitor">Classe energética A, declarada pelo INMETRO.</span>',
    );
    expect(cartao).toContain(">Split<");
    expect(cartao).not.toContain("Split Hi-Wall");

    // As duas ações de leitura.
    expect(cartao).toContain('class="cartao-aparelho-acoes"');
    expect(cartao).toContain(
      '<a class="cartao-aparelho-acao" href="/analises/lg-dual-inverter-ai-voice-9000/"',
    );
    expect(cartao).toContain("Ver análise");
    expect(cartao).toContain(
      '<a class="cartao-aparelho-acao" href="/aparelhos/ap-555555555555/"',
    );
    expect(cartao).toContain("Ver ficha técnica");
    expect(cartao).not.toContain("cartao-aparelho-acoes--unica");

    // A faixa da Oferta tem dois links para o mesmo destino, com os atributos
    // do afiliado e nomes acessíveis distintos: o badge da loja e o botão
    // "Ver oferta" com a seta.
    expect(cartao).toContain('class="cartao-aparelho-oferta"');
    const badge = aberturaDoLink(cartao, "cartao-aparelho-oferta-loja");
    const botao = aberturaDoLink(cartao, "cartao-aparelho-oferta-cta");
    for (const abertura of [badge, botao]) {
      expect(abertura).toContain(
        'href="https://www.mercadolivre.com.br/p/MLB123"',
      );
      expect(abertura).toContain('rel="sponsored nofollow noopener"');
      expect(abertura).toContain('target="_blank"');
    }
    expect(badge).toContain(
      'aria-label="Ver oferta no Mercado Livre — link de afiliado"',
    );
    expect(botao).toContain(
      'aria-label="Ver oferta — Mercado Livre — link de afiliado"',
    );
    expect(cartao).toContain('title="link de afiliado"');
    expect(cartao).toContain('class="cartao-aparelho-oferta-icone"');
    expect(cartao).toContain('d="M5 12h14M13 6l6 6-6 6"');
  });

  it("normaliza dois logos de proporções opostas pela mesma área óptica", () => {
    const logos = [
      ...html.matchAll(/<img class="marca-logo-imagem"[^>]*>/g),
    ].map(([tag = ""]) => tag);
    const medida = (nome: string) => {
      const tag = logos.find((logo) => logo.includes(`alt="${nome}"`));
      expect(tag, `logo de ${nome} ausente`).toBeDefined();
      const encontrado = tag?.match(/width:(\d+)px;height:(\d+)px/);
      expect(encontrado, `dimensões de ${nome} ausentes`).not.toBeNull();
      return {
        largura: Number(encontrado?.[1]),
        altura: Number(encontrado?.[2]),
      };
    };
    const samsung = medida("Samsung");
    const midea = medida("Midea");
    expect(
      Math.abs(samsung.largura * samsung.altura - 1120),
    ).toBeLessThanOrEqual(20);
    expect(Math.abs(midea.largura * midea.altura - 1120)).toBeLessThanOrEqual(
      20,
    );
    expect(samsung.altura).not.toBe(midea.altura);
  });

  it("renderiza o formato retangular denso com cabeçalho, placa 2×2 e Classe colorida, sem foto", () => {
    const cartao = cartaoDe("retangular");
    expect(cartao).not.toContain('class="cartao-aparelho-foto"');
    expect(cartao).not.toContain("object-position");
    // Nenhuma imagem de foto: as únicas imagens são logos de marca e de loja.
    for (const [tag = ""] of cartao.matchAll(/<img[^>]*>/g)) {
      expect(tag).toMatch(/class="(?:marca-logo-imagem|loja-logo)"/);
    }
    // Cabeçalho com marca e modelo, com a marca acima do modelo.
    expect(cartao).toContain('class="cartao-aparelho-cabeca"');
    expect(cartao).toContain('class="cartao-aparelho-modelo"');
    expect(cartao).toContain("S3NQ09AA31F+S3UQ09AA31F");
    expect(cartao).not.toContain("Marca:");
    expect(cartao).not.toContain("Modelo:");
    // Placa 2×2 com rótulo mono e a Classe como etiqueta colorida.
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    expect(cartao).not.toContain('class="cartao-aparelho-faixa"');
    expect(cartao).not.toContain('class="cartao-aparelho-tipo"');
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(cartao).toContain(rotulo);
    }
    expect(cartao).toContain(
      'class="etiqueta-classe" data-classe="A" title="Classe energética A, declarada pelo INMETRO."',
    );
    // O Tipo mostra "Split" dentro da placa.
    expect(cartao).toContain("<dd>Split</dd>");
    expect(cartao).not.toContain("Split Hi-Wall");
    // As duas ações e a Oferta continuam.
    expect(cartao).toContain("Ver análise");
    expect(cartao).toContain("Ver ficha técnica");
    expect(cartao).toContain('class="cartao-aparelho-oferta"');
    // O título da Análise não se repete no cartão.
    expect(cartao).not.toContain("LG Dual Inverter AI Voice 9.000 BTUs");
  });

  it("renderiza o formato slot sem foto, com cabeçalho, placa, Classe em faixa e conteúdo da página", () => {
    const cartao = cartaoDe("slot");
    expect(cartao).not.toContain('class="cartao-aparelho-foto"');
    expect(cartao).toContain('class="cartao-aparelho-cabeca"');
    expect(cartao).toContain('class="marca-logo-fallback">Midea<');
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    expect(cartao).toContain("Xtreme Save 12.000");
    expect(cartao).toContain("5,3 – 5,9");
    // As Variantes divergem: a etiqueta mostra a faixa e usa o tom da pior.
    expect(cartao).toContain(
      'class="etiqueta-classe" data-classe="B" title="Classes energéticas A a B entre as Variantes; a pior é B."',
    );
    expect(cartao).toContain('<span aria-hidden="true">A – B</span>');
    expect(cartao).toContain(">Janela<");
    // Sem Análise e sem Oferta: só a ficha, sem vão reservado.
    expect(cartao).toContain("cartao-aparelho-acoes--unica");
    expect(cartao).not.toContain("Ver análise");
    expect(cartao).not.toContain("cartao-aparelho-ofertas");
    expect(cartao).toContain("Ver ficha técnica");
    // O conteúdo próprio do slot (custo e as ações da página) é renderizado.
    expect(cartao).toContain('class="custo-do-slot"');
    expect(cartao).toContain("Trocar");
    expect(cartao).toContain("Remover");
  });

  it("mantém a mesma estrutura no Astro e no React (paridade do contrato)", () => {
    const base: CartaoDeAparelho = {
      aparelhoId: "ap-111111111111",
      marca: "LG",
      modelo: "S3NQ09AA31F+S3UQ09AA31F",
      tipo: "Split Hi-Wall",
      capacidadeBtu: 9000,
      classes: ["A"],
      idrs: [7.0],
      analise: {
        url: "/analises/lg-dual-inverter-ai-voice-9000/",
        titulo: "LG Dual Inverter AI Voice 9.000 BTUs",
        imagemAlt: "Unidade interna do LG Dual Inverter",
        imagemFoco: "50% 40%",
      },
      ofertas: [
        {
          loja: "Mercado Livre",
          url: "https://www.mercadolivre.com.br/p/MLB123",
          rotulo: "Ver oferta",
        },
      ],
      formato: "retangular",
    };
    const astro = cartaoDe("retangular");
    const react = renderToStaticMarkup(
      createElement(CartaoAparelhoIsla, { cartao: base }),
    );
    expect(assinaturaEstrutural(react)).toEqual(assinaturaEstrutural(astro));
    expect(textoSimples(react)).toBe(textoSimples(astro));
  });

  it("usa uma folha de estilo só, com os três formatos e alvos de 44 px no celular", () => {
    const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
    expect(css).toHaveLength(1);
    const folha = readFileSync(
      join(distDir, css[0]?.[1]?.replace(/^\//, "") ?? ""),
      "utf8",
    );
    expect(folha).toContain(".cartao-aparelho--compacto");
    expect(folha).toContain(".cartao-aparelho--retangular");
    expect(folha).toContain(".cartao-aparelho--slot");
    expect(folha).not.toContain(".cartao-aparelho--retrato");
    expect(folha).toContain("min-height:44px");
    expect(folha).not.toContain("clamp(9rem,34vw,11rem)");
    expect(folha).toContain("width:84px");
    expect(folha).toContain("height:84px");
  });

  it("monta a grade do catálogo em 4/2/1 colunas com teto de 20 rem", () => {
    const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
    const folha = readFileSync(
      join(distDir, css[0]?.[1]?.replace(/^\//, "") ?? ""),
      "utf8",
    );
    expect(folha).toContain(
      ".cartao-aparelho--retangular{gap:var(--esp-3);max-width:20rem",
    );
    expect(folha).toMatch(
      /\.catalogo-destaques-cartoes\{[^}]*grid-template-columns:minmax\(0,1fr\)/,
    );
    expect(folha).toMatch(
      /@media \((?:min-width:40rem|width>=40rem)\)\{\.catalogo-destaques-cartoes\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/,
    );
    expect(folha).toMatch(
      /@media \((?:min-width:64rem|width>=64rem)\)\{[^@]*\.catalogo-destaques-cartoes\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/,
    );
  });
});
