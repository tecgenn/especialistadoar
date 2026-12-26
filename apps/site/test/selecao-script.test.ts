import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AmbienteSelecao, DiarioWizard } from "../scripts/selecao.ts";
import {
  alternarMarcado,
  aparelhosElegiveis,
  executarAtualizacaoBase,
  finalizarNovaAnalise,
  interpretarRespostaDePastaDeImagens,
  lerFrontmatter,
  montarResumo,
  prepararNovaAnalise,
  type ResumoDoBuild,
  renderizarMenuPrincipal,
  respostaDeLimpeza,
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
      "Aparelhos em destaque — até 4 Aparelhos por capacidade (home e Assistente)",
    );
    expect(menu).toContain("Catálogo — até 4 Aparelhos");
    expect(menu).toContain("Ofertas");
    expect(menu).toContain("Sair");
    expect(menu).not.toContain("1. Links quebrados");
    expect(menu).not.toContain("Análises sem Oferta");
    // Ticket 124: a Nova Análise entra antes de Sair, sem mover as demais.
    expect(menu).toContain(
      "Nova Análise — cria a Análise e a Oferta em local/ com briefing e checklist",
    );
    expect(menu.indexOf("Nova Análise")).toBeLessThan(menu.indexOf("Sair"));
    expect(menu.indexOf("Ofertas")).toBeLessThan(menu.indexOf("Nova Análise"));
    // Excluir Análise fecha a lista, depois de Nova Análise e antes de Sair.
    expect(menu).toContain(
      "Excluir Análise — remove a Análise e a Oferta; no fim pergunta se apaga as imagens",
    );
    expect(menu.indexOf("Nova Análise")).toBeLessThan(
      menu.indexOf("Excluir Análise"),
    );
    expect(menu.indexOf("Excluir Análise")).toBeLessThan(menu.indexOf("Sair"));
    // Atualizar base fecha a lista, depois de Excluir Análise e antes de Sair.
    expect(menu).toContain(
      "Atualizar base de aparelhos (.csv) — guia a nova exportação do INMETRO: snapshot, build e relatório",
    );
    expect(menu.indexOf("Excluir Análise")).toBeLessThan(
      menu.indexOf("Atualizar base de aparelhos (.csv)"),
    );
    expect(menu.indexOf("Atualizar base de aparelhos (.csv)")).toBeLessThan(
      menu.indexOf("Sair"),
    );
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
    expect(alternarMarcado(["a", "b", "c", "d"], "e", 4)).toEqual({
      marcados: ["a", "b", "c", "d"],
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

describe("wizard da Nova Análise (ticket 124)", () => {
  /** Um diário com respostas injetadas, na ordem em que o wizard perguntar. */
  function diarioDe(
    respostas: (string | null)[],
    aoPausar?: () => void,
  ): {
    diario: DiarioWizard;
    perguntas: string[];
    avisos: string[];
    informes: string[];
    pausas: string[];
  } {
    const fila = [...respostas];
    const perguntas: string[] = [];
    const avisos: string[] = [];
    const informes: string[] = [];
    const pausas: string[] = [];
    return {
      diario: {
        perguntar: async (mensagem, atual) => {
          perguntas.push(
            atual === undefined ? mensagem : `${mensagem} [${atual}]`,
          );
          return fila.length === 0 ? null : (fila.shift() ?? null);
        },
        pausar: async (mensagem) => {
          pausas.push(mensagem);
          aoPausar?.();
        },
        avisar: (mensagem) => avisos.push(mensagem),
        informar: (mensagem) => informes.push(mensagem),
      },
      perguntas,
      avisos,
      informes,
      pausas,
    };
  }

  const ambienteLimpo: AmbienteSelecao = {
    ...ambiente,
    analises: [],
    ofertas: [],
  };

  const PROMPT_ABERTURA =
    "Foto realista de produto da unidade interna branca do split na parede de uma sala clara, vista frontal levemente elevada, composição centralizada, iluminação difusa suave, fundo neutro desfocado, fidelidade ao aparelho real, sem texto, sem logotipo inventado e sem marca-d'água; proporção 3:2, resolução ideal 1800×1200 px, arquivo WebP.";
  const PROMPT_FIGURA =
    "Close fotográfico no painel frontal do split com as aletas abertas e o fluxo de ar visível saindo dos microfuros, composição diagonal limpa, iluminação de estúdio, fundo claro neutro desfocado, visual fotorrealista fiel ao produto real, sem texto, sem logotipo inventado e sem marca-d'água; proporção 4:3, resolução ideal 1600×1200 px, arquivo WebP.";

  function corpoDeFixture(secaoFigura = "Vale a pena?"): string {
    return [
      `## ${secaoFigura}`,
      "",
      "Vale para quem tem 220 V no ponto e procura um split de ciclo frio para o quarto.",
      "",
      "{{imagem:fluxo-de-ar.webp}}",
      "",
      "{{oferta}}",
      "",
      "## O que os dados mostram",
      "",
      "O IDRS é 7,00 e a Classe é A no registro do INMETRO.",
      "",
      "## Consumo em números",
      "",
      "O consumo anual do INMETRO permite comparar o gasto com outros modelos da mesma capacidade.",
      "",
      "## Perguntas rápidas",
      "",
      "### O aparelho é silencioso?",
      "",
      "A evaporadora é declarada em 40 dBA no máximo, segundo o catálogo do fabricante.",
      "",
      "## Veredito",
      "",
      "Faz sentido para quem tem 220 V no ponto e aceita ciclo frio.",
      "",
      "Fontes: página oficial da fabricante consultada em 09/12/2026 e registro INMETRO 000000/0000.",
    ].join("\n");
  }

  function pastaDeDossie(sobrescrever: Record<string, unknown> = {}): string {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-124-"));
    writeFileSync(
      join(pasta, "dossie.json"),
      JSON.stringify(
        {
          aparelhoId: A,
          slug: "marca-modelo-12000-analise",
          descricao: "Análise com os dados do INMETRO.",
          data: "2026-12-09",
          imagem: "abertura.webp",
          imagemAlt: "Unidade interna branca do split, vista de frente",
          imagens: [
            {
              arquivo: "abertura.webp",
              secao: "Abertura",
              alt: "Unidade interna branca do split, vista de frente",
              prompt: PROMPT_ABERTURA,
            },
          ],
          ...sobrescrever,
        },
        null,
        2,
      ),
    );
    writeFileSync(
      join(pasta, "corpo.md"),
      corpoDeFixture().replace("\n\n{{imagem:fluxo-de-ar.webp}}", ""),
    );
    writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
    return pasta;
  }

  it("guia o campo que falta e a loja, sem gravar nem tocar na rede", async () => {
    const buscar = vi.spyOn(globalThis, "fetch");
    const pasta = pastaDeDossie();
    const analisesAntes = readdirSync("apps/site/src/content/analises").sort();
    const ofertasAntes = readFileSync("apps/site/ofertas.json", "utf8");
    const { diario, perguntas, informes } = diarioDe([
      "", // loja: mantém a Amazon que a URL revelou
      "", // data: mantém 2026-12-09 do dossiê
      "Marca Modelo 12.000 BTUs: o que muda no dia a dia", // titulo, o campo que faltava
    ]);

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );

    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    expect(resultado.pacote.frontmatter.titulo).toBe(
      "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
    );
    expect(resultado.pacote.oferta).toMatchObject({
      aparelhoId: A,
      loja: "Amazon",
    });
    expect(resultado.pasta).toBe(pasta);
    expect(perguntas[0]).toContain("Loja (Mercado Livre ou Amazon) [Amazon]");
    expect(informes[0]).toContain("Aparelho: MARCA MODELO A");
    expect(informes.join("\n")).toContain("Falta `titulo` no dossie.json.");

    // Nada é gravado na preparação e nenhuma chamada de rede acontece.
    expect(readdirSync("apps/site/src/content/analises").sort()).toEqual(
      analisesAntes,
    );
    expect(readFileSync("apps/site/ofertas.json", "utf8")).toBe(ofertasAntes);
    expect(buscar).not.toHaveBeenCalled();
    buscar.mockRestore();
    rmSync(pasta, { recursive: true, force: true });
  });

  it("pergunta a loja quando a URL não a revela", async () => {
    const pasta = pastaDeDossie({
      titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
    });
    const { diario, perguntas } = diarioDe([
      "Amazon", // loja: a URL não diz qual é
      "", // data
    ]);
    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://loja-de-afiliado.example/produto" },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    expect(perguntas[0]).toContain("Loja (Mercado Livre ou Amazon)");
    expect(perguntas[0]).not.toContain("[Amazon]");
    if (resultado.tipo === "pronto") {
      expect(resultado.pacote.oferta.loja).toBe("Amazon");
    }
    rmSync(pasta, { recursive: true, force: true });
  });

  it("em erro de validação oferece corrigir um campo e mantém o que já foi lido", async () => {
    const pasta = pastaDeDossie({
      slug: "Slug Inválido",
      titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
    });
    const { diario, avisos, perguntas } = diarioDe([
      "", // loja
      "", // data
      "slug", // campo a corrigir
      "marca-modelo-12000-analise", // novo valor
    ]);
    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );
    expect(avisos[0]).toContain("`slug`");
    expect(perguntas[2]).toContain("Corrigir um campo?");
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo === "pronto") {
      expect(resultado.pacote.frontmatter.slug).toBe(
        "marca-modelo-12000-analise",
      );
      expect(resultado.ofertas).toHaveLength(1);
    }
    rmSync(pasta, { recursive: true, force: true });
  });

  it("cancela sem gravar e devolve o erro do Aparelho inexistente", async () => {
    const pasta = pastaDeDossie();
    const cancelada = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diarioDe([null]).diario,
    );
    expect(cancelada).toEqual({ tipo: "cancelado" });

    rmSync(pasta, { recursive: true, force: true });

    const outra = pastaDeDossie({ aparelhoId: "ap-ffffffffffff" });
    const inexistente = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta: outra, url: "https://amzn.to/45abcde" },
      diarioDe([]).diario,
    );
    rmSync(outra, { recursive: true, force: true });
    expect(inexistente).toMatchObject({ tipo: "erro" });
    if (inexistente.tipo === "erro") {
      expect(inexistente.mensagem).toContain("não existe na base publicada");
    }
  });

  it("fluxo com briefing, pausa, checklist com p, título bloqueado e limpeza padrão não", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-152-"));
    // Ainda não há dossie.json nem corpo.md: o wizard grava o briefing e pausa.
    writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
    writeFileSync(join(pasta, "fluxo-de-ar.webp"), "RIFF\u0000WEBP");
    writeFileSync(
      join(pasta, "dossie.json"),
      JSON.stringify(
        {
          aparelhoId: A,
          slug: "marca-modelo-12000-analise",
          titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
          descricao: "Análise com os dados do INMETRO.",
          data: "2026-12-09",
          imagem: "abertura.webp",
          imagemAlt: "Unidade interna branca do split, vista de frente",
          imagens: [
            {
              arquivo: "abertura.webp",
              secao: "Abertura",
              alt: "Unidade interna branca do split, vista de frente",
              prompt: PROMPT_ABERTURA,
            },
            {
              arquivo: "fluxo-de-ar.webp",
              secao: "Vale a pena?",
              alt: "Saídas de ar do painel do split",
              legenda: "O ar sai por microfuros do painel.",
              prompt: PROMPT_FIGURA,
            },
          ],
        },
        null,
        2,
      ),
    );
    writeFileSync(join(pasta, "corpo.md"), corpoDeFixture());

    const { diario } = diarioDe([
      "", // loja (mantém a sugerida pela URL)
      "", // data (mantém a do dossiê)
    ]);

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    // Já tem dossie.json e corpo.md: o briefing não deve ser gravado.
    expect(existsSync(join(pasta, "briefing.md"))).toBe(false);
    rmSync(pasta, { recursive: true, force: true });
  });

  it("checklist: imagem presente segue sem perguntar para pular", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-152-checklist-"));
    writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
    writeFileSync(join(pasta, "fluxo-de-ar.webp"), "RIFF\u0000WEBP");
    writeFileSync(
      join(pasta, "dossie.json"),
      JSON.stringify(
        {
          aparelhoId: A,
          slug: "marca-modelo-12000-analise",
          titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
          descricao: "Análise com os dados do INMETRO.",
          data: "2026-12-09",
          imagem: "abertura.webp",
          imagemAlt: "Unidade interna branca do split, vista de frente",
          imagens: [
            {
              arquivo: "abertura.webp",
              secao: "Abertura",
              alt: "Unidade interna branca do split, vista de frente",
              prompt: PROMPT_ABERTURA,
            },
            {
              arquivo: "fluxo-de-ar.webp",
              secao: "Vale a pena?",
              alt: "Saídas de ar do painel do split",
              legenda: "O ar sai por microfuros do painel.",
              prompt: PROMPT_FIGURA,
            },
          ],
        },
        null,
        2,
      ),
    );
    writeFileSync(join(pasta, "corpo.md"), corpoDeFixture());

    const { diario } = diarioDe([
      "", // loja (mantém a sugerida pela URL)
      "", // data (mantém a do dossiê)
    ]);

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    rmSync(pasta, { recursive: true, force: true });
  });

  it("título com terminação repetida é bloqueado na pré-validação", async () => {
    const pasta = pastaDeDossie({
      titulo: "Outro Split 9.000 BTUs: Vale a Pena!", // termina em "vale a pena"
    });
    const { diario, avisos } = diarioDe([
      "", // loja (mantém a sugerida pela URL)
      "", // data (mantém a do dossiê)
      "", // cancela a oferta de corrigir um campo
    ]);

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );

    // O título bloqueado é detectado na pré-validação; o wizard oferece corrigir,
    // mas sem mais respostas cancela. O aviso nomeia o conflito.
    expect(resultado.tipo).toBe("cancelado");
    expect(avisos.join("\n")).toContain(
      "LG Dual Inverter AI Voice 9.000 BTUs: vale a pena?",
    );
    rmSync(pasta, { recursive: true, force: true });
  });

  it("fluxo com briefing: pergunta links de pesquisa e afiliado separados, grava e segue após o agente gerar os arquivos", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-162-briefing-"));
    const { diario, perguntas, pausas, informes } = diarioDe(
      [
        "www.samsung.com.br/aparelholink , www.mercadolivre.com.br/aparelholink", // links do produto para a pesquisa
        "www.mercadolivre.com.br/afiliadoid/123", // link de afiliado (diferente do link da loja)
        "", // loja: mantém a sugerida pela URL do afiliado
        "", // data: mantém a do dossiê
      ],
      () => {
        writeFileSync(
          join(pasta, "dossie.json"),
          JSON.stringify(
            {
              aparelhoId: A,
              slug: "marca-modelo-12000-analise",
              titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
              descricao: "Análise com os dados do INMETRO.",
              data: "2026-12-09",
              imagem: "abertura.webp",
              imagemAlt: "Unidade interna branca do split, vista de frente",
              imagens: [
                {
                  arquivo: "abertura.webp",
                  secao: "Abertura",
                  alt: "Unidade interna branca do split, vista de frente",
                  prompt: PROMPT_ABERTURA,
                },
              ],
            },
            null,
            2,
          ),
        );
        writeFileSync(
          join(pasta, "corpo.md"),
          corpoDeFixture().replace("\n\n{{imagem:fluxo-de-ar.webp}}", ""),
        );
        writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
      },
    );

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, pastaLocal: pasta },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    expect(perguntas[0]).toContain("Links do produto para a pesquisa");
    expect(perguntas[0]).toContain("vírgula ou ponto e vírgula");
    expect(perguntas[0]).toContain("com ou sem https://");
    expect(perguntas[1]).toContain("Link de afiliado");
    expect(perguntas[1]).toContain("diferente do link da loja");
    expect(pausas).toHaveLength(1);
    expect(pausas[0]).toContain("dossie.json");
    const briefing = readFileSync(join(pasta, "briefing.md"), "utf8");
    expect(briefing).toContain("- https://www.samsung.com.br/aparelholink");
    expect(briefing).toContain(
      "- https://www.mercadolivre.com.br/aparelholink",
    );
    expect(briefing).toContain(
      "- Link de afiliado (Mercado Livre): https://www.mercadolivre.com.br/afiliadoid/123",
    );
    expect(briefing).toContain("Orientação para o agente");
    expect(briefing).toContain("{{oferta}}");
    expect(informes.join("\n")).toContain("Briefing gravado");
    expect(existsSync(join(pasta, ".gitkeep"))).toBe(true);
    expect(resultado.pacote.oferta).toMatchObject({
      loja: "Mercado Livre",
      url: "https://www.mercadolivre.com.br/afiliadoid/123",
    });
    rmSync(pasta, { recursive: true, force: true });
  });

  it("briefing: link de loja entre os links de pesquisa não vira a Oferta; o afiliado é o informado", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-163-sem-reconhecimento-"));
    const { diario, perguntas } = diarioDe(
      [
        "https://www.amazon.com.br/dp/B0GQJP852H, https://loja-qualquer.com.br/p", // links do produto (um deles é da Amazon, mas é pesquisa)
        "https://www.mercadolivre.com.br/afiliado/xyz", // link de afiliado informado na pergunta própria
        "", // loja: mantém a sugerida pela URL do afiliado
        "", // data: mantém a do dossiê
      ],
      () => {
        writeFileSync(
          join(pasta, "dossie.json"),
          JSON.stringify(
            {
              aparelhoId: A,
              slug: "marca-modelo-12000-analise",
              titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
              descricao: "Análise com os dados do INMETRO.",
              data: "2026-12-09",
              imagem: "abertura.webp",
              imagemAlt: "Unidade interna branca do split, vista de frente",
              imagens: [
                {
                  arquivo: "abertura.webp",
                  secao: "Abertura",
                  alt: "Unidade interna branca do split, vista de frente",
                  prompt: PROMPT_ABERTURA,
                },
              ],
            },
            null,
            2,
          ),
        );
        writeFileSync(
          join(pasta, "corpo.md"),
          corpoDeFixture().replace("\n\n{{imagem:fluxo-de-ar.webp}}", ""),
        );
        writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
      },
    );

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, pastaLocal: pasta },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    expect(perguntas[1]).toContain("Link de afiliado");
    expect(perguntas[1]).not.toContain("[https://");
    const briefing = readFileSync(join(pasta, "briefing.md"), "utf8");
    expect(briefing).toContain("- https://www.amazon.com.br/dp/B0GQJP852H");
    expect(briefing).toContain("Analise os links a fundo");
    expect(briefing).toContain(
      "- Link de afiliado (Mercado Livre): https://www.mercadolivre.com.br/afiliado/xyz",
    );
    expect(resultado.pacote.oferta).toMatchObject({
      loja: "Mercado Livre",
      url: "https://www.mercadolivre.com.br/afiliado/xyz",
    });
    rmSync(pasta, { recursive: true, force: true });
  });

  it("briefing: link de afiliado vazio sem reconhecido avisa e pergunta de novo", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-162-repedir-"));
    const { diario, avisos } = diarioDe(
      [
        "https://loja-qualquer.com.br/p", // links do produto (nenhum de afiliado)
        "", // link de afiliado: vazio, sem reconhecido
        "www.mercadolivre.com.br/afiliado/xyz", // pergunta de novo
        "", // loja: mantém a sugerida pela URL do afiliado
        "", // data: mantém a do dossiê
      ],
      () => {
        writeFileSync(
          join(pasta, "dossie.json"),
          JSON.stringify(
            {
              aparelhoId: A,
              slug: "marca-modelo-12000-analise",
              titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
              descricao: "Análise com os dados do INMETRO.",
              data: "2026-12-09",
              imagem: "abertura.webp",
              imagemAlt: "Unidade interna branca do split, vista de frente",
              imagens: [
                {
                  arquivo: "abertura.webp",
                  secao: "Abertura",
                  alt: "Unidade interna branca do split, vista de frente",
                  prompt: PROMPT_ABERTURA,
                },
              ],
            },
            null,
            2,
          ),
        );
        writeFileSync(
          join(pasta, "corpo.md"),
          corpoDeFixture().replace("\n\n{{imagem:fluxo-de-ar.webp}}", ""),
        );
        writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
      },
    );

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, pastaLocal: pasta },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    expect(avisos.join("\n")).toContain(
      "O link de afiliado é obrigatório para criar a Oferta",
    );
    const briefing = readFileSync(join(pasta, "briefing.md"), "utf8");
    expect(briefing).toContain("- https://loja-qualquer.com.br/p");
    expect(briefing).toContain(
      "- Link de afiliado (Mercado Livre): https://www.mercadolivre.com.br/afiliado/xyz",
    );
    expect(resultado.pacote.oferta).toMatchObject({
      loja: "Mercado Livre",
      url: "https://www.mercadolivre.com.br/afiliado/xyz",
    });
    rmSync(pasta, { recursive: true, force: true });
  });

  it("checklist: imagem ausente pulada com p sai do MDX, das cópias e não quebra a validação final", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-152-pular-"));
    writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
    writeFileSync(
      join(pasta, "dossie.json"),
      JSON.stringify(
        {
          aparelhoId: A,
          slug: "marca-modelo-12000-analise",
          titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
          descricao: "Análise com os dados do INMETRO.",
          data: "2026-12-09",
          imagem: "abertura.webp",
          imagemAlt: "Unidade interna branca do split, vista de frente",
          imagens: [
            {
              arquivo: "abertura.webp",
              secao: "Abertura",
              alt: "Unidade interna branca do split, vista de frente",
              prompt: PROMPT_ABERTURA,
            },
            {
              arquivo: "imagens/fluxo-de-ar.webp",
              secao: "Vale a pena?",
              alt: "Saídas de ar do painel do split",
              prompt: PROMPT_FIGURA,
            },
          ],
        },
        null,
        2,
      ),
    );
    writeFileSync(join(pasta, "corpo.md"), corpoDeFixture());

    const { diario, avisos, informes } = diarioDe([
      "", // loja (mantém a sugerida pela URL)
      "", // data (mantém a do dossiê)
      "  P  ", // pula a figura do corpo ausente, com espaços e maiúscula
    ]);

    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde" },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    if (resultado.tipo !== "pronto") {
      return;
    }
    expect(informes.join("\n")).toContain(
      "Figura pulada: imagens/fluxo-de-ar.webp",
    );
    expect(resultado.pacote.copias.map((copia) => copia.destino)).toEqual([
      "abertura.webp",
    ]);
    expect(resultado.pacote.figurasNoCorpo).toBe(0);
    expect(resultado.pacote.mdx).not.toContain("fluxo-de-ar.webp");
    expect(resultado.pacote.mdx).not.toContain("{{imagem:");
    expect(resultado.pacote.avisos).toEqual([]);
    expect(avisos).toEqual([]);
    rmSync(pasta, { recursive: true, force: true });
  });

  it("--sim roda sem perguntar na pasta explícita pronta", async () => {
    const pasta = pastaDeDossie({
      titulo: "Marca Modelo 12.000 BTUs: o que muda no dia a dia",
    });
    const { diario, perguntas } = diarioDe([]);
    const resultado = await prepararNovaAnalise(
      ambienteLimpo,
      { pasta, url: "https://amzn.to/45abcde", sim: true },
      diario,
    );
    expect(resultado.tipo).toBe("pronto");
    expect(perguntas).toEqual([]);
    rmSync(pasta, { recursive: true, force: true });
  });

  it("ramo pós-gravação do menu: s apaga o trabalho de local/ e mantém .gitkeep", async () => {
    const pasta = mkdtempSync(join(tmpdir(), "wizard-161-limpeza-"));
    writeFileSync(join(pasta, ".gitkeep"), "");
    writeFileSync(join(pasta, "dossie.json"), "{}");
    writeFileSync(join(pasta, "corpo.md"), "## Seção\n");
    writeFileSync(join(pasta, "briefing.md"), "# briefing\n");
    writeFileSync(join(pasta, "abertura.webp"), "RIFF\u0000WEBP");
    mkdirSync(join(pasta, "imagens"), { recursive: true });
    writeFileSync(join(pasta, "imagens", "x.webp"), "RIFF\u0000WEBP");

    const perguntas: string[] = [];
    const informes: string[] = [];
    const respostas = ["  S  ", ""];
    const resultado = await finalizarNovaAnalise({
      pasta,
      pastaLocal: true,
      perguntar: async (mensagem) => {
        perguntas.push(mensagem);
        return respostas.shift() ?? null;
      },
      informar: (mensagem) => informes.push(mensagem),
    });

    expect(perguntas[0]).toContain("Apagar os arquivos de local/");
    expect(perguntas[1]).toContain("Colocar numa vitrine agora?");
    expect(resultado.limpeza.perguntou).toBe(true);
    expect(resultado.limpeza.removidos).toEqual([
      "abertura.webp",
      "briefing.md",
      "corpo.md",
      "dossie.json",
      "imagens",
    ]);
    expect(readdirSync(pasta)).toEqual([".gitkeep"]);
    expect(resultado.vitrine).toBeNull();
    expect(informes.join("\n")).toContain("apagados");
    expect(informes.join("\n")).toContain(".gitkeep mantido");
    expect(informes.join("\n")).toContain("Vitrine não alterada.");
    rmSync(pasta, { recursive: true, force: true });
  });

  it("ramo pós-gravação: Enter, n e Esc mantêm local/; pasta explícita e --sim não oferecem limpeza", async () => {
    for (const respostaLimpeza of ["", "n", "não", null]) {
      const pasta = mkdtempSync(join(tmpdir(), "wizard-161-manter-"));
      writeFileSync(join(pasta, ".gitkeep"), "");
      writeFileSync(join(pasta, "dossie.json"), "{}");
      writeFileSync(join(pasta, "corpo.md"), "## Seção\n");
      const perguntas: string[] = [];
      const fila: (string | null)[] = [respostaLimpeza, ""];
      const resultado = await finalizarNovaAnalise({
        pasta,
        pastaLocal: true,
        perguntar: async (mensagem) => {
          perguntas.push(mensagem);
          return fila.shift() ?? null;
        },
        informar: () => {},
      });
      expect(perguntas[0]).toContain("Apagar os arquivos de local/");
      expect(resultado.limpeza.removidos).toEqual([]);
      expect(readdirSync(pasta).sort()).toEqual([
        ".gitkeep",
        "corpo.md",
        "dossie.json",
      ]);
      rmSync(pasta, { recursive: true, force: true });
    }

    const explicita = mkdtempSync(join(tmpdir(), "wizard-161-explicita-"));
    writeFileSync(join(explicita, "dossie.json"), "{}");
    const perguntasExplicita: string[] = [];
    const resultadoExplicito = await finalizarNovaAnalise({
      pasta: explicita,
      pastaLocal: false,
      perguntar: async (mensagem) => {
        perguntasExplicita.push(mensagem);
        return "";
      },
      informar: () => {},
    });
    expect(perguntasExplicita).toHaveLength(1);
    expect(perguntasExplicita[0]).toContain("Colocar numa vitrine agora?");
    expect(resultadoExplicito.limpeza).toEqual({
      perguntou: false,
      removidos: [],
    });
    expect(existsSync(join(explicita, "dossie.json"))).toBe(true);
    rmSync(explicita, { recursive: true, force: true });

    const comSim = mkdtempSync(join(tmpdir(), "wizard-161-sim-"));
    writeFileSync(join(comSim, "dossie.json"), "{}");
    const perguntasSim: string[] = [];
    const informesSim: string[] = [];
    const resultadoSim = await finalizarNovaAnalise({
      pasta: comSim,
      pastaLocal: true,
      sim: true,
      perguntar: async (mensagem) => {
        perguntasSim.push(mensagem);
        return null;
      },
      informar: (mensagem) => informesSim.push(mensagem),
    });
    expect(perguntasSim).toEqual([]);
    expect(resultadoSim.limpeza).toEqual({ perguntou: false, removidos: [] });
    expect(existsSync(join(comSim, "dossie.json"))).toBe(true);
    expect(informesSim.join("\n")).toContain("Coloque numa vitrine depois");
    rmSync(comSim, { recursive: true, force: true });
  });

  it("respostaDeLimpeza trata sim/s como verdadeiro e Enter/não como falso", () => {
    expect(respostaDeLimpeza("s")).toBe(true);
    expect(respostaDeLimpeza("sim")).toBe(true);
    expect(respostaDeLimpeza("S")).toBe(true);
    expect(respostaDeLimpeza("")).toBe(false);
    expect(respostaDeLimpeza("n")).toBe(false);
    expect(respostaDeLimpeza(null)).toBe(false);
  });

  it("interpretarRespostaDePastaDeImagens lê sim/não e recusa o resto", () => {
    expect(interpretarRespostaDePastaDeImagens("s")).toBe("apagar");
    expect(interpretarRespostaDePastaDeImagens("SIM")).toBe("apagar");
    expect(interpretarRespostaDePastaDeImagens("n")).toBe("manter");
    expect(interpretarRespostaDePastaDeImagens("não")).toBe("manter");
    expect(interpretarRespostaDePastaDeImagens("")).toBe("manter");
    expect(interpretarRespostaDePastaDeImagens("talvez")).toBe("invalida");
  });
});

