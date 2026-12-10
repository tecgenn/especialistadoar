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
import { afterEach, describe, expect, it } from "vitest";
import {
  conflitosDeImagens,
  excluirArquivosDaAnalise,
  gravarPacote,
  hojeIso,
  lerDossieDaPasta,
} from "../scripts/criacao-analise.ts";
import { validarAnalises } from "../src/lib/analises.ts";
import {
  type ContextoDossie,
  construirPacote,
  lojaPorUrl,
  ofertasComNovaOferta,
  pastaDeImagensDaAnalise,
  resumirPacote,
  validarLink,
} from "../src/lib/criacao-analise.ts";
import { type Oferta, validarOfertas } from "../src/lib/ofertas.ts";

/**
 * Testes da Nova Análise (ticket 124): o módulo puro e o serviço de I/O rodam
 * sobre um dossiê de fixture e um `.webp` mínimo num diretório temporário.
 * Nenhuma chamada de rede, nenhum LLM e nada é gravado no repositório real —
 * a raiz do site é sempre um diretório temporário.
 */

const APARELHO = "ap-00000000000a";
const OUTRO = "ap-00000000000b";

/** Um WebP mínimo: o script não decodifica a imagem, só copia os bytes. */
const WEBP = Buffer.from("RIFF\u001a\u0000\u0000\u0000WEBPVP8 ", "latin1");

const temporarios: string[] = [];

function temporario(): string {
  const pasta = mkdtempSync(join(tmpdir(), "dossie-analise-"));
  temporarios.push(pasta);
  return pasta;
}

afterEach(() => {
  while (temporarios.length > 0) {
    rmSync(temporarios.pop() as string, { recursive: true, force: true });
  }
});

function dossie(sobrescrever: Record<string, unknown> = {}) {
  return {
    aparelhoId: APARELHO,
    slug: "marca-modelo-12000-analise",
    titulo: "Marca Modelo 12.000 BTUs: vale a pena?",
    descricao: "Análise do modelo com os dados do INMETRO e as ressalvas.",
    data: "2026-12-09",
    imagem: "abertura.webp",
    imagemAlt: "Unidade interna branca do split, vista de frente",
    imagens: [
      {
        arquivo: "abertura.webp",
        alt: "Unidade interna branca do split, vista de frente",
        legenda: "O modelo de 12.000 BTU/h visto de frente.",
        foco: "50% 60%",
        abertura: true,
      },
      {
        arquivo: "fluxo-de-ar.webp",
        alt: "Saídas de ar do painel do split",
        legenda: "O ar sai por microfuros do painel.",
      },
    ],
    ...sobrescrever,
  };
}

function corpoDeFixture(): string {
  return [
    "## Vale a pena o modelo de 12.000 BTUs?",
    "",
    "Vale para quem tem 220 V no ponto e quer um split de ciclo frio.",
    "",
    "{{imagem:fluxo-de-ar.webp}}",
    "",
    "O ar espalhado pelo painel é o diferencial do modelo.",
    "",
    "## O que os dados oficiais mostram",
    "",
    "O IDRS é 7,00 e a Classe é A no INMETRO.",
  ].join("\n");
}

const link = { url: "https://www.amazon.com.br/dp/B0GQJP852H", loja: "Amazon" };

function contexto(
  opcoes: { arquivos?: string[] } & Partial<
    Omit<ContextoDossie, "arquivos">
  > = {},
): ContextoDossie {
  const {
    arquivos = ["abertura.webp", "fluxo-de-ar.webp", "dossie.json", "corpo.md"],
    ...resto
  } = opcoes;
  return {
    aparelhos: [
      {
        id: APARELHO,
        marca: "MARCA",
        modelo: "MODELO",
        capacidadesBtu: [12000],
      },
      {
        id: OUTRO,
        marca: "OUTRA",
        modelo: "MODELO B",
        capacidadesBtu: [9000],
      },
    ],
    slugsExistentes: [],
    aparelhosComAnalise: new Set(),
    aparelhosComOferta: new Set(),
    ...resto,
    arquivos: new Set(arquivos),
  };
}

