/**
 * Nova Análise (ticket 124): a parte pura do caminho **pasta de dossiê →
 * MDX + imagens + Oferta**. O dossiê é um insumo de trabalho (não publicado):
 * `dossie.json` (metadados e lista de imagens), `corpo.md` (a prosa, com
 * placeholders `{{imagem:arquivo.webp}}`) e as imagens WebP na mesma pasta ou
 * em `imagens/`.
 *
 * O módulo não lê arquivo, não escreve arquivo, não chama LLM/API e não usa
 * rede: recebe o dossiê já parseado, o corpo e o conjunto de arquivos da pasta,
 * valida tudo e devolve o MDX, o frontmatter, a Oferta e a lista de imagens a
 * copiar. O script `scripts/criacao-analise.ts` faz o I/O e
 * `scripts/selecao.ts` conduz o wizard.
 */
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { type AnaliseFrontmatter, validarAnalises } from "./analises.ts";
import { type Oferta, validarOfertas } from "./ofertas.ts";

/** O nome fixo dos dois arquivos de texto do dossiê. */
export const ARQUIVO_DOSSIE = "dossie.json";
export const ARQUIVO_CORPO = "corpo.md";

/** As lojas aceitas no link de afiliado, na grafia que o site publica. */
export const LOJAS_AFILIADO = ["Mercado Livre", "Amazon"] as const;
export type LojaAfiliado = (typeof LOJAS_AFILIADO)[number];

/** O ponto focal aceito no dossiê: o mesmo formato do frontmatter. */
const FORMATO_FOCO = /^(\d{1,3})% (\d{1,3})%$/;

/** O slug vira nome de arquivo e URL: minúsculo, números e hífens simples. */
const FORMATO_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const FORMATO_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

const FORMATO_PLACEHOLDER = /^\s*\{\{imagem:(.+?)\}\}\s*$/;

/** A raiz das imagens de Análise, relativa a `apps/site/src`. */
export const RAIZ_IMAGENS_ANALISES = "assets/analises";

/** A raiz das Análises publicadas, relativa a `apps/site`. */
export const RAIZ_ANALISES = "src/content/analises";

/** Uma imagem declarada no dossiê. */
export interface ImagemDossie {
  /** Caminho relativo à pasta do dossiê (`abertura.webp` ou `imagens/x.webp`). */
  arquivo: string;
  /** Texto alternativo da figura. */
  alt: string;
  /** Ponto focal da abertura (`"50% 60%"`); só vale na abertura. */
  foco?: string;
  /** Legenda da figura; sem ela a figura não tem `<figcaption>`. */
  legenda?: string;
  /** Marca a imagem como abertura (precisa coincidir com `imagem`). */
  abertura?: boolean;
}

/** O dossiê normalizado, depois da validação. */
export interface Dossie {
  aparelhoId: string;
  slug: string;
  titulo: string;
  descricao: string;
  data: string;
  imagem: string;
  imagemAlt: string;
  imagens: ImagemDossie[];
}

/** O que o módulo precisa saber da base e do conteúdo já publicado. */
export interface ContextoDossie {
  /** A base servida (`consulta.json`): encontra o Aparelho e valida o id. */
  aparelhos: readonly Pick<
    ItemConsulta,
    "id" | "marca" | "modelo" | "capacidadesBtu"
  >[];
  /** Slugs das Análises já publicadas. */
  slugsExistentes: readonly string[];
  /** Aparelhos que já têm Análise. */
  aparelhosComAnalise: ReadonlySet<string>;
  /** Aparelhos que já têm Oferta. */
  aparelhosComOferta: ReadonlySet<string>;
  /** Os arquivos presentes na pasta do dossiê, com caminho relativo. */
  arquivos: ReadonlySet<string>;
}

/** O link de afiliado informado no wizard (loja opcional: pode vir da URL). */
export interface LinkAfiliado {
  url: string;
  loja?: string;
}

