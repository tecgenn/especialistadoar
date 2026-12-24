import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = process.cwd();
const estilosDir = join(raiz, "apps/site/src/styles");
const tokensCss = readFileSync(join(estilosDir, "tokens.css"), "utf8");
const fontesCss = readFileSync(join(estilosDir, "fontes.css"), "utf8");
const baseCss = readFileSync(join(estilosDir, "base.css"), "utf8");
const globalCss = readFileSync(join(estilosDir, "global.css"), "utf8");
const primitivosCss = readFileSync(join(estilosDir, "primitivos.css"), "utf8");
const designMd = readFileSync(join(raiz, "DESIGN.md"), "utf8");

/** Declarações `--token: valor;` na ordem em que aparecem. */
function declaracoes(css: string): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const achado of css.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    const [, nome, valorDeclarado] = achado;
    if (nome && valorDeclarado) mapa.set(nome, valorDeclarado.trim());
  }
  return mapa;
}

const tokens = declaracoes(tokensCss);

function valor(token: string): string {
  let atual = tokens.get(token);
  while (atual) {
    const referencia = /^var\(--([\w-]+)\)$/.exec(atual);
    if (!referencia?.[1]) return atual;
    atual = tokens.get(referencia[1]);
  }
  throw new Error(`Token --${token} não resolvido`);
}

function rgb(hex: string): [number, number, number] {
  const limpo = hex.trim().replace("#", "");
  const expandido =
    limpo.length === 3
      ? limpo
          .split("")
          .map((c) => c + c)
          .join("")
      : limpo;
  if (!/^[0-9a-f]{6}$/i.test(expandido)) {
    throw new Error(`Cor não hexadecimal: ${hex}`);
  }
  const canais = [0, 2, 4].map(
    (i) => Number.parseInt(expandido.slice(i, i + 2), 16) / 255,
  );
  return [canais[0] ?? 0, canais[1] ?? 0, canais[2] ?? 0];
}