describe("loja do link de afiliado", () => {
  it("reconhece Mercado Livre e Amazon pelos endereços oficiais", () => {
    expect(lojaPorUrl("https://meli.la/1xcRzDb")).toBe("Mercado Livre");
    expect(
      lojaPorUrl("https://produto.mercadolivre.com.br/MLB-123-produto"),
    ).toBe("Mercado Livre");
    expect(lojaPorUrl("https://www.amazon.com.br/dp/B0GQJP852H")).toBe(
      "Amazon",
    );
    expect(lojaPorUrl("https://amzn.to/45abcde")).toBe("Amazon");
    expect(lojaPorUrl("https://loja-qualquer.com.br/produto")).toBeNull();
  });

  it("recusa link não-https e loja desconhecida sem adivinhar", () => {
    expect(() =>
      validarLink({ url: "http://www.amazon.com.br/dp/B0", loja: "Amazon" }),
    ).toThrow(/https/);
    expect(() =>
      validarLink({ url: "https://loja-qualquer.com.br/p", loja: "" }),
    ).toThrow(/não deu para reconhecer a loja/);
  });

  it("recusa loja que contradiz a URL e aceita a loja informada quando a URL cala", () => {
    expect(() =>
      validarLink({ url: "https://meli.la/1xcRzDb", loja: "Amazon" }),
    ).toThrow(/Mercado Livre/);
    expect(
      validarLink({ url: "https://lojadeafiliado.example/p", loja: "amazon" }),
    ).toEqual({ url: "https://lojadeafiliado.example/p", loja: "Amazon" });
  });
});