/** Uma imagem a copiar do dossiê para `src/assets/analises/<slug>/`. */
export interface CopiaDeImagem {
  /** Caminho relativo à pasta do dossiê. */
  origem: string;
  /** Caminho relativo a `apps/site/src/assets/analises/<slug>/`. */
  destino: string;
}

/** O pacote pronto para gravar — nada nele depende de I/O. */
export interface PacoteAnalise {
  dossie: Dossie;
  aparelho: Pick<ItemConsulta, "id" | "marca" | "modelo" | "capacidadesBtu">;
  frontmatter: AnaliseFrontmatter;
  /** O conteúdo completo do `.mdx`, já com frontmatter, imports e figuras. */
  mdx: string;
  oferta: Oferta;
  copias: CopiaDeImagem[];
  /** Caminho do MDX relativo a `apps/site`. */
  caminhoMdx: string;
  /** Pasta das imagens relativa a `apps/site/src`. */
  caminhoImagens: string;
  /** Quantas figuras o corpo tem, sem contar a abertura. */
  figurasNoCorpo: number;
}

const numero = new Intl.NumberFormat("pt-BR");

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function objeto(valor: unknown): Record<string, unknown> | undefined {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : undefined;
}

function ehWebp(arquivo: string): boolean {
  return arquivo.toLowerCase().endsWith(".webp");
}

/** O nome do arquivo no destino: a pasta do dossiê é achatada. */
function nomeDoArquivo(arquivo: string): string {
  return arquivo.split("/").pop() ?? arquivo;
}

/** Um caminho relativo seguro: sem raiz absoluta, sem `..` e com `.webp`. */
function validarCaminhoDaImagem(arquivo: unknown, onde: string): string {
  const valor = texto(arquivo);
  if (valor === "") {
    throw new Error(`Dossiê: ${onde}: informe o arquivo da imagem.`);
  }
  if (
    valor.startsWith("/") ||
    /^[A-Za-z]:/.test(valor) ||
    valor.split("/").includes("..")
  ) {
    throw new Error(
      `Dossiê: ${onde}: o caminho precisa ser relativo à pasta do dossiê, sem \`..\`: ${valor}.`,
    );
  }
  if (!ehWebp(valor)) {
    throw new Error(
      `Dossiê: ${onde}: as imagens precisam ser WebP (.webp): ${valor}. Converta o arquivo e atualize o dossie.json.`,
    );
  }
  return valor;
}

function validarFoco(valor: unknown, onde: string): string | undefined {
  if (valor === undefined || valor === null || texto(valor) === "") {
    return undefined;
  }
  const foco = texto(valor);
  const partes = FORMATO_FOCO.exec(foco);
  const horizontal = Number(partes?.[1]);
  const vertical = Number(partes?.[2]);
  if (
    partes === null ||
    !Number.isInteger(horizontal) ||
    !Number.isInteger(vertical) ||
    horizontal < 0 ||
    horizontal > 100 ||
    vertical < 0 ||
    vertical > 100
  ) {
    throw new Error(
      `Dossiê: ${onde}: \`foco\` precisa seguir "X% Y%" com valores de 0 a 100: ${foco}.`,
    );
  }
  return foco;
}

