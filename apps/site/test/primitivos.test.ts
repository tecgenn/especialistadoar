import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  caminhosDoIcone,
  ICONES,
  type NomeDeIcone,
} from "../src/lib/icones.ts";
import {
  etiquetaDaClasse,
  idDaAjuda,
  idDoErro,
  idsDaDescricao,
} from "../src/lib/primitivos.ts";

const raiz = process.cwd();
const primitivosDir = join(raiz, "apps/site/src/components/primitivos");
const primitivosCss = readFileSync(
  join(raiz, "apps/site/src/styles/primitivos.css"),
  "utf8",
);
const globalCss = readFileSync(
  join(raiz, "apps/site/src/styles/global.css"),
  "utf8",
);

/** O bloco `{ … }` de um seletor simples, com o seletor que fecha nele. */
function bloco(css: string, seletor: string): string {
  const inicio = css.indexOf(`${seletor} {`);
  if (inicio === -1) throw new Error(`Seletor ausente: ${seletor}`);
  const fim = css.indexOf("}", inicio);
  return css.slice(inicio, fim + 1);
}

describe("etiqueta de Classe", () => {
  it("mostra a letra quando todas as Variantes têm a mesma Classe", () => {
    expect(etiquetaDaClasse(["A", "A", "A"])).toEqual({
      texto: "A",
      pior: "A",
      explicacao: "Classe energética A, declarada pelo INMETRO.",
    });
  });

  it("mostra a faixa da melhor à pior e usa o tom da pior", () => {
    expect(etiquetaDaClasse(["C", "A", "B"])).toEqual({
      texto: "A – C",
      pior: "C",
      explicacao: "Classes energéticas A a C entre as Variantes; a pior é C.",
    });
  });

  it("ignora a ordem, repetições e valores em branco", () => {
    expect(etiquetaDaClasse([" F ", "A", "", "A"])?.texto).toBe("A – F");
    expect(etiquetaDaClasse(["F", ""])?.pior).toBe("F");
  });

  it("sem Classe não há etiqueta", () => {
    expect(etiquetaDaClasse([])).toBeNull();
    expect(etiquetaDaClasse(["", "  "])).toBeNull();
  });

  it("recusa uma Classe fora de A–F em vez de inventar um tom", () => {
    expect(() => etiquetaDaClasse(["A", "G"])).toThrow(
      /Classe energética desconhecida/,
    );
  });
});

describe("descrições do campo", () => {
  it("associa ajuda e erro na ordem de leitura", () => {
    expect(idsDaDescricao("modelo", { ajuda: true, erro: true })).toBe(
      "modelo-ajuda modelo-erro",
    );
    expect(idsDaDescricao("modelo", { ajuda: true })).toBe("modelo-ajuda");
    expect(idsDaDescricao("modelo", { erro: true })).toBe("modelo-erro");
  });

  it("sem ajuda nem erro, o atributo não existe", () => {
    expect(idsDaDescricao("modelo", {})).toBeUndefined();
    expect(idDaAjuda("modelo")).toBe("modelo-ajuda");
    expect(idDoErro("modelo")).toBe("modelo-erro");
  });
});

describe("ícones", () => {
  it("resolve cada ícone em caminhos de <path>", () => {
    for (const nome of Object.keys(ICONES) as NomeDeIcone[]) {
      const caminhos = caminhosDoIcone(nome);
      expect(caminhos.length, nome).toBeGreaterThan(0);
      for (const caminho of caminhos) {
        expect(caminho, nome).toMatch(/^[Mm]/);
      }
    }
  });

  it("inclui os ícones de seção e de controle do ticket 102", () => {
    for (const nome of [
      "ar-condicionado",
      "analise",
      "perguntas",
      "camadas",
      "sol",
    ] as const) {
      expect(nome in ICONES, nome).toBe(true);
      expect(caminhosDoIcone(nome).length, nome).toBeGreaterThan(0);
    }
  });

  it("inclui os ícones de ambiente, sol e equipamentos do ticket 135", () => {
    for (const nome of [
      "quarto",
      "sala",
      "escritorio",
      "cozinha",
      "comercio",
      "integrado",
      "sem-sol",
      "manha",
      "tarde",
      "eletronicos",
    ] as const) {
      expect(nome in ICONES, nome).toBe(true);
      expect(caminhosDoIcone(nome).length, nome).toBeGreaterThan(0);
    }
  });

  it("desenha janela como moldura com caixilhos e peitoril, não como quadriculado", () => {
    const caminhos = caminhosDoIcone("janela");
    expect(caminhos.join(" ")).toContain("M2 21h20");
    expect(caminhos.join(" ")).not.toBe("M4 4h16v16H4z M12 4v16 M4 12h16");
  });

  it("desenha o cadeado de traço do rodapé (ticket 156)", () => {
    const caminhos = caminhosDoIcone("cadeado");
    expect(caminhos).toHaveLength(2);
    expect(caminhos.join(" ")).toContain("M7 11h10");
    expect(caminhos.join(" ")).toContain("M8 11V7a4 4 0 0 1 8 0v4");
  });

  it("falha o build para um nome que não existe", () => {
    expect(() => caminhosDoIcone("estrela")).toThrow(/Ícone desconhecido/);
  });
});

