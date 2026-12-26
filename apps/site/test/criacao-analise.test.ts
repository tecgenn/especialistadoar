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
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  conflitosDeImagens,
  excluirArquivosDaAnalise,
  excluirPastaDeImagensDaAnalise,
  garantirPastaTrabalho,
  gravarBriefing,
  gravarPacote,
  hojeIso,
  lerDossieDaPasta,
  limparPastaDeTrabalho,
  listarArquivosDaPasta,
  temDossieECorpo,
} from "../scripts/criacao-analise.ts";
import { validarAnalises } from "../src/lib/analises.ts";
import {
  analisarQualidadeDoCorpo,
  type ContextoDossie,
  conflitoDeTerminacao,
  construirPacote,
  lojaPorUrl,
  montarBriefing,
  ofertasComNovaOferta,
  PROMPT_MINIMO_CARACTERES,
  pastaDeImagensDaAnalise,
  reconhecerLinkDeAfiliado,
  resumirPacote,
  separarLinks,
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

const TITULO =
  "Marca Modelo 12.000 BTUs: o split que seca o quarto sem barulho";
const SECAO_FIGURA = "O que o split faz no quarto";

const PROMPT_ABERTURA =
  "Foto realista de produto da unidade interna branca do split na parede de uma sala clara, vista frontal levemente elevada, composição centralizada, iluminação difusa suave, fundo neutro desfocado, fidelidade ao aparelho real, sem texto, sem logotipo inventado e sem marca-d'água; proporção 3:2, resolução ideal 1800×1200 px, arquivo WebP.";
const PROMPT_FIGURA =
  "Close fotográfico no painel frontal do split com as aletas abertas e o fluxo de ar visível saindo dos microfuros, composição diagonal limpa, iluminação de estúdio, fundo claro neutro desfocado, visual fotorrealista fiel ao produto real, sem texto, sem logotipo inventado e sem marca-d'água; proporção 4:3, resolução ideal 1600×1200 px, arquivo WebP.";

const TITULOS_PUBLICADOS = [
  {
    slug: "lg-dual-inverter-ai-voice-9000-analise",
    titulo: "LG Dual Inverter AI Voice 9.000 BTUs: vale a pena?",
  },
  {
    slug: "samsung-windfree-ai-pro-12000-analise",
    titulo: "Samsung WindFree AI Pro 12.000 BTUs: vale a pena?",
  },
];

function dossie(sobrescrever: Record<string, unknown> = {}) {
  return {
    aparelhoId: APARELHO,
    slug: "marca-modelo-12000-analise",
    titulo: TITULO,
    descricao: "Análise do modelo com os dados do INMETRO e as ressalvas.",
    data: "2026-12-09",
    imagem: "abertura.webp",
    imagemAlt: "Unidade interna branca do split, vista de frente",
    imagens: [
      {
        arquivo: "abertura.webp",
        secao: "Abertura",
        alt: "Unidade interna branca do split, vista de frente",
        legenda: "O modelo de 12.000 BTU/h visto de frente.",
        prompt: PROMPT_ABERTURA,
      },
      {
        arquivo: "fluxo-de-ar.webp",
        secao: SECAO_FIGURA,
        alt: "Saídas de ar do painel do split",
        legenda: "O ar sai por microfuros do painel.",
        prompt: PROMPT_FIGURA,
      },
    ],
    ...sobrescrever,
  };
}

function corpoDeFixture(): string {
  return [
    "## Consumo em números",
    "",
    "O consumo declarado pelo INMETRO serve para comparar aparelhos; troque a tarifa pela da sua conta para estimar o custo mensal.",
    "",
    `## ${SECAO_FIGURA}`,
    "",
    "Vale para quem tem 220 V no ponto e quer um split de ciclo frio.",
    "",
    "{{imagem:fluxo-de-ar.webp}}",
    "",
    "{{oferta}}",
    "",
    "O ar espalhado pelo painel é o diferencial do modelo.",
    "",
    "## O que os dados oficiais mostram",
    "",
    "O IDRS é 7,00 e a Classe é A no INMETRO.",
    "",
    "## Perguntas rápidas",
    "",
    "### O aparelho é silencioso?",
    "",
    "A evaporadora é declarada em 40 dBA no máximo, segundo o catálogo.",
    "",
    "## Veredito",
    "",
    "Faz sentido para quem tem 220 V e aceita ciclo frio.",
    "",
    "Fontes: página oficial da fabricante consultada em 09/12/2026 e registro INMETRO 000000/0000.",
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
    titulosExistentes: TITULOS_PUBLICADOS,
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
    expect(lojaPorUrl("www.mercadolivre.com.br/produto")).toBe("Mercado Livre");
    expect(lojaPorUrl("amzn.to/45abcde")).toBe("Amazon");
  });

  it("completa https em link colado sem esquema, mas ainda recusa http explícito", () => {
    expect(
      validarLink({
        url: "www.mercadolivre.com.br/aparelholink",
        loja: "",
      }),
    ).toEqual({
      url: "https://www.mercadolivre.com.br/aparelholink",
      loja: "Mercado Livre",
    });
    expect(() =>
      validarLink({ url: "http://www.amazon.com.br/dp/B0", loja: "Amazon" }),
    ).toThrow(/https/);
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
      titulo: TITULO,
      descricao: "Análise do modelo com os dados do INMETRO e as ressalvas.",
      data: "2026-12-09",
      imagem: "analises/marca-modelo-12000-analise/abertura.webp",
      imagemAlt: "Unidade interna branca do split, vista de frente",
    });
    expect(pacote.frontmatter.imagemFoco).toBeUndefined();
    expect(pacote.mdx).not.toContain("imagemFoco:");
    expect(pacote.mdx).not.toContain("foco:");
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
    expect(pacote.mdx).toContain(
      'import OfertaMeio from "../../components/OfertaMeio.astro";',
    );
    expect(pacote.mdx).toContain(`<OfertaMeio aparelhoId="${APARELHO}" />`);
    expect(pacote.mdx).not.toContain("{{imagem:");
    expect(pacote.mdx).not.toContain("{{oferta}}");
    expect(pacote.avisos).toEqual([]);
  });

  it("aceita imagem em imagens/ e achata o nome no destino", () => {
    const pacote = construirPacote(
      dossie({
        imagens: [
          {
            arquivo: "abertura.webp",
            secao: "Abertura",
            alt: "Unidade interna branca do split, vista de frente",
            prompt: PROMPT_ABERTURA,
          },
          {
            arquivo: "imagens/fluxo-de-ar.webp",
            secao: SECAO_FIGURA,
            alt: "Saídas de ar do painel do split",
            prompt: PROMPT_FIGURA,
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
            {
              arquivo: "abertura.png",
              secao: "Abertura",
              alt: "Unidade interna branca",
              prompt: PROMPT_ABERTURA,
            },
            {
              arquivo: "fluxo-de-ar.webp",
              secao: SECAO_FIGURA,
              alt: "Saídas de ar do painel do split",
              prompt: PROMPT_FIGURA,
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
        `## ${SECAO_FIGURA}\n\nTexto.\n\n{{imagem:nao-declarada.webp}}\n\n{{oferta}}\n\n## Fim\n\nFim.\n`,
        link,
        contexto(),
      ),
    ).toThrow(/não está em `imagens`/);
  });

  it("recusa placeholder inline, abertura repetida no corpo e abertura fora de imagens", () => {
    expect(() =>
      construirPacote(
        dossie(),
        `## ${SECAO_FIGURA}\n\nTexto com {{imagem:fluxo-de-ar.webp}} no meio.\n\n{{oferta}}\n\n## Fim\n\nFim.\n`,
        link,
        contexto(),
      ),
    ).toThrow(/sozinho na linha/);
    expect(() =>
      construirPacote(
        dossie(),
        `## ${SECAO_FIGURA}\n\n{{imagem:abertura.webp}}\n\n{{oferta}}\n\n## Fim\n\nFim.\n`,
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
              secao: "Abertura",
              alt: "Unidade interna branca do split, vista de frente",
              prompt: PROMPT_ABERTURA,
            },
            {
              arquivo: "fluxo-de-ar.webp",
              secao: SECAO_FIGURA,
              alt: "Saídas de ar do painel do split",
              prompt: PROMPT_FIGURA,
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

  it("exige secao e prompt nas imagens, abertura obrigatória e recusa foco", () => {
    const abertura = {
      arquivo: "abertura.webp",
      secao: "Abertura",
      alt: "Unidade interna branca do split, vista de frente",
      prompt: PROMPT_ABERTURA,
    };
    expect(() =>
      construirPacote(
        dossie({
          imagens: [
            { arquivo: "abertura.webp", alt: abertura.alt, prompt: "x" },
          ],
        }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/`secao` é obrigatória/);
    expect(() =>
      construirPacote(
        dossie({
          imagens: [
            { arquivo: "abertura.webp", secao: "Abertura", alt: abertura.alt },
          ],
        }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/`prompt` é obrigatório/);
    expect(() =>
      construirPacote(
        dossie({
          imagens: [{ ...abertura, foco: "50% 60%" }],
        }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/`foco` não faz parte do fluxo novo/);
    expect(() =>
      construirPacote(
        dossie({
          imagem: "nao-declarada.webp",
        }),
        corpoDeFixture(),
        link,
        contexto({
          arquivos: ["abertura.webp", "nao-declarada.webp", "fluxo-de-ar.webp"],
        }),
      ),
    ).toThrow(/também precisa aparecer em `imagens`/);
    expect(() =>
      construirPacote(
        dossie({
          imagens: [
            { ...abertura, secao: SECAO_FIGURA },
            {
              arquivo: "fluxo-de-ar.webp",
              secao: SECAO_FIGURA,
              alt: "Saídas de ar do painel do split",
              prompt: PROMPT_FIGURA,
            },
          ],
        }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/precisa ter `secao` "Abertura"/);
  });

  it("recusa prompt curto ou sem resolução/proporção e aceita o prompt completo", () => {
    const abertura = dossie().imagens[0];
    expect(abertura).toBeDefined();
    if (abertura === undefined) {
      return;
    }
    const semMedida =
      "Foto realista da unidade interna branca do split na parede de uma sala clara, vista frontal, composição centralizada, iluminação difusa, fundo neutro desfocado, sem texto, sem logotipo inventado e sem marca-d'água.";
    expect(semMedida.length).toBeGreaterThanOrEqual(PROMPT_MINIMO_CARACTERES);
    expect(() =>
      construirPacote(
        dossie({
          imagens: [{ ...abertura, prompt: "Foto frontal do split." }],
        }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(
      new RegExp(
        `\`prompt\` está curto.*mínimo ${PROMPT_MINIMO_CARACTERES}.*abertura\\.webp`,
      ),
    );
    expect(() =>
      construirPacote(
        dossie({ imagens: [{ ...abertura, prompt: semMedida }] }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/resolução ou a proporção ideal/);
    const soProporcao = `${semMedida} Use proporção 16:9.`;
    const pacote = construirPacote(
      dossie({
        imagens: dossie().imagens.map((imagem, indice) =>
          indice === 0 ? { ...imagem, prompt: soProporcao } : imagem,
        ),
      }),
      corpoDeFixture(),
      link,
      contexto(),
    );
    expect(pacote.dossie.imagens[0]?.prompt).toBe(soProporcao);
  });

  it("recusa frases de instrução do template no corpo e ignora comentários HTML", () => {
    const copiado = corpoDeFixture().replace(
      "O IDRS é 7,00 e a Classe é A no INMETRO.",
      "Os números do INMETRO — consumo anual, IDRS, Classe e o Registro — e a divergência entre o código da loja e o código do registro, quando houver.",
    );
    expect(() => construirPacote(dossie(), copiado, link, contexto())).toThrow(
      /corpo\.md, linha \d+: esta frase é instrução do modelo/,
    );
    const comentado = `<!--\nResposta direta nas primeiras linhas: instrução só para quem escreve.\n-->\n\n${corpoDeFixture()}`;
    expect(() =>
      construirPacote(dossie(), comentado, link, contexto()),
    ).not.toThrow();
  });

  it("avisa sobre estrutura pobre do corpo sem bloquear a gravação", () => {
    const paragrafo =
      "O consumo declarado pelo INMETRO permite comparar o gasto anual com outros aparelhos da mesma capacidade e da mesma tensão.";
    const ruim = [
      "## O que os dados mostram",
      "",
      paragrafo,
      "",
      "{{oferta}}",
      "",
      "## O que os dados mostram",
      "",
      paragrafo,
    ].join("\n");
    const avisos = analisarQualidadeDoCorpo(ruim).join("\n");
    expect(avisos).toContain("H2 repetido");
    expect(avisos).toContain("parágrafo repetido");
    expect(avisos).toContain("seção(ões) H2");
    expect(avisos).toContain("Veredito");
    expect(avisos).toContain("Fontes:");
    expect(analisarQualidadeDoCorpo(corpoDeFixture())).toEqual([]);

    const pacote = construirPacote(
      dossie(),
      corpoDeFixture().replace("## Veredito", "## Próximos passos"),
      link,
      contexto(),
    );
    expect(pacote.avisos.join("\n")).toContain("Veredito");
    expect(pacote.mdx).toContain("## Próximos passos");
  });

  it("valida placeholder sob o H2 declarado e avisa imagem declarada sem uso", () => {
    const errado = corpoDeFixture().replace(
      `## ${SECAO_FIGURA}`,
      "## Outra seção qualquer",
    );
    expect(() => construirPacote(dossie(), errado, link, contexto())).toThrow(
      /fluxo-de-ar\.webp.*"O que o split faz no quarto".*"Outra seção qualquer"/,
    );
    expect(() =>
      construirPacote(
        dossie(),
        `Texto antes do H2.\n\n{{imagem:fluxo-de-ar.webp}}\n\n## Seção A\n\nTexto A.\n\n{{oferta}}\n\n## Seção B\n\nFim.\n`,
        link,
        contexto(),
      ),
    ).toThrow(/fora de uma seção H2/);

    const pacote = construirPacote(
      dossie({
        imagens: [
          ...dossie().imagens,
          {
            arquivo: "nao-usada.webp",
            secao: SECAO_FIGURA,
            alt: "Imagem que não entra no corpo",
            prompt: PROMPT_FIGURA,
          },
        ],
      }),
      corpoDeFixture(),
      link,
      contexto({
        arquivos: [
          "abertura.webp",
          "fluxo-de-ar.webp",
          "nao-usada.webp",
          "extra-ignorado.webp",
        ],
      }),
    );
    expect(pacote.avisos.join("\n")).toContain("nao-usada.webp");
    expect(pacote.avisos.join("\n")).toContain("não será copiada");
    expect(pacote.copias.map((copia) => copia.destino)).toEqual([
      "abertura.webp",
      "fluxo-de-ar.webp",
    ]);
    expect(pacote.mdx).not.toContain("nao-usada.webp");
    expect(pacote.mdx).not.toContain("extra-ignorado.webp");
  });

  it("valida o marcador {{oferta}} e insere no ponto médio quando falta", () => {
    const semMarcador = corpoDeFixture().replace("\n\n{{oferta}}\n", "\n");
    const pacote = construirPacote(dossie(), semMarcador, link, contexto());
    expect(pacote.avisos.join("\n")).toMatch(
      /faltava o marcador \{\{oferta\}\}/,
    );
    expect(pacote.avisos.join("\n")).toContain("ponto médio");
    const chamada = `<OfertaMeio aparelhoId="${APARELHO}" />`;
    expect(pacote.mdx).toContain(chamada);
    expect(pacote.mdx.indexOf(chamada)).toBeLessThan(
      pacote.mdx.indexOf("## O que os dados oficiais mostram"),
    );

    expect(() =>
      construirPacote(
        dossie(),
        `{{oferta}}\n\n## Seção A\n\nTexto A.\n\n## Seção B\n\nTexto B.\n`,
        link,
        contexto(),
      ),
    ).toThrow(/entre a primeira e a última seção/);
    expect(() =>
      construirPacote(
        dossie(),
        `## Seção A\n\nTexto A.\n\n## Seção B\n\nTexto B.\n\n{{oferta}}\n`,
        link,
        contexto(),
      ),
    ).toThrow(/entre a primeira e a última seção/);
    const dois = corpoDeFixture().replace(
      "\n\n{{oferta}}\n",
      "\n\n{{oferta}}\n\n{{oferta}}\n",
    );
    expect(() => construirPacote(dossie(), dois, link, contexto())).toThrow(
      /uma única vez/,
    );
    expect(() =>
      construirPacote(
        dossie(),
        `## ${SECAO_FIGURA}\n\nTexto {{oferta}} aqui.\n\n## Fim\n\nFim.\n`,
        link,
        contexto(),
      ),
    ).toThrow(/sozinho na linha/);
    expect(() =>
      construirPacote(dossie(), "## Seção única\n\nTexto.\n", link, contexto()),
    ).toThrow(/menos de dois H2/);
  });

  it("pula figura do corpo com p sem copiar, importar nem quebrar a oferta", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
      { pular: new Set(["fluxo-de-ar.webp"]) },
    );
    expect(pacote.copias).toEqual([
      { origem: "abertura.webp", destino: "abertura.webp" },
    ]);
    expect(pacote.figurasNoCorpo).toBe(0);
    expect(pacote.mdx).not.toContain("fluxo-de-ar.webp");
    expect(pacote.mdx).not.toContain("{{imagem:");
    expect(pacote.mdx).toContain(`<OfertaMeio aparelhoId="${APARELHO}" />`);
    expect(pacote.avisos).toEqual([]);
    expect(() =>
      construirPacote(dossie(), corpoDeFixture(), link, contexto(), {
        pular: new Set(["abertura.webp"]),
      }),
    ).toThrow(/abertura.*não pode ser pulada/);
  });

  it("pula figura em imagens/ com placeholder pelo nome achatado sem resíduo", () => {
    const abertura = dossie().imagens[0];
    expect(abertura).toBeDefined();
    if (abertura === undefined) {
      return;
    }
    const pacote = construirPacote(
      dossie({
        imagens: [
          abertura,
          {
            arquivo: "imagens/fluxo-de-ar.webp",
            secao: SECAO_FIGURA,
            alt: "Saídas de ar do painel do split",
            prompt: PROMPT_FIGURA,
          },
        ],
      }),
      corpoDeFixture(),
      link,
      contexto({ arquivos: ["abertura.webp"] }),
      { pular: new Set(["imagens/fluxo-de-ar.webp"]) },
    );
    expect(pacote.copias).toEqual([
      { origem: "abertura.webp", destino: "abertura.webp" },
    ]);
    expect(pacote.figurasNoCorpo).toBe(0);
    expect(pacote.mdx).not.toContain("fluxo-de-ar.webp");
    expect(pacote.mdx).not.toContain("{{imagem:");
    expect(pacote.avisos).toEqual([]);
  });

  it("bloqueia título com terminação repetida e nomeia a Análise em conflito", () => {
    expect(() =>
      construirPacote(
        dossie({ titulo: "Outro Split 9.000 BTUs: Vale a Pena!" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/LG Dual Inverter AI Voice 9\.000 BTUs: vale a pena\?/);
    expect(() =>
      construirPacote(
        dossie({ titulo: "Marca X: VALE A PENA" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).toThrow(/vale a pena/);
    expect(() =>
      construirPacote(
        dossie({ titulo: "Marca X: silêncio no quarto" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).not.toThrow();
    expect(() =>
      construirPacote(
        dossie({ titulo: "Marca X: com pena" }),
        corpoDeFixture(),
        link,
        contexto(),
      ),
    ).not.toThrow();
    expect(
      conflitoDeTerminacao("Outro: vale a pena", TITULOS_PUBLICADOS),
    ).toMatchObject({
      sufixo: "vale a pena",
      existente: { slug: "lg-dual-inverter-ai-voice-9000-analise" },
    });
    expect(
      conflitoDeTerminacao("Outro: silêncio no quarto", TITULOS_PUBLICADOS),
    ).toBeUndefined();
  });

  it("mantém o contrato do build aceitando imagemFoco em Análise antiga", () => {
    const pacote = construirPacote(
      dossie(),
      corpoDeFixture(),
      link,
      contexto(),
    );
    expect(pacote.frontmatter.imagemFoco).toBeUndefined();
    expect(() =>
      validarAnalises([{ ...pacote.frontmatter, imagemFoco: "50% 60%" }]),
    ).not.toThrow();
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

  it("remove só a pasta de imagens e recusa caminho fora da raiz", () => {
    const raiz = temporario();
    const pasta = join(raiz, "src/assets/analises/analise-fixture");
    mkdirSync(pasta, { recursive: true });
    writeFileSync(join(pasta, "abertura.webp"), WEBP);
    writeFileSync(join(pasta, "fluxo-de-ar.webp"), WEBP);

    const removida = excluirPastaDeImagensDaAnalise({
      pastaDeImagens: "src/assets/analises/analise-fixture",
      raizSite: raiz,
    });
    expect(removida).toEqual({
      pastaDeImagens: "src/assets/analises/analise-fixture",
      imagensRemovidas: 2,
    });
    expect(existsSync(pasta)).toBe(false);
    expect(
      excluirPastaDeImagensDaAnalise({
        pastaDeImagens: "src/assets/analises/analise-fixture",
        raizSite: raiz,
      }),
    ).toEqual({ imagensRemovidas: 0 });
    expect(() =>
      excluirPastaDeImagensDaAnalise({
        pastaDeImagens: "src/content/analises",
        raizSite: raiz,
      }),
    ).toThrow(/fora de src\/assets\/analises/);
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

describe("briefing e pasta de trabalho (ticket 152)", () => {
  it("separa links por vírgula, ponto e vírgula, espaço e quebra de linha", () => {
    expect(
      separarLinks(
        "https://a.com/1, https://b.com/2;\nhttps://c.com/3  https://d.com/4",
      ),
    ).toEqual([
      "https://a.com/1",
      "https://b.com/2",
      "https://c.com/3",
      "https://d.com/4",
    ]);
    expect(
      separarLinks(
        "www.samsung.com.br/aparelholink , www.mercadolivre.com.br/aparelholink ; www.mercadolivre.com.br/afiliadoid/123",
      ),
    ).toEqual([
      "https://www.samsung.com.br/aparelholink",
      "https://www.mercadolivre.com.br/aparelholink",
      "https://www.mercadolivre.com.br/afiliadoid/123",
    ]);
    expect(separarLinks("  \n ")).toEqual([]);
  });

  it("reconhece o primeiro link de afiliado válido entre os informados", () => {
    expect(
      reconhecerLinkDeAfiliado([
        "https://loja-qualquer.com.br/p",
        "https://meli.la/1xcRzDb",
      ]),
    ).toEqual({ url: "https://meli.la/1xcRzDb", loja: "Mercado Livre" });
    expect(reconhecerLinkDeAfiliado(["https://amzn.to/45abcde"])).toEqual({
      url: "https://amzn.to/45abcde",
      loja: "Amazon",
    });
    expect(
      reconhecerLinkDeAfiliado([
        "www.samsung.com.br/aparelholink",
        "www.mercadolivre.com.br/aparelholink",
      ]),
    ).toEqual({
      url: "https://www.mercadolivre.com.br/aparelholink",
      loja: "Mercado Livre",
    });
    expect(reconhecerLinkDeAfiliado(["amzn.to/45abcde"])).toEqual({
      url: "https://amzn.to/45abcde",
      loja: "Amazon",
    });
    expect(
      reconhecerLinkDeAfiliado(["https://loja-qualquer.com.br/p"]),
    ).toBeUndefined();
    expect(reconhecerLinkDeAfiliado([])).toBeUndefined();
    // Link que se diz Mercado Livre mas aponta para outro host é ignorado.
    expect(
      reconhecerLinkDeAfiliado(["http://meli.la/1xcRzDb"]),
    ).toBeUndefined();
  });

  it("monta o briefing com links, data, instruções e sem conteúdo do agente", () => {
    const briefing = montarBriefing({
      links: ["https://loja.com/p", "https://meli.la/1xcRzDb"],
      data: "2026-12-10",
      pasta: "/tmp/pasta-de-trabalho",
    });
    expect(briefing).toContain("2026-12-10");
    expect(briefing).toContain("- https://loja.com/p");
    expect(briefing).toContain("- https://meli.la/1xcRzDb");
    expect(briefing).toContain("pnpm aparelho:buscar");
    expect(briefing).toContain("dossie.json");
    expect(briefing).toContain("corpo.md");
    expect(briefing).toContain("{{oferta}}");
    expect(briefing).toContain("{{imagem:arquivo.webp}}");
    expect(briefing).toContain('"Abertura"');
    expect(briefing).toContain("/tmp/pasta-de-trabalho");
  });

  it("cria a pasta de trabalho, detecta o par dossiê/corpo e limpa preservando o .gitkeep", () => {
    const base = temporario();
    const pasta = join(base, "nova-pasta", "aninhada");
    expect(temDossieECorpo(pasta)).toBe(false);
    garantirPastaTrabalho(pasta, { gitkeep: true });
    expect(existsSync(join(pasta, ".gitkeep"))).toBe(true);
    expect(temDossieECorpo(pasta)).toBe(false);

    writeFileSync(join(pasta, "dossie.json"), "{}");
    writeFileSync(join(pasta, "corpo.md"), "## Seção\n");
    expect(temDossieECorpo(pasta)).toBe(true);

    gravarBriefing(pasta, "# briefing\n");
    expect(readFileSync(join(pasta, "briefing.md"), "utf8")).toBe(
      "# briefing\n",
    );
    expect(listarArquivosDaPasta(pasta)).toEqual([
      ".gitkeep",
      "briefing.md",
      "corpo.md",
      "dossie.json",
    ]);

    const removidos = limparPastaDeTrabalho(pasta);
    expect(removidos).toEqual(["briefing.md", "corpo.md", "dossie.json"]);
    expect(existsSync(join(pasta, ".gitkeep"))).toBe(true);
    expect(listarArquivosDaPasta(pasta)).toEqual([".gitkeep"]);
    expect(limparPastaDeTrabalho(join(base, "nao-existe"))).toEqual([]);
  });
});

describe("templates de dossiê e corpo (ticket 153)", () => {
  const raizRepo = fileURLToPath(new URL("../../../", import.meta.url));
  const lerTemplate = (nome: string): string =>
    readFileSync(join(raizRepo, "docs", "templates", nome), "utf8");
  const semComentariosJson = (texto: string): string =>
    texto
      .split(/\r?\n/)
      .filter((linha) => !linha.trim().startsWith("//"))
      .join("\n");

  it("o exemplo de dossiê e corpo passa no contrato da Nova Análise", () => {
    const dossieTemplate = JSON.parse(
      semComentariosJson(lerTemplate("dossie.json.template")),
    ) as Record<string, unknown>;
    const imagens = dossieTemplate.imagens as {
      arquivo: string;
      secao: string;
      alt: string;
      prompt: string;
      foco?: unknown;
    }[];

    expect(dossieTemplate).not.toHaveProperty("foco");
    expect(String(dossieTemplate.titulo)).not.toMatch(/vale a pena\?/i);
    expect(imagens.length).toBeGreaterThanOrEqual(2);
    for (const imagem of imagens) {
      expect(imagem.secao).not.toBe("");
      expect(imagem.prompt.length).toBeGreaterThanOrEqual(
        PROMPT_MINIMO_CARACTERES,
      );
      expect(imagem.prompt).toMatch(/\d{1,2}:\d{1,2}|\d{3,4}\s*[x×]\s*\d{3,4}/);
      expect(imagem).not.toHaveProperty("foco");
    }

    const corpo = lerTemplate("corpo.md.template").replace(
      /<!--[\s\S]*?-->/g,
      "",
    );
    expect(corpo).toContain("{{oferta}}");
    expect(corpo).toContain("{{imagem:fluxo-de-ar.webp}}");

    const pacote = construirPacote(
      dossieTemplate,
      corpo,
      link,
      contexto({
        aparelhos: [
          {
            id: String(dossieTemplate.aparelhoId),
            marca: "MARCA",
            modelo: "MODELO",
            capacidadesBtu: [12000],
          },
        ],
        arquivos: imagens.map((imagem) => imagem.arquivo),
      }),
    );

    expect(pacote.avisos).toEqual([]);
    expect(pacote.figurasNoCorpo).toBe(imagens.length - 1);
    expect(pacote.copias.map((copia) => copia.destino)).toEqual(
      imagens.map((imagem) => imagem.arquivo),
    );
    expect(pacote.mdx).toContain(
      `<OfertaMeio aparelhoId="${dossieTemplate.aparelhoId}" />`,
    );
    expect(pacote.mdx).not.toContain("imagemFoco:");
    expect(pacote.mdx).not.toContain("foco:");
  });
});