/** `true` quando a data existe no calendário (não só no formato). */
function dataValida(valor: string): boolean {
  const partes = FORMATO_DATA.exec(valor);
  if (partes === null) {
    return false;
  }
  const [ano, mes, dia] = [
    Number(partes[1]),
    Number(partes[2]),
    Number(partes[3]),
  ];
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

/**
 * A loja reconhecida pela URL do link de afiliado — `null` quando não dá para
 * afirmar qual é. O wizard pergunta em vez de adivinhar (ticket 124).
 */
export function lojaPorUrl(url: string): LojaAfiliado | null {
  let endereco: URL;
  try {
    endereco = new URL(url);
  } catch {
    return null;
  }
  const host = endereco.hostname.toLowerCase();
  if (
    host === "meli.la" ||
    host === "mercadolivre.com.br" ||
    host.endsWith(".mercadolivre.com.br") ||
    host === "mercadolivre.com" ||
    host.endsWith(".mercadolivre.com")
  ) {
    return "Mercado Livre";
  }
  if (
    host === "amzn.to" ||
    host === "amazon.com.br" ||
    host.endsWith(".amazon.com.br") ||
    host === "amzn.com" ||
    host.endsWith(".amazon.com")
  ) {
    return "Amazon";
  }
  return null;
}

/** A grafia canônica de uma loja digitada, ou `null` se não for uma das duas. */
export function normalizarLoja(valor: string | undefined): LojaAfiliado | null {
  const bruto = texto(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (bruto === "mercado livre" || bruto === "mercadolivre") {
    return "Mercado Livre";
  }
  if (bruto === "amazon") {
    return "Amazon";
  }
  return null;
}

/**
 * Valida o link de afiliado: https, loja conhecida (a informada ou a que a URL
 * revela) e nenhuma contradição entre as duas. A loja é obrigatória quando a
 * URL não a revela.
 */
export function validarLink(link: LinkAfiliado): {
  url: string;
  loja: LojaAfiliado;
} {
  const url = texto(link.url);
  if (url === "") {
    throw new Error(
      "Link de afiliado: informe a URL https do produto no Mercado Livre ou na Amazon.",
    );
  }
  let endereco: URL;
  try {
    endereco = new URL(url);
  } catch {
    throw new Error(
      `Link de afiliado: a URL não é válida: ${url}. Copie o link completo, começando em https://.`,
    );
  }
  if (endereco.protocol !== "https:") {
    throw new Error(
      `Link de afiliado: a URL precisa começar em https://: ${url}.`,
    );
  }
  const daUrl = lojaPorUrl(url);
  const informada = normalizarLoja(link.loja);
  if (daUrl !== null && informada !== null && daUrl !== informada) {
    throw new Error(
      `Link de afiliado: a URL é do ${daUrl}, mas você informou ${informada}. Corrija a URL ou a loja.`,
    );
  }
  const loja = informada ?? daUrl;
  if (loja === null) {
    throw new Error(
      `Link de afiliado: não deu para reconhecer a loja em ${endereco.hostname}. Informe a loja (Mercado Livre ou Amazon) para o script não adivinhar.`,
    );
  }
  return { url, loja };
}

function lerImagens(
  valor: unknown,
  arquivos: ReadonlySet<string>,
): ImagemDossie[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error(
      "Dossiê: `imagens`: liste ao menos a imagem de abertura, com `arquivo` e `alt`.",
    );
  }
  const imagens: ImagemDossie[] = [];
  const nomes = new Set<string>();
  valor.forEach((item, indice) => {
    const onde = `imagens[${indice}]`;
    const bruto = objeto(item);
    if (bruto === undefined) {
      throw new Error(
        `Dossiê: ${onde}: precisa ser um objeto com arquivo e alt.`,
      );
    }
    const arquivo = validarCaminhoDaImagem(bruto.arquivo, onde);
    if (!arquivos.has(arquivo)) {
      throw new Error(
        `Dossiê: ${onde}: a imagem não existe na pasta: ${arquivo}. Confira o caminho e o nome do arquivo.`,
      );
    }
    const nome = nomeDoArquivo(arquivo);
    if (nomes.has(nome.toLowerCase())) {
      throw new Error(
        `Dossiê: ${onde}: duas imagens com o mesmo nome de arquivo: ${nome}. As imagens vão para uma pasta só no site; renomeie uma delas.`,
      );
    }
    nomes.add(nome.toLowerCase());
    const alt = texto(bruto.alt);
    if (alt === "") {
      throw new Error(
        `Dossiê: ${onde}: \`alt\` é obrigatório — descreva a imagem para quem não a vê.`,
      );
    }
    const imagem: ImagemDossie = { arquivo, alt };
    const foco = validarFoco(bruto.foco, onde);
    if (foco !== undefined) {
      imagem.foco = foco;
    }
    const legenda = texto(bruto.legenda);
    if (legenda !== "") {
      imagem.legenda = legenda;
    }
    if (bruto.abertura !== undefined) {
      if (typeof bruto.abertura !== "boolean") {
        throw new Error(
          `Dossiê: ${onde}: \`abertura\` é true ou false (sem aspas).`,
        );
      }
      imagem.abertura = bruto.abertura;
    }
    imagens.push(imagem);
  });
  return imagens;
}

/** A imagem de abertura: o `arquivo` igual a `imagem`, conferido na lista. */
function lerAbertura(
  arquivo: unknown,
  imagens: readonly ImagemDossie[],
  imagemAlt: unknown,
): { arquivo: string; alt: string; foco?: string; legenda?: string } {
  const abertura = validarCaminhoDaImagem(arquivo, "`imagem`");
  const declarada = imagens.find((imagem) => imagem.arquivo === abertura);
  if (declarada === undefined) {
    throw new Error(
      `Dossiê: \`imagem\`: a abertura ${abertura} também precisa aparecer em \`imagens\`, com alt e, se quiser, legenda e foco.`,
    );
  }
  const marcadas = imagens.filter((imagem) => imagem.abertura === true);
  if (marcadas.length > 1) {
    throw new Error(
      "Dossiê: `imagens`: só uma imagem pode ter `abertura: true`.",
    );
  }
  if (marcadas.length === 1 && marcadas[0]?.arquivo !== abertura) {
    throw new Error(
      `Dossiê: \`abertura: true\` está em ${marcadas[0]?.arquivo}, mas \`imagem\` aponta ${abertura}. Deixe as duas no mesmo arquivo.`,
    );
  }
  const alt = texto(imagemAlt);
  if (alt === "") {
    throw new Error(
      "Dossiê: `imagemAlt` é obrigatório — descreva a imagem de abertura para quem não a vê.",
    );
  }
  if (declarada.alt !== alt) {
    throw new Error(
      `Dossiê: \`imagemAlt\` não bate com o \`alt\` da abertura em \`imagens\` (${abertura}). Use o mesmo texto nos dois campos.`,
    );
  }
  const comFoco = imagens.filter(
    (imagem) => imagem.foco !== undefined && imagem.arquivo !== abertura,
  );
  if (comFoco.length > 0) {
    throw new Error(
      `Dossiê: \`foco\` vale só na abertura: ${comFoco
        .map((imagem) => imagem.arquivo)
        .join(", ")}. Remova o campo ou faça dessas a abertura.`,
    );
  }
  return {
    arquivo: abertura,
    alt,
    foco: declarada.foco,
    legenda: declarada.legenda,
  };
}

function figura(
  variavel: string,
  alt: string,
  opcoes: { abertura: boolean; legenda?: string },
): string {
  const linhas = [
    '<figure class="analise-figura">',
    "  <Image",
    `    src={${variavel}}`,
    `    alt=${JSON.stringify(alt)}`,
    "    widths={[480, 720, 1080, 1440]}",
    '    sizes="(min-width: 68rem) 60rem, 100vw"',
    `    loading="${opcoes.abertura ? "eager" : "lazy"}"`,
    '    decoding="async"',
    "  />",
  ];
  if (opcoes.legenda !== undefined) {
    linhas.push("  <figcaption>", `    ${opcoes.legenda}`, "  </figcaption>");
  }
  linhas.push("</figure>");
  return linhas.join("\n");
}

/**
 * Substitui cada `{{imagem:arquivo.webp}}` do corpo por uma figura. O
 * placeholder precisa ocupar a linha sozinha — no meio de um parágrafo ele
 * quebraria a leitura. A abertura é inserida pelo script no topo e não pode
 * aparecer de novo no corpo. As variáveis de import saem na ordem de primeira
 * aparição: `fotoAbertura`, `foto1`, `foto2`...
 */
function montarCorpo(
  corpo: string,
  imagens: readonly ImagemDossie[],
  abertura: string,
): {
  corpoMontado: string;
  usadas: ImagemDossie[];
  variaveis: Map<string, string>;
} {
  const linhas = corpo.split(/\r?\n/);
  const usadas: ImagemDossie[] = [];
  const figuras = new Map<string, string>();
  const variaveis = new Map<string, string>([[abertura, "fotoAbertura"]]);
  const montadas: string[] = [];

  linhas.forEach((linha, indice) => {
    if (!linha.includes("{{imagem:")) {
      montadas.push(linha);
      return;
    }
    const encontrado = FORMATO_PLACEHOLDER.exec(linha);
    if (encontrado === null) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: o placeholder {{imagem:...}} precisa ficar sozinho na linha, numa linha só. Mova-o para o lugar da figura.`,
      );
    }
    // O placeholder aceita o caminho do dossiê (`imagens/x.webp`) ou o nome
    // achatado (`x.webp`); os nomes são únicos, então não há ambiguidade.
    const arquivo = texto(encontrado[1]);
    const declarada =
      imagens.find((imagem) => imagem.arquivo === arquivo) ??
      imagens.find((imagem) => nomeDoArquivo(imagem.arquivo) === arquivo);
    if (declarada === undefined) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: a imagem ${arquivo} não está em \`imagens\` no dossie.json. Declare o arquivo (com alt) ou corrija o placeholder.`,
      );
    }
    if (declarada.arquivo === abertura) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: ${arquivo} é a imagem de abertura e o script já a coloca no topo. Remova o placeholder.`,
      );
    }
    const chave = declarada.arquivo;
    const existente = figuras.get(chave);
    if (existente !== undefined) {
      montadas.push(existente);
      return;
    }
    usadas.push(declarada);
    const variavel = `foto${usadas.length}`;
    variaveis.set(chave, variavel);
    const textoFigura = figura(variavel, declarada.alt, {
      abertura: false,
      legenda: declarada.legenda,
    });
    figuras.set(chave, textoFigura);
    montadas.push(textoFigura);
  });

  return { corpoMontado: montadas.join("\n").trim(), usadas, variaveis };
}

function serializarFrontmatter(frontmatter: AnaliseFrontmatter): string {
  const linhas = [
    "---",
    `aparelhoId: ${frontmatter.aparelhoId}`,
    `slug: ${frontmatter.slug}`,
    `titulo: ${JSON.stringify(frontmatter.titulo)}`,
    `descricao: ${JSON.stringify(frontmatter.descricao)}`,
    `data: ${frontmatter.data}`,
    `imagem: ${frontmatter.imagem}`,
    `imagemAlt: ${JSON.stringify(frontmatter.imagemAlt)}`,
  ];
  if (frontmatter.imagemFoco !== undefined) {
    linhas.push(`imagemFoco: ${JSON.stringify(frontmatter.imagemFoco)}`);
  }
  linhas.push("---");
  return linhas.join("\n");
}

/**
 * Valida o dossiê e monta o pacote de publicação: frontmatter, MDX (imports,
 * figura de abertura e corpo com os placeholders substituídos), Oferta e a
 * lista de cópias de imagem. Em erro, lança com o campo/arquivo na mensagem —
 * nada é gravado, porque nada aqui toca o disco.
 */
export function construirPacote(
  entrada: unknown,
  corpo: string,
  link: LinkAfiliado,
  contexto: ContextoDossie,
): PacoteAnalise {
  const dossieBruto = objeto(entrada);
  if (dossieBruto === undefined) {
    throw new Error(
      `Dossiê: ${ARQUIVO_DOSSIE} precisa ser um objeto JSON com os campos da Análise.`,
    );
  }

  const aparelhoId = texto(dossieBruto.aparelhoId);
  if (aparelhoId === "") {
    throw new Error(
      `Dossiê: \`aparelhoId\` é obrigatório. Encontre o id com pnpm aparelho:buscar "<marca ou modelo>".`,
    );
  }
  const aparelho = contexto.aparelhos.find((item) => item.id === aparelhoId);
  if (aparelho === undefined) {
    throw new Error(
      `Dossiê: \`aparelhoId\` ${aparelhoId} não existe na base publicada. Rode pnpm build (ou confira o id com pnpm aparelho:buscar) e corrija o dossie.json.`,
    );
  }

  const slug = texto(dossieBruto.slug);
  if (slug === "") {
    throw new Error(
      "Dossiê: `slug` é obrigatório — é o nome da URL (/analises/<slug>/) e do arquivo MDX.",
    );
  }
  if (!FORMATO_SLUG.test(slug)) {
    throw new Error(
      `Dossiê: \`slug\`: use minúsculas, números e hífens simples (ex.: marca-modelo-12000-analise): ${slug}.`,
    );
  }
  if (contexto.slugsExistentes.includes(slug)) {
    throw new Error(
      `Dossiê: \`slug\`: já existe uma Análise com o slug ${slug}. Escolha outro slug.`,
    );
  }

  if (contexto.aparelhosComAnalise.has(aparelhoId)) {
    throw new Error(
      `Dossiê: o Aparelho ${aparelho.marca} ${aparelho.modelo} (${aparelhoId}) já tem Análise publicada. Para publicar outra, edite a existente; para este Aparelho, o caminho é a Oferta.`,
    );
  }
  if (contexto.aparelhosComOferta.has(aparelhoId)) {
    throw new Error(
      `Dossiê: o Aparelho ${aparelho.marca} ${aparelho.modelo} (${aparelhoId}) já tem Oferta em ofertas.json. Corrija a Oferta existente no menu Ofertas em vez de criar outra.`,
    );
  }

  const titulo = texto(dossieBruto.titulo);
  if (titulo === "") {
    throw new Error("Dossiê: `titulo` é obrigatório — é o H1 da Análise.");
  }
  const descricao = texto(dossieBruto.descricao);
  if (descricao === "") {
    throw new Error(
      "Dossiê: `descricao` é obrigatório — é a meta description da Análise.",
    );
  }
  const data = texto(dossieBruto.data);
  if (data === "") {
    throw new Error(
      "Dossiê: `data` é obrigatória, no formato YYYY-MM-DD. Sem valor, o wizard usa hoje.",
    );
  }
  if (!dataValida(data)) {
    throw new Error(
      `Dossiê: \`data\` precisa ser uma data real no formato YYYY-MM-DD: ${data}.`,
    );
  }

  const imagens = lerImagens(dossieBruto.imagens, contexto.arquivos);
  const abertura = lerAbertura(
    dossieBruto.imagem,
    imagens,
    dossieBruto.imagemAlt,
  );

  const corpoLimpo = corpo.trim();
  if (corpoLimpo === "") {
    throw new Error(
      `corpo.md está vazio. Escreva a prosa da Análise — o script não inventa texto.`,
    );
  }

  const { corpoMontado, usadas, variaveis } = montarCorpo(
    corpoLimpo,
    imagens,
    abertura.arquivo,
  );

  const { url, loja } = validarLink(link);
  const oferta: Oferta = { aparelhoId, loja, url };
  validarOfertas([oferta], new Set(contexto.aparelhos.map((item) => item.id)));

  const frontmatter: AnaliseFrontmatter = {
    aparelhoId,
    slug,
    titulo,
    descricao,
    data,
    imagem: `${RAIZ_IMAGENS_ANALISES}/${slug}/${nomeDoArquivo(abertura.arquivo)}`,
    imagemAlt: abertura.alt,
  };
  if (abertura.foco !== undefined) {
    frontmatter.imagemFoco = abertura.foco;
  }
  validarAnalises([frontmatter]);

  const dirImagens = `${RAIZ_IMAGENS_ANALISES}/${slug}`;
  const imports = [
    'import { Image } from "astro:assets";',
    `import fotoAbertura from "../../${dirImagens}/${nomeDoArquivo(abertura.arquivo)}";`,
    ...usadas.map(
      (imagem) =>
        `import ${variaveis.get(imagem.arquivo)} from "../../${dirImagens}/${nomeDoArquivo(imagem.arquivo)}";`,
    ),
  ];

  const mdx = [
    serializarFrontmatter(frontmatter),
    "",
    ...imports,
    "",
    figura("fotoAbertura", abertura.alt, {
      abertura: true,
      legenda: abertura.legenda,
    }),
    "",
    corpoMontado,
    "",
  ].join("\n");

  return {
    dossie: {
      aparelhoId,
      slug,
      titulo,
      descricao,
      data,
      imagem: abertura.arquivo,
      imagemAlt: abertura.alt,
      imagens,
    },
    aparelho,
    frontmatter,
    mdx,
    oferta,
    copias: [abertura.arquivo, ...usadas.map((imagem) => imagem.arquivo)].map(
      (arquivo) => ({
        origem: arquivo,
        destino: nomeDoArquivo(arquivo),
      }),
    ),
    caminhoMdx: `${RAIZ_ANALISES}/${slug}.mdx`,
    caminhoImagens: dirImagens,
    figurasNoCorpo: usadas.length,
  };
}