describe("CSS dos primitivos", () => {
  it("entra no ponto único de entrada, depois da base", () => {
    expect(globalCss).toContain('@import "./primitivos.css";');
    expect(globalCss.indexOf('@import "./primitivos.css";')).toBeGreaterThan(
      globalCss.indexOf('@import "./base.css";'),
    );
  });

  it("dá 44 px e raio de 2 px ao botão, sem sombra em repouso", () => {
    const base = bloco(primitivosCss, ".botao");
    expect(base).toContain("min-height: 44px");
    expect(base).toContain("border-radius: var(--raio-xs)");
    expect(base).not.toMatch(/box-shadow:/);
    expect(primitivosCss).not.toContain("999px");
  });

  it("define as três variantes com estados de hover, ativo e desabilitado", () => {
    expect(primitivosCss).toContain(".botao-primario:hover");
    expect(primitivosCss).toContain(".botao-secundario:hover");
    expect(primitivosCss).toContain(".botao-texto:hover");
    expect(primitivosCss).toContain(".botao-primario:active");
    expect(primitivosCss).toContain(".botao:disabled,");
    expect(primitivosCss).toContain("opacity: 0.45");
  });

  it("aplica o Unificado 3: hover/foco azul-gelo com borda de 2 px sem mudar o tamanho", () => {
    const hover = primitivosCss.slice(
      primitivosCss.indexOf(".botao-primario:hover"),
      primitivosCss.indexOf(".botao-secundario {"),
    );
    expect(hover).toContain("border-color: var(--selecao-borda)");
    expect(hover).toContain("background: var(--selecao-fundo)");
    expect(hover).toContain("box-shadow: inset 0 0 0 1px var(--selecao-borda)");
    expect(hover).toContain("color: var(--brisa-tinta)");

    const ativo = bloco(primitivosCss, ".botao-primario:active");
    expect(ativo).toContain("background: var(--selecao-ativa)");
    expect(ativo).toContain("border-color: var(--selecao-borda)");
    expect(ativo).toContain("color: var(--brisa-tinta)");

    const secundarioHover = primitivosCss.slice(
      primitivosCss.indexOf(".botao-secundario:hover"),
      primitivosCss.indexOf(".botao-texto {"),
    );
    expect(secundarioHover).toContain("background: var(--selecao-hover)");
    expect(secundarioHover).toContain("border-color: var(--selecao-borda)");
    expect(secundarioHover).toContain("color: var(--brisa-tinta)");

    const secundarioAtivo = bloco(primitivosCss, ".botao-secundario:active");
    expect(secundarioAtivo).toContain("background: var(--selecao-fundo)");
    expect(secundarioAtivo).toContain("border-color: var(--selecao-borda)");
    expect(secundarioAtivo).toContain("color: var(--brisa-tinta)");
  });

  it("respeita prefers-reduced-motion no deslocamento do clique", () => {
    const guarda = primitivosCss.slice(
      primitivosCss.indexOf("@media (prefers-reduced-motion: no-preference)"),
    );
    expect(guarda).toContain(".botao-primario:active");
    expect(guarda).toContain("transform: translateY(1px)");
  });

  it("dá 44 px ao campo e à seta desenhada, com foco ciano", () => {
    expect(bloco(primitivosCss, ".campo-entrada")).toContain(
      "min-height: 44px",
    );
    expect(primitivosCss).toContain("appearance: none");
    expect(bloco(primitivosCss, ".campo-entrada:focus-visible")).toContain(
      "outline: 2px solid var(--foco)",
    );
    expect(bloco(primitivosCss, ".campo-seta")).toContain(
      "pointer-events: none",
    );
  });

  it("marca o erro com a cor da Classe F e mensagem visível", () => {
    expect(
      bloco(primitivosCss, '.campo[data-estado="erro"] .campo-entrada'),
    ).toContain("border-color: var(--classe-f)");
    expect(bloco(primitivosCss, ".campo-erro")).toContain(
      "color: var(--classe-f-forte)",
    );
  });

  it("mantém o × do chip com alvo de 44 px e o chip sem pill", () => {
    const remover = bloco(primitivosCss, ".chip-remover");
    expect(remover).toContain("width: 44px");
    expect(remover).toContain("height: 44px");
    expect(bloco(primitivosCss, ".chip")).toContain(
      "border-radius: var(--raio-xs)",
    );
    const selecionado = bloco(primitivosCss, '.chip[aria-pressed="true"]');
    expect(selecionado).toContain("border: 2px solid var(--selecao-borda)");
    expect(selecionado).toContain("background: var(--selecao-fundo)");
    expect(selecionado).toContain("color: var(--brisa-tinta)");
    expect(selecionado).toContain("font-weight: var(--peso-semi)");
    const selecionadoHover = bloco(
      primitivosCss,
      '.chip[aria-pressed="true"]:hover',
    );
    expect(selecionadoHover).toContain("background: var(--selecao-fundo)");
    expect(selecionadoHover).toContain("color: var(--brisa-tinta)");
  });

  it("decide fundo, borda e letra da Classe num só lugar", () => {
    const etiqueta = bloco(primitivosCss, ".etiqueta-classe");
    expect(etiqueta).toContain("border: 2px solid var(--cor-classe-forte");
    expect(etiqueta).toContain("background: var(--cor-classe-lavado");
    expect(etiqueta).toContain("color: var(--cor-texto-classe");

    for (const classe of ["A", "B", "C", "D", "E", "F"]) {
      const c = classe.toLowerCase();
      const regra = bloco(primitivosCss, `[data-classe="${classe}"]`);
      expect(regra, `Classe ${classe}`).toContain(
        `--cor-classe: var(--classe-${c})`,
      );
      expect(regra, `Classe ${classe}`).toContain(
        `--cor-classe-lavado: var(--classe-${c}-lavado)`,
      );
      expect(regra, `Classe ${classe}`).toContain(
        `--cor-classe-forte: var(--classe-${c}-forte)`,
      );
      expect(regra, `Classe ${classe}`).toContain(
        "--cor-texto-classe: var(--cor-classe-forte)",
      );
    }

    const chip = bloco(
      globalCss,
      '.consulta .classes-chips button[aria-pressed="true"][data-classe]',
    );
    expect(chip).toContain("background: var(--cor-classe-lavado");
    expect(chip).toContain("border-color: var(--cor-classe-forte");
    expect(chip).toContain("color: var(--cor-texto-classe");
    expect(chip).not.toContain("color: var(--giz)");
    expect(globalCss).not.toMatch(
      /\.classes-chips button\[aria-pressed="true"\]\[data-classe="[A-F]"\]/,
    );
  });

  it("faz a leitura de dado sem caixa e a régua com hairline", () => {
    const leitura = bloco(primitivosCss, ".leitura");
    expect(leitura).toContain("border-top: 1px solid var(--linha)");
    expect(leitura).not.toContain("background");
    expect(leitura).not.toContain("box-shadow");
    expect(bloco(primitivosCss, ".regua-secao")).toContain(
      "border-top: 1px solid var(--linha)",
    );
  });

  it("dá ao cabeçalho de seção um ícone de 32 px em tile hairline", () => {
    const tile = bloco(primitivosCss, ".cabecalho-secao-icone");
    expect(tile).toContain("width: 32px");
    expect(tile).toContain("height: 32px");
    expect(tile).toContain("border: 1px solid var(--linha)");
    expect(tile).toContain("background: var(--giz)");
    expect(tile).toContain("color: var(--azul-frio-texto)");
    const fonte = readFileSync(
      join(primitivosDir, "CabecalhoDeSecao.astro"),
      "utf8",
    );
    expect(fonte).toContain("<Icone nome={icone} tamanho={20} />");
    expect(fonte).toContain("<h2 id={id}");
    expect(fonte).toContain('<slot name="acoes" />');
  });

  it("esconde o texto de leitor de tela sem removê-lo da árvore", () => {
    expect(bloco(primitivosCss, ".apenas-leitor")).toContain("clip-path");
  });
});

describe("primitivos sem JavaScript de cliente", () => {
  const arquivos = readdirSync(primitivosDir).filter((nome) =>
    nome.endsWith(".astro"),
  );

  it("todo primitivo é um componente Astro", () => {
    expect(arquivos.length).toBeGreaterThanOrEqual(12);
  });

  it("nenhum primitivo hidrata, importa cliente ou injeta <script>", () => {
    for (const arquivo of arquivos) {
      const fonte = readFileSync(join(primitivosDir, arquivo), "utf8");
      expect(fonte, arquivo).not.toMatch(/client:/);
      expect(fonte, arquivo).not.toMatch(/<script/);
      expect(fonte, arquivo).not.toMatch(/from "react"/);
    }
  });
});