function luminancia(hex: string): number {
  const [r = 0, g = 0, b = 0] = rgb(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(frente: string, fundo: string): number {
  const a = luminancia(frente);
  const b = luminancia(fundo);
  const [claro, escuro] = a >= b ? [a, b] : [b, a];
  return (claro + 0.05) / (escuro + 0.05);
}

/** `color-mix` em sRGB de duas cores, resolvido para hex para medir contraste. */
function mistura(a: string, b: string, parteA: number): string {
  const ca = rgb(a);
  const cb = rgb(b);
  const hex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${hex(ca[0] * parteA + cb[0] * (1 - parteA))}${hex(
    ca[1] * parteA + cb[1] * (1 - parteA),
  )}${hex(ca[2] * parteA + cb[2] * (1 - parteA))}`;
}

describe("tokens do sistema visual", () => {
  it("declara a paleta, as vozes, o espaço, os raios, a elevação, o movimento, as larguras e o z-index", () => {
    const cores = [
      "tinta",
      "petroleo",
      "petroleo-profundo",
      "giz",
      "papel",
      "mineral",
      "linha",
      "linha-escura",
      "grafite",
      "mudo",
      "mudo-escuro",
      "foco",
      "foco-texto",
      "foco-lavado",
      "foco-sobre-escuro",
      "foco-lavado-escuro",
      "profundo",
      "profundo-2",
      "brisa",
      "brisa-tinta",
      "brisa-clara",
      "brisa-lavado",
      "selecao-fundo",
      "selecao-borda",
      "selecao-hover",
      "selecao-ativa",
      "cabecalho-texto",
      "cabecalho-ativo-hover",
      "veu-frio",
      "ar-linha",
      "ar-linha-forte",
      "marfim",
      "azul-frio",
      "azul-frio-hover",
      "azul-frio-ativo",
      "azul-frio-texto",
      "azul-frio-lavado",
      "azul-frio-escuro",
      "frio",
      "frio-texto",
      "frio-lavado",
      "classe-a",
      "classe-b",
      "classe-c",
      "classe-d",
      "classe-e",
      "classe-f",
      "classe-a-forte",
      "classe-b-forte",
      "classe-c-forte",
      "classe-d-forte",
      "classe-e-forte",
      "classe-f-forte",
    ];
    const tipografia = [
      "fonte-interface",
      "fonte-leitura",
      "fonte-marca",
      "fonte-mono",
      "texto-display",
      "texto-manchete",
      "texto-secao",
      "texto-bloco",
      "texto-corpo",
      "texto-ui",
      "texto-pequeno",
      "texto-rotulo",
      "texto-leitura",
      "texto-unidade",
    ];
    const estrutura = [
      "esp-1",
      "esp-2",
      "esp-3",
      "esp-4",
      "esp-5",
      "esp-6",
      "esp-7",
      "esp-8",
      "esp-9",
      "esp-10",
      "esp-11",
      "raio-xs",
      "raio-sm",
      "raio-md",
      "raio-lg",
      "sombra-sobreposicao",
      "sombra-console",
      "mov-hover",
      "mov-painel",
      "mov-destaque",
      "mov-atmosfera",
      "mov-respiro",
      "curva",
      "largura-shell",
      "largura-leitura",
      "largura-catalogo",
      "calha",
      "altura-cabecalho",
      "altura-cabecalho-total",
      "z-conteudo",
      "z-barra",
      "z-dock",
      "z-cabecalho",
      "z-painel",
      "z-menu",
    ];

    for (const token of [...cores, ...tipografia, ...estrutura]) {
      expect(tokens.has(token), `token --${token} ausente`).toBe(true);
    }
  });

  it("mantém a escala de espaço em múltiplos de 2, 4 ou 8 px", () => {
    const medidas = Array.from({ length: 11 }, (_, i) => i + 1).map((n) =>
      Number.parseInt(valor(`esp-${n}`), 10),
    );
    expect(medidas).toEqual([2, 4, 8, 12, 16, 24, 32, 48, 64, 96, 128]);
  });

  it("aposentou o âmbar de sinal, a escala térmica e o --sol", () => {
    for (const token of [
      "sinal",
      "sinal-texto",
      "sinal-lavado",
      "escala-frio",
      "escala-neutro",
      "escala-morno",
      "escala-quente",
      "sol",
    ]) {
      expect(tokens.has(token), `--${token} ainda declarado`).toBe(false);
    }
    for (const css of [tokensCss, baseCss, primitivosCss, globalCss]) {
      expect(css).not.toMatch(/--sinal|--escala-|--sol\b/);
    }
    expect(designMd).not.toMatch(/--sol\b/);
  });

  it("aposentou o ciano antigo (#22D3EE/#083344/#06B6D4) em favor da Brisa Azul", () => {
    expect(tokens.has("brisa-ativa")).toBe(false);
    for (const css of [tokensCss, primitivosCss, globalCss]) {
      expect(css).not.toMatch(/#22d3ee|#083344|#06b6d4/i);
    }
    expect(designMd).not.toMatch(/#22D3EE|#083344|#06B6D4/);
  });

  it("usa o nome legado apenas como alias dos tokens novos", () => {
    const aliases = [
      ["texto", "tinta"],
      ["texto-suave", "grafite"],
      ["borda", "linha"],
      ["fundo", "papel"],
      ["superficie", "giz"],
      ["primaria", "azul-frio"],
    ] as const;
    for (const [legado, novo] of aliases) {
      expect(tokens.get(legado), `--${legado}`).toBe(`var(--${novo})`);
    }
  });
});

describe("contraste dos pares documentados", () => {
  const pares: Array<[string, string, number]> = [
    ["tinta", "giz", 4.5],
    ["tinta", "papel", 4.5],
    ["giz", "tinta", 4.5],
    ["foco", "giz", 3],
    ["foco", "papel", 3],
    ["foco-texto", "giz", 4.5],
    ["foco-texto", "papel", 4.5],
    ["grafite", "giz", 4.5],
    ["grafite", "papel", 4.5],
    ["mudo", "giz", 4.5],
    ["mudo", "papel", 4.5],
    ["mudo-escuro", "tinta", 4.5],
    ["mudo-escuro", "azul-frio-escuro", 4.5],
    // Cabeçalho escuro (Fase 16): marfim, texto de menu e foco claro sobre o
    // azul profundo; ciano do item ativo e hover sobre o mesmo fundo.
    ["marfim", "profundo", 12],
    ["marfim", "profundo-2", 7],
    ["mudo-escuro", "profundo", 4.5],
    ["cabecalho-texto", "profundo", 4.5],
    ["foco-sobre-escuro", "profundo", 3],
    ["brisa", "profundo", 4.5],
    ["brisa-clara", "profundo", 3],
    // Texto escuro sobre a brisa e a família de seleção azul-gelo; a brisa
    // continua sendo preenchimento/borda no campo.
    ["brisa-tinta", "brisa", 4.5],
    ["brisa-tinta", "selecao-fundo", 4.5],
    ["brisa-tinta", "selecao-hover", 4.5],
    ["brisa-tinta", "selecao-ativa", 4.5],
    ["selecao-borda", "giz", 3],
    ["selecao-borda", "selecao-hover", 3],
    ["tinta", "brisa", 4.5],
    ["frio-texto", "giz", 4.5],
    ["frio-texto", "papel", 4.5],
    ["azul-frio", "giz", 4.5],
    ["azul-frio", "papel", 4.5],
    ["azul-frio-hover", "giz", 4.5],
    ["azul-frio-hover", "papel", 4.5],
    ["azul-frio-ativo", "giz", 4.5],
    ["azul-frio-ativo", "papel", 4.5],
    ["azul-frio-texto", "giz", 4.5],
    ["azul-frio-texto", "papel", 4.5],
    ["giz", "azul-frio", 4.5],
    ["giz", "azul-frio-hover", 4.5],
    ["giz", "azul-frio-ativo", 4.5],
  ];

  it.each(pares)("--%s sobre --%s alcança %s:1", (frente, fundo, minimo) => {
    expect(contraste(valor(frente), valor(fundo))).toBeGreaterThanOrEqual(
      minimo,
    );
  });

  it("o bloco de informações da base a 60% passa AA sobre o azul profundo", () => {
    const frente = mistura(valor("giz"), valor("azul-frio-escuro"), 0.6);
    const fundo = valor("azul-frio-escuro");
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(4.5);
  });

  it("as seis letras da Classe passam AA sobre o fundo lavado", () => {
    for (const classe of ["a", "b", "c", "d", "e", "f"]) {
      const cor = valor(`classe-${classe}`);
      const frente = mistura(cor, valor("tinta"), 0.65);
      const fundo = mistura(cor, valor("giz"), 0.1);
      expect(
        contraste(frente, fundo),
        `Classe ${classe.toUpperCase()}: forte ${frente} sobre lavado ${fundo}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("paleta da Classe", () => {
  const filtros = JSON.parse(
    readFileSync(join(raiz, "apps/site/filtros.json"), "utf8"),
  ) as { classes: Array<{ valor: string; cor: string }> };

  it("os tokens --classe-a…f reproduzem as cores curadas de filtros.json", () => {
    for (const { valor: classe, cor } of filtros.classes) {
      expect(
        valor(`classe-${classe.toLowerCase()}`).toLowerCase(),
        `Classe ${classe}`,
      ).toBe(cor.toLowerCase());
    }
  });

  it("os lavados e as variantes fortes derivam da cor curada", () => {
    for (const { valor: classe } of filtros.classes) {
      const c = classe.toLowerCase();
      expect(tokens.get(`classe-${c}-lavado`)).toBe(
        `color-mix(in srgb, var(--classe-${c}) 10%, var(--giz))`,
      );
      expect(tokens.get(`classe-${c}-forte`)).toBe(
        `color-mix(in srgb, var(--classe-${c}) 65%, var(--tinta))`,
      );
    }
  });
});

describe("paleta Brisa Azul (Fase 16 · ticket 147)", () => {
  const paleta = {
    giz: "#ffffff",
    papel: "#f5f8fa",
    mineral: "#eaf0f5",
    linha: "#d6e0e8",
    "linha-escura": "#1f495e",
    grafite: "#475569",
    mudo: "#5b6b7c",
    "mudo-escuro": "#b9ccd6",
  } as const;

  const inalterados = {
    tinta: "#0f172a",
    petroleo: "#123f45",
    foco: "#0e7490",
    "foco-texto": "#0b6b80",
    "foco-sobre-escuro": "#67e8f9",
    frio: "#1d6a82",
    "frio-texto": "#1d5b70",
    "frio-lavado": "#e5f2f6",
    profundo: "#082f49",
    "profundo-2": "#0f3d5c",
    brisa: "#38bdf8",
    "brisa-tinta": "#082f49",
    "brisa-clara": "#7dd3fc",
    "selecao-fundo": "#e0f2fe",
    "selecao-borda": "#0284c7",
    "selecao-hover": "#f0f9ff",
    "selecao-ativa": "#bae6fd",
    marfim: "#f8fafc",
    "azul-frio": "#0f3d5c",
    "azul-frio-hover": "#1a5878",
    "azul-frio-ativo": "#0a2e45",
    "azul-frio-texto": "#0f4c64",
    "azul-frio-escuro": "#082f49",
    "classe-a": "#16a34a",
    "classe-b": "#2563eb",
    "classe-c": "#bf9500",
    "classe-d": "#f97b00",
    "classe-e": "#dc2626",
    "classe-f": "#dc2626",
  } as const;

  function conferir(esperados: Readonly<Record<string, string>>): void {
    for (const [token, esperado] of Object.entries(esperados)) {
      expect(valor(token).toLowerCase(), `--${token}`).toBe(esperado);
    }
  }

  it("usa o chão claro e frio da paleta aprovada", () => {
    conferir(paleta);
  });

  it("o chão é frio: o azul acompanha o verde, sem viés quente", () => {
    for (const token of ["giz", "papel"] as const) {
      const [r = 0, g = 0, b = 0] = rgb(valor(token)).map((c) => c * 255);
      expect(
        g,
        `--${token} com canal verde abaixo do vermelho`,
      ).toBeGreaterThanOrEqual(r);
      expect(b, `--${token} sem viés frio`).toBeGreaterThanOrEqual(g);
    }
  });

  it("aplica o azul profundo, o azul-petróleo, a Brisa Azul e as Classes", () => {
    conferir(inalterados);
  });

  it("o fundo da página é o papel claro, nunca uma superfície escura", () => {
    expect(baseCss).toMatch(/html\s*{[^}]*background:\s*var\(--papel\)/);
    expect(baseCss).toMatch(/body\s*{[^}]*background:\s*var\(--papel\)/);
  });
});

describe("fontes self-hosted", () => {
  const arquivos = [...fontesCss.matchAll(/url\("([^"]+\.woff2)"\)/g)]
    .map((achado) => achado[1])
    .filter((arquivo): arquivo is string => Boolean(arquivo));

  it("carrega as três vozes e a Manrope da marca com font-display swap", () => {
    for (const familia of [
      "Schibsted Grotesk Variable",
      "Source Serif 4 Variable",
      "Azeret Mono Variable",
      "Manrope",
    ]) {
      expect(fontesCss).toContain(`"${familia}"`);
    }
    expect(fontesCss.match(/font-display:\s*swap/g)).toHaveLength(4);
  });

  it("usa o subset latin nas três vozes e um subset próprio da Manrope", () => {
    expect(arquivos).toHaveLength(4);
    for (const arquivo of arquivos) {
      expect(arquivo).toMatch(
        /-latin-wght-normal\.woff2$|manrope-latin-700\.woff2$/,
      );
      expect(arquivo).not.toMatch(/latin-ext|cyrillic|greek|vietnamese/);
    }
  });

  it("fica dentro do orçamento de 130 KB no primeiro carregamento", () => {
    const bytes = arquivos.reduce(
      (total, arquivo) => total + statSync(join(estilosDir, arquivo)).size,
      0,
    );
    expect(bytes).toBeLessThanOrEqual(130 * 1024);
  });

  it("declara fallbacks métricos para as três famílias", () => {
    for (const fallback of [
      "Grotesca Fallback",
      "Serifa Fallback",
      "Mono Fallback",
    ]) {
      const bloco = new RegExp(
        `@font-face\\s*{[^}]*"${fallback}"[^}]*}`,
        "s",
      ).exec(fontesCss)?.[0];
      if (!bloco) throw new Error(`Fallback ${fallback} ausente`);
      expect(bloco).toMatch(/size-adjust:\s*[\d.]+%/);
      expect(bloco).toMatch(/ascent-override:\s*[\d.]+%/);
      expect(bloco).toMatch(/descent-override:\s*[\d.]+%/);
    }
  });

  it("não declara família de display nem eixo óptico; a Manrope é a assinatura", () => {
    expect(fontesCss).not.toMatch(/Fraunces|Marca Fallback/);
    expect(tokens.has("fonte-marca")).toBe(true);
    expect(tokens.has("opsz-marca")).toBe(false);
    expect(tokens.has("fonte-display")).toBe(false);
    expect(tokens.has("opsz-display")).toBe(false);
  });

  it("não faz requisição a CDN de fontes", () => {
    for (const css of [fontesCss, baseCss, tokensCss, globalCss]) {
      expect(css).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    }
  });

  it("usa a grotesca no H1 e a Manrope no nome da marca, sem eixo óptico", () => {
    const titulo = /\.home-titulo\s*\{([^}]*)\}/s.exec(globalCss)?.[1] ?? "";
    expect(titulo).toContain("font-family: var(--fonte-interface)");
    expect(titulo).not.toContain("font-variation-settings");
    const marca = /\.marca-nome\s*\{([^}]*)\}/s.exec(globalCss)?.[1] ?? "";
    expect(marca).toContain("font-family: var(--fonte-marca)");
    expect(marca).not.toContain("font-variation-settings");
    expect(marca).toContain("font-size: 1.25rem");
    expect(valor("fonte-marca")).toContain("Manrope");
  });
});

describe("documento normativo", () => {
  it("o DESIGN.md documenta as cores de campo e marfim com os valores do tokens.css", () => {
    const chaves: Array<[string, string]> = [
      ["ink", "tinta"],
      ["chalk", "giz"],
      ["paper", "papel"],
      ["focus", "foco"],
      ["deep", "profundo"],
      ["deep-2", "profundo-2"],
      ["breeze", "brisa"],
      ["ivory", "marfim"],
    ];
    for (const [chave, token] of chaves) {
      const documentado = new RegExp(
        `^\\s{2}${chave}:\\s*"(#[0-9a-f]{6})"\\s*$`,
        "im",
      ).exec(designMd)?.[1];
      expect(documentado, `DESIGN.md sem a cor ${chave}`).toBeTruthy();
      expect(documentado?.toLowerCase(), `DESIGN.md:${chave}`).toBe(
        valor(token).toLowerCase(),
      );
    }
  });

  it("o DESIGN.md registra o raio do painel e a ausência do --sol", () => {
    const documentado = /^\s{2}lg:\s*"(14px)"\s*$/m.exec(designMd)?.[1];
    expect(documentado).toBe(valor("raio-lg"));
    expect(designMd).not.toMatch(/--sol\b/);
    expect(tokens.has("sol")).toBe(false);
  });

  it("o DESIGN.md registra a grotesca no display e a Manrope como assinatura própria", () => {
    expect(designMd).not.toMatch(/Fraunces/);
    expect(designMd).toMatch(/130\s*KB/);
    expect(designMd).toMatch(/\| Display da home \| Grotesca \|/);
    expect(tokens.has("fonte-display")).toBe(false);
    expect(tokens.has("fonte-marca")).toBe(true);
    expect(designMd).toContain("Manrope");
  });

  it("o DESIGN.md descreve a assinatura da marca com os mesmos valores do CSS", () => {
    const bloco =
      /^ {2}brand:\s*([\s\S]*?)^ {2}[\w-]+:/m.exec(designMd)?.[1] ?? "";
    expect(bloco).toContain("Manrope");
    expect(bloco).toContain('fontSize: "1.25rem"');
    expect(bloco).toContain("fontWeight: 700");
    expect(bloco).toContain("lineHeight: 1.1");
    expect(bloco).toContain('letterSpacing: "-0.01em"');

    const marca = /\.marca-nome\s*\{([^}]*)\}/s.exec(globalCss)?.[1] ?? "";
    expect(marca).toContain("font-size: 1.25rem");
    expect(marca).toContain("font-weight: var(--peso-forte)");
    expect(marca).toContain("line-height: 1.1");
    expect(marca).toContain("letter-spacing: var(--tracking-apertado)");
    expect(valor("peso-forte")).toBe("700");
  });
});

describe("reset e base", () => {
  it("importa os três módulos antes das regras de componente", () => {
    const imports = globalCss.indexOf('@import "./base.css"');
    expect(globalCss.indexOf('@import "./tokens.css"')).toBe(0);
    expect(globalCss.indexOf('@import "./fontes.css"')).toBeLessThan(imports);
    expect(globalCss.indexOf("header,")).toBeGreaterThan(imports);
  });

  it("cobre box-sizing, mídia responsiva e a tipografia de corpo", () => {
    expect(baseCss).toMatch(/\*,\s*\*::before,\s*\*::after\s*{/);
    expect(baseCss).toMatch(/box-sizing:\s*border-box/);
    expect(baseCss).toMatch(/img,[\s\S]*max-width:\s*100%/);
    expect(baseCss).toMatch(
      /body\s*{[\s\S]*font-family:\s*var\(--fonte-leitura\)/,
    );
    expect(baseCss).toMatch(
      /h1,\s*h2,[\s\S]*font-family:\s*var\(--fonte-interface\)/,
    );
    expect(baseCss).toMatch(/::selection\s*{/);
  });

  it("pinta a seleção com o ciano lavado e a tinta, não com o ciano cheio", () => {
    const bloco = /::selection\s*{[^}]*}/.exec(baseCss)?.[0];
    expect(bloco).toContain(
      "background: color-mix(in srgb, var(--brisa) 28%, var(--giz))",
    );
    expect(bloco).toContain("color: var(--tinta)");
    expect(bloco).not.toContain("background: var(--brisa)");
  });

  it("não usa a serifa em navegação, tabela nem campo", () => {
    const bloco =
      /nav,\s*label,[\s\S]*?font-family:\s*var\(--fonte-interface\);/.exec(
        baseCss,
      );
    expect(bloco?.[0]).toContain("table");
    expect(bloco?.[0]).toContain("input");
  });

  it("mostra foco de 2 px ciano com afastamento e âncoras sob a barra", () => {
    expect(baseCss).toMatch(
      /:focus-visible\s*{[\s\S]*outline:\s*2px solid var\(--foco\)[\s\S]*outline-offset:\s*2px/,
    );
    expect(baseCss).toMatch(/scroll-margin-top:\s*calc\(/);
    expect(baseCss).toContain('[data-superficie="escura"] :focus-visible');
    expect(baseCss).not.toMatch(/footer\s*:focus-visible/);
    expect(globalCss).toMatch(
      /\.site-footer a:focus-visible\s*\{[\s\S]*outline:\s*2px solid var\(--foco-sobre-escuro\)[\s\S]*outline-offset:\s*2px/,
    );
  });

  it("desliga movimento e preserva bordas no alto contraste", () => {
    expect(baseCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration:\s*0\.01ms !important/,
    );
    expect(baseCss).toMatch(
      /@media \(forced-colors: active\)[\s\S]*outline:\s*2px solid CanvasText/,
    );
  });
});