/**
 * As Ofertas com a nova acrescentada ao fim, na ordem do arquivo e sem
 * duplicar o Aparelho. Valida o contrato antes de devolver.
 */
export function ofertasComNovaOferta(
  ofertas: readonly Oferta[],
  oferta: Oferta,
): Oferta[] {
  if (ofertas.some((existente) => existente.aparelhoId === oferta.aparelhoId)) {
    throw new Error(
      `Ofertas: o Aparelho ${oferta.aparelhoId} já tem uma Oferta. Corrija a existente no menu Ofertas.`,
    );
  }
  const proximas = [...ofertas, oferta];
  validarOfertas(proximas);
  return proximas;
}

/**
 * A pasta de imagens de uma Análise publicada, derivada do campo `imagem` do
 * frontmatter (`analises/<pasta>/<arquivo>.webp` →
 * `src/assets/analises/<pasta>`). Devolve `undefined` quando o caminho não está
 * nesse formato: nesse caso a exclusão não apaga pasta nenhuma, em vez de
 * adivinhar.
 */
export function pastaDeImagensDaAnalise(
  imagem: string | undefined,
): string | undefined {
  const caminho = imagem?.trim() ?? "";
  const partes = caminho.split("/");
  if (partes.length !== 3 || partes[0] !== "analises") {
    return undefined;
  }
  const pasta = partes[1] ?? "";
  if (!FORMATO_SLUG.test(pasta) || (partes[2] ?? "") === "") {
    return undefined;
  }
  return `src/${RAIZ_IMAGENS_ANALISES}/${pasta}`;
}