describe("construirPacote", () => {
  it("gera o frontmatter, o MDX com abertura e figuras, a Oferta e as cópias", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );

    expect(pacote.frontmatter).toEqual({
      aparelhoId: APARELHO,
      slug: "marca-modelo-12000-analise",
      titulo: "Marca Modelo 12.000 BTUs: vale a pena?",
      descricao: "Análise do modelo com os dados do INMETRO e as ressalvas.",
      data: "2026-12-09",
      imagem: "assets/analises/marca-modelo-12000-analise/abertura.webp",
      imagemAlt: "Unidade interna branca do split, vista de frente",
      imagemFoco: "50% 60%",
    });
    expect(pacote.oferta).toEqual({
      aparelhoId: APARELHO,
      loja: "Amazon",
      url: "https://www.amazon.com.br/dp/B0GQJP852H",
    });
    expect(pacote.caminhoMdx).toBe(
      "src/content/analises/marca-modelo-12000-analise.mdx",
    );
    expect(pacote.caminhoImagens).toBe(
      "assets/analises/marca-modelo-12000-analise",
    );
    expect(pacote.copias).toEqual([
      { origem: "abertura.webp", destino: "abertura.webp" },
      { origem: "fluxo-de-ar.webp", destino: "fluxo-de-ar.webp" },
    ]);
    expect(pacote.figurasNoCorpo).toBe(1);
    expect(pacote.dossie.imagem).toBe("abertura.webp");

    expect(pacote.mdx.startsWith("---\n")).toBe(true);
    expect(pacote.mdx).toContain('import { Image } from "astro:assets";');
    expect(pacote.mdx).toContain(
      'import fotoAbertura from "../../assets/analises/marca-modelo-12000-analise/abertura.webp";',
    );
    expect(pacote.mdx).toContain(
      'import foto1 from "../../assets/analises/marca-modelo-12000-analise/fluxo-de-ar.webp";',
    );
    expect(pacote.mdx).toContain('loading="eager"');
    expect(pacote.mdx).toContain('loading="lazy"');
    expect(pacote.mdx).toContain("<figcaption>");
    expect(pacote.mdx).toContain("O ar sai por microfuros do painel.");
    expect(pacote.mdx).toContain("## O que os dados oficiais mostram");
    expect(pacote.mdx).not.toContain("{{imagem:");
  });

  it("aceita imagem em imagens/ e achata o nome no destino", () => {
    const pacote = construirPacote(
      dossie({
        imagens: [
          {
            arquivo: "abertura.webp",
            alt: "Unidade interna branca do split, vista de frente",
          },
          {
            arquivo: "imagens/fluxo-de-ar.webp",
            alt: "Saídas de ar do painel do split",
          },
        ],
      }),
      corpoDeFixture(),
      link,
      contexto({ arquivos: ["abertura.webp", "imagens/fluxo-de-ar.webp"] }),
    );
    expect(pacote.copias[1]).toEqual({
      origem: "imagens/fluxo-de-ar.webp",
      destino: "fluxo-de-ar.webp",
    });
    expect(pacote.mdx).toContain(
      'import foto1 from "../../assets/analises/marca-modelo-12000-analise/fluxo-de-ar.webp";',
    );
  });

  it("passa no contrato das Análises e no validarOfertas", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );
    expect(() => validarAnalises([pacote.frontmatter])).not.toThrow();
    expect(() =>
      validarOfertas(
        [pacote.oferta],
        new Set(contexto().aparelhos.map((item) => item.id)),
      ),
    ).not.toThrow();
  });

  it("só emite campos que a coleção de Análises declara", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );
    const config = readFileSync(
      new URL("../src/content.config.ts", import.meta.url),
      "utf8",
    );
    const bloco = /schema: z\.object\(\{([\s\S]*?)\n {2}\}\),/.exec(
      config,
    )?.[1];
    expect(bloco).toBeDefined();
    const declarados = new Set(
      [...(bloco ?? "").matchAll(/^ {4}([A-Za-z][\w]*):/gm)].map(
        (achado) => achado[1],
      ),
    );
    expect(declarados.size).toBeGreaterThan(0);
    for (const chave of Object.keys(pacote.frontmatter)) {
      expect(declarados.has(chave)).toBe(true);
    }
  });

  it("recusa campo obrigatório faltando, nomeando o campo", () => {
    expect(() =>
      construirPacote(
        dossie({ titulo: "" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/`titulo` é obrigatório/);
    expect(() =>
      construirPacote(dossie({ slug: "" }), corpoDeFixture(), link, contexto()),
    ).toThrow(/`slug` é obrigatório/);
    expect(() =>
      construirPacote(
        dossie({ data: "2026-02-30" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/data real/);
  });

  it("recusa Aparelho inexistente, slug repetido e Análise/Oferta já existente", () => {
    expect(() =>
      construirPacote(
        dossie({ aparelhoId: "ap-ffffffffffff" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/não existe na base publicada/);
    expect(() =>
      construirPacote(
        dossie({ slug: "modelo-ja-publicado" }),
        corpoDeFixture(),
        link,
        contexto({ slugsExistentes: ["modelo-ja-publicado"] }),
      ),
    ).toThrow(/já existe uma Análise com o slug/);
    expect(() =>
      construirPacote(
        dossie(),
        corpoDeFixture(),
        link,
        contexto({ aparelhosComAnalise: new Set([APARELHO]) }),
      ),
    ).toThrow(/já tem Análise publicada/);
    expect(() =>
      construirPacote(
        dossie(),
        corpoDeFixture(),
        link,
        contexto({ aparelhosComOferta: new Set([APARELHO]) }),
      ),
    ).toThrow(/já tem Oferta/);
  });

  it("recusa imagem ausente, não-WebP e placeholder sem declaração", () => {
    expect(() =>
      construirPacote(
        dossie(),
        corpoDeFixture(),
        link,
        contexto({ arquivos: ["abertura.webp"] }),
      ),
    ).toThrow(/não existe na pasta: fluxo-de-ar\.webp/);
    expect(() =>
      construirPacote(
        dossie({
          imagem: "abertura.png",
          imagens: [
            { arquivo: "abertura.png", alt: "Unidade interna branca" },
            {
              arquivo: "fluxo-de-ar.webp",
              alt: "Saídas de ar do painel do split",
            },
          ],
        }),
        corpoDeFixture(),
        link,
        contexto({ arquivos: ["abertura.png", "fluxo-de-ar.webp"] }),
      ),
    ).toThrow(/precisam ser WebP/);
    expect(() =>
      construirPacote(
        dossie(),
        "Texto.\n\n{{imagem:nao-declarada.webp}}\n",
        link,
        contexto(),
      ),
    ).toThrow(/não está em `imagens`/);
  });

  it("recusa placeholder inline, abertura repetida no corpo e abertura fora de imagens", () => {
    expect(() =>
      construirPacote(
        dossie(),
        "Texto com {{imagem:fluxo-de-ar.webp}} no meio.\n",
        link,
        contexto(),
      ),
    ).toThrow(/sozinho na linha/);
    expect(() =>
      construirPacote(
        dossie(),
        "Texto.\n\n{{imagem:abertura.webp}}\n",
        link,
        contexto(),
      ),
    ).toThrow(/imagem de abertura/);
    expect(() =>
      construirPacote(
        dossie({
          imagem: "outra.webp",
          imagens: [
            {
              arquivo: "abertura.webp",
              alt: "Unidade interna branca do split, vista de frente",
            },
            {
              arquivo: "fluxo-de-ar.webp",
              alt: "Saídas de ar do painel do split",
            },
          ],
        }),
        corpoDeFixture(),
        link,
        contexto({ arquivos: ["abertura.webp", "fluxo-de-ar.webp"] }),
      ),
    ).toThrow(/também precisa aparecer em `imagens`/);
  });

  it("recusa corpus vazio e alt trocado entre abertura e lista", () => {
    expect(() => construirPacote(dossie(), "   \n", link, contexto())).toThrow(
      /corpo\.md está vazio/,
    );
    expect(() =>
      construirPacote(
        dossie({ imagemAlt: "Outra descrição" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/não bate com o `alt`/);
  });
});

describe("Ofertas", () => {
  const existentes: Oferta[] = [
    {
      aparelhoId: OUTRO,
      loja: "Mercado Livre",
      url: "https://meli.la/1xcRzDb",
    },
  ];

  it("acrescenta ao fim sem duplicar o Aparelho e preserva a ordem", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );
    const novas = ofertasComNovaOferta(existentes, pacote.oferta);
    expect(novas).toHaveLength(2);
    expect(novas[0]).toBe(existentes[0]);
    expect(novas[1]).toEqual(pacote.oferta);
    expect(() => ofertasComNovaOferta(novas, pacote.oferta)).toThrow(
      /já tem uma Oferta/,
    );
  });
});

describe("serviço: pasta do dossiê", () => {
  function pastaComDossie(sobrescrever: Record<string, unknown> = {}): string {
    const pasta = temporario();
    writeFileSync(
      join(pasta, "dossie.json"),
      JSON.stringify(dossie(sobrescrever), null, 2),
    );
    writeFileSync(join(pasta, "corpo.md"), corpoDeFixture());
    writeFileSync(join(pasta, "abertura.webp"), WEBP);
    writeFileSync(join(pasta, "fluxo-de-ar.webp"), WEBP);
    return pasta;
  }

  it("lê o dossiê, o corpo e a lista de arquivos", () => {
    const pasta = pastaComDossie();
    const lido = lerDossieDaPasta(pasta);
    expect((lido.dossie as { slug: string }).slug).toBe(
      "marca-modelo-12000-analise",
    );
    expect(lido.corpo).toContain("{{imagem:fluxo-de-ar.webp}}");
    expect(lido.arquivos).toEqual([
      "abertura.webp",
      "corpo.md",
      "dossie.json",
      "fluxo-de-ar.webp",
    ]);
  });

  it("explica o que faltar na pasta, sem gravar nada", () => {
    expect(() => lerDossieDaPasta(join(tmpdir(), "nao-existe-124"))).toThrow(
      /pasta do dossiê não existe/,
    );
    const semCorpo = temporario();
    writeFileSync(
      join(semCorpo, "dossie.json"),
      JSON.stringify(dossie(), null, 2),
    );
    expect(() => lerDossieDaPasta(semCorpo)).toThrow(/Falta o corpo\.md/);
    const semDossie = temporario();
    writeFileSync(join(semDossie, "corpo.md"), corpoDeFixture());
    expect(() => lerDossieDaPasta(semDossie)).toThrow(/Falta o dossie\.json/);
    const jsonQuebrado = temporario();
    writeFileSync(join(jsonQuebrado, "dossie.json"), "{ slug: }");
    writeFileSync(join(jsonQuebrado, "corpo.md"), corpoDeFixture());
    expect(() => lerDossieDaPasta(jsonQuebrado)).toThrow(/JSON válido/);
  });

  it("grava MDX e imagem num site temporário, byte a byte, sem tocar no repositório", () => {
    const pasta = pastaComDossie();
    const raiz = temporario();
    const lido = lerDossieDaPasta(pasta);
    const pacote = construirPacote(
      lido.dossie,
      lido.corpo,
      link,
      contexto({ arquivos: lido.arquivos }),
    );

    const repositorioAntes = readdirSync(
      "apps/site/src/content/analises",
    ).sort();
    const ofertasAntes = readFileSync("apps/site/ofertas.json", "utf8");

    const gravacao = gravarPacote({ pacote, pasta, raizSite: raiz });

    const mdx = join(raiz, pacote.caminhoMdx);
    expect(existsSync(mdx)).toBe(true);
    expect(readFileSync(mdx, "utf8")).toBe(pacote.mdx);

    const imagem = join(raiz, "src", pacote.caminhoImagens, "abertura.webp");
    expect(readFileSync(imagem).equals(WEBP)).toBe(true);
    expect(gravacao.imagens).toHaveLength(2);

    // O repositório real não muda: a raiz injetada é que recebe o pacote.
    expect(readdirSync("apps/site/src/content/analises").sort()).toEqual(
      repositorioAntes,
    );
    expect(readFileSync("apps/site/ofertas.json", "utf8")).toBe(ofertasAntes);
  });

  it("não sobrescreve imagem existente sem confirmação e não grava o MDX", () => {
    const pasta = pastaComDossie();
    const raiz = temporario();
    const lido = lerDossieDaPasta(pasta);
    const pacote = construirPacote(
      lido.dossie,
      lido.corpo,
      link,
      contexto({ arquivos: lido.arquivos }),
    );
    const destino = join(raiz, "src", pacote.caminhoImagens);
    mkdirSync(destino, { recursive: true });
    writeFileSync(join(destino, "abertura.webp"), Buffer.from("antigo"));

    expect(conflitosDeImagens(pacote, raiz)).toEqual(["abertura.webp"]);
    expect(() => gravarPacote({ pacote, pasta, raizSite: raiz })).toThrow(
      /já existem em/,
    );
    expect(existsSync(join(raiz, pacote.caminhoMdx))).toBe(false);
    expect(readFileSync(join(destino, "abertura.webp"), "utf8")).toBe("antigo");

    gravarPacote({ pacote, pasta, raizSite: raiz, sobrescrever: true });
    expect(readFileSync(join(destino, "abertura.webp")).equals(WEBP)).toBe(
      true,
    );
  });
});

describe("exclusão de uma Análise", () => {
  it("deriva a pasta de imagens do frontmatter, ignorando caminho fora do formato", () => {
    expect(
      pastaDeImagensDaAnalise("analises/marca-modelo-12000/abertura.webp"),
    ).toBe("src/assets/analises/marca-modelo-12000");
    expect(pastaDeImagensDaAnalise(undefined)).toBeUndefined();
    expect(pastaDeImagensDaAnalise("imagens/abertura.webp")).toBeUndefined();
    expect(
      pastaDeImagensDaAnalise("analises/marca-modelo-12000"),
    ).toBeUndefined();
    expect(
      pastaDeImagensDaAnalise("analises/../fora/abertura.webp"),
    ).toBeUndefined();
  });

  it("remove o MDX e a pasta de imagens num site temporário", () => {
    const raiz = temporario();
    const pastaDoMdx = join(raiz, "src/content/analises");
    mkdirSync(pastaDoMdx, { recursive: true });
    const mdx = join(pastaDoMdx, "analise-fixture.mdx");
    writeFileSync(mdx, "---\nslug: analise-fixture\n---\n");
    const pasta = join(raiz, "src/assets/analises/analise-fixture");
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, "abertura.webp"), WEBP);
    writeFileSync(join(pasta, "fluxo-de-ar.webp"), WEBP);

    const exclusao = excluirArquivosDaAnalise({
      slug: "analise-fixture",
      pastaDeImagens: "src/assets/analises/analise-fixture",
      raizSite: raiz,
    });

    expect(exclusao).toEqual({
      mdx: "src/content/analises/analise-fixture.mdx",
      pastaDeImagens: "src/assets/analises/analise-fixture",
      imagensRemovidas: 2,
    });
    expect(existsSync(mdx)).toBe(false);
    expect(existsSync(pasta)).toBe(false);
  });

  it("recusa MDX ausente e pasta fora da raiz das imagens, sem remover nada", () => {
    const raiz = temporario();
    const pastaDoMdx = join(raiz, "src/content/analises");
    mkdirSync(pastaDoMdx, { recursive: true });
    const mdx = join(pastaDoMdx, "analise-fixture.mdx");
    writeFileSync(mdx, "---\nslug: analise-fixture\n---\n");

    expect(() =>
      excluirArquivosDaAnalise({ slug: "nao-existe", raizSite: raiz }),
    ).toThrow(/não existe/);
    expect(() =>
      excluirArquivosDaAnalise({
        slug: "analise-fixture",
        pastaDeImagens: "src/content/analises",
        raizSite: raiz,
      }),
    ).toThrow(/fora de src\/assets\/analises/);
    expect(existsSync(mdx)).toBe(true);
  });
});

describe("resumo e utilitários", () => {
  it("resume os arquivos criados, alterados e os conflitos", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );
    const resumo = resumirPacote(pacote, ["abertura.webp"]);
    expect(resumo).toContain("Nova Análise: MARCA MODELO — 12.000 BTU/h");
    expect(resumo).toContain(
      "cria    src/content/analises/marca-modelo-12000-analise.mdx",
    );
    expect(resumo).toContain(
      "cria    src/assets/analises/marca-modelo-12000-analise/",
    );
    expect(resumo).toContain("ofertas.json (+1 Oferta: Amazon");
    expect(resumo).toContain("será(ão) sobrescrita(s): abertura.webp");
    expect(resumo).toContain("1 figura(s) no corpo");
  });

  it("formata a data de hoje em YYYY-MM-DD", () => {
    expect(hojeIso(new Date(2026, 11, 9))).toBe("2026-12-09");
  });
});
