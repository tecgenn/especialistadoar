import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * Seam de build do **Cartão de Aparelho** (ticket 119): um build real do Astro
 * sobre o fixture `test/cartao-aparelho-fixture`, que não é uma rota do site.
 * O teste olha o HTML gerado nos três formatos — os quatro blocos, os dados
 * rotulados, as duas ações, a faixa da Oferta com dois links de afiliado, a
 * foto com `imagemFoco` e a ausência de quadro sem foto.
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
function cartaoDe(
  formato: "retrato" | "compacto" | "retangular" | "slot",
): string {
  const inicio = html.indexOf(
    `<article class="cartao-aparelho cartao-aparelho--${formato}">`,
  );
  expect(inicio, `cartão ${formato} ausente`).toBeGreaterThan(-1);
  return html.slice(inicio, html.indexOf("</article>", inicio) + 10);
}

describe("Cartão de Aparelho no build", () => {
  it("não cria ilha, hidratação nem JavaScript de cliente", () => {
    expect(html).not.toContain("astro-island");
    expect(html).not.toContain("<script");
  });

  it("renderiza o formato retrato com foto, placa, ações e Oferta", () => {
    const cartao = cartaoDe("retrato");

    // Bloco 1: a foto num quadro de altura fixa, com `alt` real e o foco da
    // Análise aplicado como `object-position`.
    expect(cartao).toContain('class="cartao-aparelho-foto"');
    expect(cartao).toContain("<img");
    expect(cartao).toContain('alt="Unidade interna do LG Dual Inverter"');
    expect(cartao).toMatch(/style="[^"]*object-position:50% 40%/);

    // Bloco 2: os dados oficiais, cada um com o rótulo escrito antes do valor;
    // IDRS e Classe fecham a placa na mesma linha e o Tipo mostra só "Split".
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    for (const rotulo of [
      "Marca:",
      "Modelo:",
      "Capacidade:",
      "IDRS:",
      "Classe:",
      "Tipo:",
    ]) {
      expect(cartao).toContain(rotulo);
    }
    expect(cartao).toContain("9.000 BTU/h");
    expect(cartao).toContain("7");
    expect(cartao).toContain("S3NQ09AA31F+S3UQ09AA31F");
    expect(cartao).toContain(">Split<");
    expect(cartao).not.toContain("Split Hi-Wall");

    // Bloco 3: as duas ações de leitura, com 44 px no CSS.
    expect(cartao).toContain('class="cartao-aparelho-acoes"');
    expect(cartao).toContain(
      '<a class="cartao-aparelho-acao" href="/analises/lg-dual-inverter-ai-voice-9000/"',
    );
    expect(cartao).toContain("Ver análise");
    expect(cartao).toContain(
      '<a class="cartao-aparelho-acao" href="/aparelhos/ap-03be1a749866/"',
    );
    expect(cartao).toContain("Ver ficha técnica");
    expect(cartao).not.toContain("cartao-aparelho-acoes--unica");

    // Bloco 4: a faixa da Oferta tem dois links para o mesmo destino, com os
    // atributos do afiliado e nomes acessíveis distintos: o badge da loja e o
    // botão "Ver oferta" com a seta.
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
    expect(samsung.largura * samsung.altura).toBe(1320);
    expect(midea.largura * midea.altura).toBe(1320);
    expect(samsung.altura).not.toBe(midea.altura);
  });

  it("renderiza o formato compacto com foto, marca e modelo ao lado e placa 2×2", () => {
    const cartao = cartaoDe("compacto");
    expect(cartao).toContain('class="cartao-aparelho-foto"');
    expect(cartao).toContain("<img");
    expect(cartao).toContain('class="cartao-aparelho-ident"');
    expect(cartao).toContain('class="cartao-aparelho-modelo"');
    expect(cartao).toContain("S3NQ09AA31F+S3UQ09AA31F");
    // Marca e modelo saem da placa; os quatro dados técnicos ficam.
    expect(cartao).not.toContain("Marca:");
    expect(cartao).not.toContain("Modelo:");
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(cartao).toContain(rotulo);
    }
    expect(cartao).toContain("Ver análise");
    expect(cartao).toContain("Ver ficha técnica");
    expect(cartao).toContain('class="cartao-aparelho-oferta"');
  });

  it("renderiza o formato retangular sem foto nem quadro reservado", () => {
    const cartao = cartaoDe("retangular");
    expect(cartao).not.toContain('class="cartao-aparelho-foto"');
    expect(cartao).not.toContain("object-position");
    // A placa, a ação e a Oferta continuam.
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    expect(cartao).toContain("Ver análise");
    expect(cartao).toContain("Ver ficha técnica");
    expect(cartao).toContain('class="cartao-aparelho-oferta"');
    // O título da Análise não se repete no cartão.
    expect(cartao).not.toContain("LG Dual Inverter AI Voice 9.000 BTUs");
  });

  it("renderiza o formato slot sem foto e com o conteúdo da página", () => {
    const cartao = cartaoDe("slot");
    expect(cartao).not.toContain('class="cartao-aparelho-foto"');
    expect(cartao).toContain('class="cartao-aparelho-placa"');
    expect(cartao).toContain("Midea");
    expect(cartao).toContain("5,3 – 5,9");
    expect(cartao).toContain("B – A");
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

  it("usa uma folha de estilo só, com os três formatos e alvos de 44 px", () => {
    const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
    expect(css).toHaveLength(1);
    const folha = readFileSync(
      join(distDir, css[0]?.[1]?.replace(/^\//, "") ?? ""),
      "utf8",
    );
    expect(folha).toContain(".cartao-aparelho--compacto");
    expect(folha).toContain(".cartao-aparelho--retangular");
    expect(folha).toContain(".cartao-aparelho--slot");
    expect(folha).toContain("min-height:44px");
    expect(folha).toContain("height:clamp(9rem,34vw,11rem)");
  });
});