/** A capacidade do Aparelho na forma que as mensagens usam: 12.000 BTU/h. */
export function capacidadesLegiveis(capacidadesBtu: readonly number[]): string {
  const unicas = [...new Set(capacidadesBtu)].sort((a, b) => a - b);
  return unicas
    .map((capacidade) => `${numero.format(capacidade)} BTU/h`)
    .join(" / ");
}

/**
 * O resumo do diff que o wizard mostra antes de gravar: o que é criado, o que
 * é copiado e o que muda em `ofertas.json`.
 */
export function resumirPacote(
  pacote: PacoteAnalise,
  conflitos: readonly string[] = [],
): string {
  const linhas = [
    `Nova Análise: ${pacote.aparelho.marca} ${pacote.aparelho.modelo} — ${capacidadesLegiveis(
      pacote.aparelho.capacidadesBtu,
    )}`,
    `  cria    ${pacote.caminhoMdx}`,
    `  cria    src/${pacote.caminhoImagens}/ (${pacote.copias.length} imagem(ns): ${pacote.copias
      .map((copia) => copia.destino)
      .join(", ")})`,
    `  altera  ofertas.json (+1 Oferta: ${pacote.oferta.loja} — ${pacote.oferta.url})`,
    `Data: ${pacote.dossie.data} · ${pacote.figurasNoCorpo} figura(s) no corpo, além da abertura`,
  ];
  if (conflitos.length > 0) {
    linhas.push(
      `  atenção ${conflitos.length} imagem(ns) já existe(m) em src/${pacote.caminhoImagens}/ e será(ão) sobrescrita(s): ${conflitos.join(", ")}`,
    );
  }
  return linhas.join("\n");
}