describe("wizard da atualização da base (ticket 158)", () => {
  const HASH = `f54badb067ee${"0".repeat(52)}`;
  const pastas: string[] = [];

  afterEach(() => {
    while (pastas.length > 0) {
      rmSync(pastas.pop() as string, { recursive: true, force: true });
    }
  });

  function pastaTemporaria(prefixo = "atualizacao-base-"): string {
    const pasta = mkdtempSync(join(tmpdir(), prefixo));
    pastas.push(pasta);
    return pasta;
  }

  function repoComRaw(): string {
    const repo = pastaTemporaria();
    mkdirSync(join(repo, "data/raw"), { recursive: true });
    return repo;
  }

  function arquivoCsv(repo: string, nome: string): string {
    const pasta = join(repo, "Downloads");
    mkdirSync(pasta, { recursive: true });
    const caminho = join(pasta, nome);
    writeFileSync(caminho, "coluna\nvalor\n");
    return caminho;
  }

  function diarioDe(respostas: (string | null)[]): {
    diario: DiarioWizard;
    perguntas: string[];
    avisos: string[];
    informes: string[];
    pausas: string[];
  } {
    const fila = [...respostas];
    const perguntas: string[] = [];
    const avisos: string[] = [];
    const informes: string[] = [];
    const pausas: string[] = [];
    return {
      diario: {
        perguntar: async (mensagem, atual) => {
          perguntas.push(
            atual === undefined ? mensagem : `${mensagem} [${atual}]`,
          );
          return fila.length === 0 ? null : (fila.shift() ?? null);
        },
        pausar: async (mensagem) => {
          pausas.push(mensagem);
        },
        avisar: (mensagem) => avisos.push(mensagem),
        informar: (mensagem) => informes.push(mensagem),
      },
      perguntas,
      avisos,
      informes,
      pausas,
    };
  }

  function buildDe(repo: string, obtidoEm: string): ResumoDoBuild {
    return {
      versao: { hash: HASH, contagemLinhas: 6169 },
      anomalias: [],
      excecoes: [],
      vinculos: [],
      aparelhos: [{}, {}],
      relatorio: join(repo, "reports", `revisao-${obtidoEm}.md`),
      revisao: {
        novos: [{}, {}],
        alterados: [{}],
        ausentes: [{}],
        anomaliasNovas: [],
        vinculosSugeridos: [],
      },
    };
  }

  it("executa o build uma vez, exige a revisão e só imprime os comandos git", async () => {
    const repo = repoComRaw();
    const csv = arquivoCsv(repo, "base-24-09-2026.csv");
    const status = [
      "?? data/raw/inmetro-export-2026-09-24.csv",
      " M data/build/manifest.json",
      " M data/build/aparelhos.jsonl",
      " M data/build/consulta.json",
      "?? reports/revisao-2026-09-24.md",
      " M apps/site/selecao.json",
    ].join("\n");
    const chamadasBuild: Array<{
      dataDir: string;
      source: string;
      obtidoEm: string;
    }> = [];
    let leiturasGit = 0;
    const { diario, perguntas, avisos, informes } = diarioDe([
      csv, // CSV
      "", // data: mantém 2026-09-24, tirada do nome DD-MM-YYYY
      "s", // confirma o destino
      "", // revisão: não confirma, re-pergunta
      "s", // revisão confirmada
    ]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: (dados) => {
        chamadasBuild.push(dados);
        return buildDe(repo, dados.obtidoEm);
      },
      lerStatusGit: () => {
        leiturasGit += 1;
        return status;
      },
    });

    expect(resultado.tipo).toBe("concluido");
    if (resultado.tipo !== "concluido") {
      return;
    }
    expect(chamadasBuild).toEqual([
      { dataDir: join(repo, "data"), source: csv, obtidoEm: "2026-09-24" },
    ]);
    expect(leiturasGit).toBe(1);
    expect(perguntas[0]).toContain("Caminho do CSV da nova exportação");
    expect(perguntas[0]).toContain("absoluto, ~/… ou relativo à raiz");
    expect(perguntas[1]).toContain(
      "Data de obtenção (YYYY-MM-DD) [2026-09-24]",
    );
    expect(perguntas[3]).toContain("Já revisou o relatório");
    expect(avisos.join("\n")).toContain(
      "Digite s para confirmar que revisou o relatório",
    );
    expect(resultado.arquivoRaw).toBe("data/raw/inmetro-export-2026-09-24.csv");
    expect(resultado.relatorio).toBe("reports/revisao-2026-09-24.md");
    expect(resultado.arquivos).toEqual([
      "data/raw/inmetro-export-2026-09-24.csv",
      "data/build/manifest.json",
      "data/build/aparelhos.jsonl",
      "data/build/consulta.json",
      "reports/revisao-2026-09-24.md",
    ]);
    const saida = informes.join("\n");
    expect(saida).toContain("Build concluído.");
    expect(saida).toContain(
      "Relatório gerado em reports/revisao-2026-09-24.md",
    );
    expect(saida).toContain(
      "Novos: 2 · Alterados: 1 · Ausentes: 1 · Anomalias novas: 0 · Vínculos sugeridos: 0",
    );
    expect(saida).toContain(
      "Exceções manuais e Vínculos confirmados são opcionais",
    );
    expect(saida).toContain(HASH);
    expect(saida).toContain(
      "git add data/raw/inmetro-export-2026-09-24.csv data/build/manifest.json data/build/aparelhos.jsonl data/build/consulta.json reports/revisao-2026-09-24.md",
    );
    expect(saida).toContain(
      'git commit -m "Update INMETRO base to 2026-09-24 export"',
    );
    expect(saida).not.toContain("apps/site/selecao.json");
    expect(saida).toContain("Próximos passos:");
    // O repositório temporário não é um repositório git: nada foi executado.
    expect(existsSync(join(repo, ".git"))).toBe(false);
  });

  it("repergunta caminho inexistente e não roda o build", async () => {
    const repo = repoComRaw();
    const executarBuild = vi.fn();
    const { diario, avisos } = diarioDe(["nao-existe.csv", null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(avisos.join("\n")).toContain(
      "Arquivo não encontrado: nao-existe.csv.",
    );
    expect(executarBuild).not.toHaveBeenCalled();
  });

  it("repergunta arquivo sem extensão .csv e não roda o build", async () => {
    const repo = repoComRaw();
    const texto = join(repo, "Downloads", "base.txt");
    mkdirSync(join(repo, "Downloads"), { recursive: true });
    writeFileSync(texto, "texto");
    const executarBuild = vi.fn();
    const { diario, avisos } = diarioDe([texto, null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(avisos.join("\n")).toContain("O arquivo precisa terminar em .csv");
    expect(executarBuild).not.toHaveBeenCalled();
  });

  it("avisa quando data/raw/ está vazio e deixa em branco", async () => {
    const repo = pastaTemporaria();
    const executarBuild = vi.fn();
    const { diario, avisos } = diarioDe(["", null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(avisos.join("\n")).toContain("Nenhum CSV em data/raw/");
    expect(executarBuild).not.toHaveBeenCalled();
  });

  it("lista data/raw/ quando em branco e aceita um nome canônico da lista", async () => {
    const repo = repoComRaw();
    const raw = join(repo, "data/raw/inmetro-export-2026-11-25.csv");
    writeFileSync(raw, "coluna\nvalor\n");
    const chamadasBuild: Array<{
      dataDir: string;
      source: string;
      obtidoEm: string;
    }> = [];
    const { diario, informes } = diarioDe([
      "", // lista data/raw/
      "inmetro-export-2026-11-25.csv", // escolhe da lista
      "", // data: mantém a do nome
      "s", // destino
      "s", // revisão
    ]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: (dados) => {
        chamadasBuild.push(dados);
        return buildDe(repo, dados.obtidoEm);
      },
      lerStatusGit: () => "",
    });

    expect(resultado.tipo).toBe("concluido");
    if (resultado.tipo !== "concluido") {
      return;
    }
    expect(informes.join("\n")).toContain("CSVs em data/raw/:");
    expect(informes.join("\n")).toContain("  - inmetro-export-2026-11-25.csv");
    expect(chamadasBuild).toEqual([
      {
        dataDir: join(repo, "data"),
        source: raw,
        obtidoEm: "2026-11-25",
      },
    ]);
    expect(resultado.arquivos).toEqual([]);
    expect(informes.join("\n")).toContain(
      "Nenhum arquivo relevante mudou desde o último commit",
    );
  });

  it("recusa nome fora do padrão em data/raw/ sem apagar nem renomear", async () => {
    const repo = repoComRaw();
    const fora = join(repo, "data/raw/arquivo.csv");
    writeFileSync(fora, "coluna\nvalor\n");
    const executarBuild = vi.fn();
    const { diario, avisos } = diarioDe([fora, null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(avisos.join("\n")).toContain(
      'Mova "arquivo.csv" para fora de data/raw/',
    );
    expect(executarBuild).not.toHaveBeenCalled();
    expect(existsSync(fora)).toBe(true);
  });

  it("recusa CSV em subpasta de data/raw/ sem apagar nem renomear", async () => {
    const repo = repoComRaw();
    const dentro = join(repo, "data/raw/antigos/arquivo.csv");
    mkdirSync(join(repo, "data/raw/antigos"), { recursive: true });
    writeFileSync(dentro, "coluna\nvalor\n");
    const executarBuild = vi.fn();
    const { diario, avisos } = diarioDe([dentro, null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(avisos.join("\n")).toContain('Mova "antigos/arquivo.csv"');
    expect(executarBuild).not.toHaveBeenCalled();
    expect(existsSync(dentro)).toBe(true);
  });

  it("repergunta data inválida e usa hoje quando o nome não tem data", async () => {
    const repo = repoComRaw();
    const csv = arquivoCsv(repo, "inmetro.csv");
    const chamadasBuild: Array<{
      dataDir: string;
      source: string;
      obtidoEm: string;
    }> = [];
    const { diario, perguntas, avisos } = diarioDe([
      csv,
      "24/09/2026", // inválida
      "2026-09-24", // corrigida
      "s",
      "s",
    ]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: (dados) => {
        chamadasBuild.push(dados);
        return buildDe(repo, dados.obtidoEm);
      },
      lerStatusGit: () => "",
    });

    expect(resultado.tipo).toBe("concluido");
    expect(perguntas[1]).toContain("[2026-12-24]");
    expect(avisos.join("\n")).toContain('Data inválida: "24/09/2026"');
    expect(chamadasBuild).toEqual([
      { dataDir: join(repo, "data"), source: csv, obtidoEm: "2026-09-24" },
    ]);
  });

  it("volta ao CSV quando o destino é recusado", async () => {
    const repo = repoComRaw();
    const primeiro = arquivoCsv(repo, "base-24-09-2026.csv");
    const segundo = arquivoCsv(repo, "base-25-09-2026.csv");
    const chamadasBuild: Array<{
      dataDir: string;
      source: string;
      obtidoEm: string;
    }> = [];
    const { diario } = diarioDe([
      primeiro,
      "",
      "n", // volta ao CSV
      segundo,
      "",
      "s",
      "s",
    ]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: (dados) => {
        chamadasBuild.push(dados);
        return buildDe(repo, dados.obtidoEm);
      },
      lerStatusGit: () => "",
    });

    expect(resultado.tipo).toBe("concluido");
    expect(chamadasBuild).toEqual([
      {
        dataDir: join(repo, "data"),
        source: segundo,
        obtidoEm: "2026-09-25",
      },
    ]);
  });

  it("para no erro do build, sem relatório nem comandos git", async () => {
    const repo = repoComRaw();
    const csv = arquivoCsv(repo, "base-24-09-2026.csv");
    const { diario, perguntas, informes } = diarioDe([csv, "", "s"]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: () => {
        throw new Error(
          "Snapshot raw imutável já existe com conteúdo diferente: raw/inmetro-export-2026-09-24.csv",
        );
      },
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({
      tipo: "erro",
      mensagem:
        "Snapshot raw imutável já existe com conteúdo diferente: raw/inmetro-export-2026-09-24.csv",
    });
    expect(perguntas).toHaveLength(3);
    const saida = informes.join("\n");
    expect(saida).not.toContain("Build concluído.");
    expect(saida).not.toContain("Relatório gerado em");
    expect(saida).not.toContain("git add");
    expect(saida).not.toContain("git commit");
    expect(saida).not.toContain("Próximos passos:");
  });

  it("usa a lista fixa quando o git status falha e a data de hoje sem data no nome", async () => {
    const repo = repoComRaw();
    arquivoCsv(repo, "base.csv");
    const chamadasBuild: Array<{
      dataDir: string;
      source: string;
      obtidoEm: string;
    }> = [];
    const { diario, informes } = diarioDe([
      "Downloads/base.csv", // relativo à raiz do repositório
      "", // mantém hoje = 2026-12-24
      "s",
      "s",
    ]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      hoje: () => "2026-12-24",
      executarBuild: (dados) => {
        chamadasBuild.push(dados);
        return buildDe(repo, dados.obtidoEm);
      },
      lerStatusGit: () => null,
    });

    expect(resultado.tipo).toBe("concluido");
    if (resultado.tipo !== "concluido") {
      return;
    }
    expect(chamadasBuild).toEqual([
      {
        dataDir: join(repo, "data"),
        source: join(repo, "Downloads/base.csv"),
        obtidoEm: "2026-12-24",
      },
    ]);
    expect(resultado.arquivos).toEqual([
      "data/raw/inmetro-export-2026-12-24.csv",
      "data/build/",
      "reports/",
      "data/excecoes-manuais.jsonl",
      "data/vinculos-confirmados.jsonl",
      "data/marcas-catalogo.jsonl",
    ]);
    expect(informes.join("\n")).toContain(
      "git add data/raw/inmetro-export-2026-12-24.csv data/build/ reports/ data/excecoes-manuais.jsonl data/vinculos-confirmados.jsonl data/marcas-catalogo.jsonl",
    );
    expect(informes.join("\n")).toContain(
      'git commit -m "Update INMETRO base to 2026-12-24 export"',
    );
  });

  it("cancela com Esc sem rodar o build", async () => {
    const repo = repoComRaw();
    const executarBuild = vi.fn();
    const { diario, informes } = diarioDe([null]);

    const resultado = await executarAtualizacaoBase(diario, {
      repoDir: repo,
      executarBuild,
      lerStatusGit: () => "",
    });

    expect(resultado).toEqual({ tipo: "cancelado" });
    expect(executarBuild).not.toHaveBeenCalled();
    expect(informes).toEqual([]);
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
