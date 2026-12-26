/**
 * Nova Análise (tickets 124 e 152): a parte pura do caminho **dossiê → MDX +
 * imagens + Oferta**. O dossiê é um insumo de trabalho (não publicado):
 * `dossie.json` (metadados e a lista de imagens com seção e prompt),
 * `corpo.md` (a prosa, com os placeholders `{{imagem:arquivo.webp}}` e o
 * marcador `{{oferta}}`) e as imagens WebP na mesma pasta ou em `imagens/`.
 *
 * O módulo não lê arquivo, não escreve arquivo, não chama LLM/API e não usa
 * rede: recebe o dossiê já parseado, o corpo, o link de afiliado e o conjunto
 * de arquivos da pasta, valida tudo e devolve o MDX, o frontmatter, a Oferta, a
 * lista de imagens a copiar e os avisos. O script `scripts/criacao-analise.ts`
 * faz o I/O e `scripts/selecao.ts` conduz o wizard.
 */
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { type AnaliseFrontmatter, validarAnalises } from "./analises.ts";
import { type Oferta, validarOfertas } from "./ofertas.ts";

/** O nome fixo dos arquivos de texto do fluxo de trabalho. */
export const ARQUIVO_DOSSIE = "dossie.json";
export const ARQUIVO_CORPO = "corpo.md";
export const ARQUIVO_BRIEFING = "briefing.md";

/** O nome da pasta de trabalho padrão, na raiz do repositório (ticket 152). */
export const PASTA_TRABALHO_LOCAL = "local";

/** O marcador que coloca a Oferta do meio no corpo (ticket 151). */
export const MARCADOR_OFERTA = "{{oferta}}";

/** A seção reservada à imagem de abertura no campo `secao`. */
export const SECAO_ABERTURA = "Abertura";

/** As lojas aceitas no link de afiliado, na grafia que o site publica. */
export const LOJAS_AFILIADO = ["Mercado Livre", "Amazon"] as const;
export type LojaAfiliado = (typeof LOJAS_AFILIADO)[number];

/** O slug vira nome de arquivo e URL: minúsculo, números e hífens simples. */
const FORMATO_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const FORMATO_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

const FORMATO_PLACEHOLDER = /^\s*\{\{imagem:(.+?)\}\}\s*$/;

const FORMATO_LINHA_OFERTA = /^\s*\{\{oferta\}\}\s*$/;

/**
 * O mínimo de um `prompt` de imagem (ticket 161): texto completo para gerar a
 * figura com fidelidade ao aparelho real, e não uma legenda curta. A resolução
 * ou a proporção ideal também é obrigatória — as Análises publicadas usam
 * fontes entre 1376 e 2736 px de largura, com proporções variadas (~1,5–2,2:1).
 */
export const PROMPT_MINIMO_CARACTERES = 80;

const RESOLUCAO_NO_PROMPT = /\b\d{3,4}\s*[x×]\s*\d{3,4}\b/i;
const PROPORCAO_NO_PROMPT = /\b\d{1,2}\s*:\s*\d{1,2}\b/;

/**
 * O alerta de estrutura curta: as Análises publicadas têm 10 e 15 H2
 * (núcleo fixo + seções variáveis). Abaixo de 5 H2 o wizard avisa que o corpo
 * está muito curto, sem bloquear quem tem um produto simples.
 */
export const MINIMO_SECOES_ALERTA = 5;

/**
 * Frases que o template antigo de `corpo.md` trazia como instrução e que não
 * são prosa de Análise. O wizard recusa esse texto copiado para o arquivo
 * publicado não herdar instruções de modelo.
 */
const FRASES_DE_INSTRUCAO_DO_MODELO: readonly RegExp[] = [
  /Resposta direta nas primeiras linhas:/i,
  /Dado oficial, alegação de fabricante e estimativa editorial ficam separados/i,
  /Os números do INMETRO — consumo anual, IDRS, Classe/i,
  /Uma seção sobre o que mais pesa neste aparelho/i,
  /Subseção \(H3\) quando um recurso precisa de mais espaço/i,
  /A conta aberta: consumo anual do INMETRO/i,
  /Deixe claro que é uma estimativa/i,
  /Conectividade, filtro ou modo de energia, só quando existirem no SKU analisado/i,
  /Para quem o aparelho faz sentido, para quem não faz e o que ficou de fora/i,
  /INMETRO \(Registro e tabela\), ficha técnica da fabricante e a data das consultas/i,
];

/**
 * Remove comentários HTML preservando as quebras de linha, para que os
 * números de linha das mensagens continuem os do arquivo original. O
 * template de `corpo.md` usa comentários só para orientar quem escreve.
 */
function semComentariosHtml(texto: string): string {
  return texto.replace(/<!--[\s\S]*?-->/g, (bloco) =>
    bloco.replace(/[^\n]/g, ""),
  );
}

/** A raiz das imagens de Análise, relativa a `apps/site/src`. */
export const RAIZ_IMAGENS_ANALISES = "assets/analises";

/**
 * O prefixo do campo `imagem` do frontmatter, que é relativo a `src/assets`:
 * `analises/<pasta>/<arquivo>.webp` (não a `src`). O import do MDX usa
 * `../../assets/analises/...`, mas o frontmatter e a exclusão usam este prefixo.
 */
export const RAIZ_IMAGENS_NO_FRONTMATTER = "analises";

/** A raiz das Análises publicadas, relativa a `apps/site`. */
export const RAIZ_ANALISES = "src/content/analises";

/** Uma imagem declarada no dossiê. */
export interface ImagemDossie {
  /** Caminho relativo à pasta do dossiê (`abertura.webp` ou `imagens/x.webp`). */
  arquivo: string;
  /** O H2 onde a figura aparece; para a abertura, `"Abertura"`. */
  secao: string;
  /** Texto alternativo da figura. */
  alt: string;
  /** Legenda da figura; sem ela a figura não tem `<figcaption>`. */
  legenda?: string;
  /** Texto para gerar a imagem (orientação de produção). */
  prompt: string;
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

/** Uma Análise já publicada, para a regra de terminação repetida do título. */
export interface TituloDeAnalise {
  slug?: string;
  titulo: string;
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
  /** Títulos das Análises já publicadas, para a terminação (2+ palavras). */
  titulosExistentes: readonly TituloDeAnalise[];
  /** Aparelhos que já têm Análise. */
  aparelhosComAnalise: ReadonlySet<string>;
  /** Aparelhos que já têm Oferta. */
  aparelhosComOferta: ReadonlySet<string>;
  /** Os arquivos presentes na pasta do dossiê, com caminho relativo. */
  arquivos: ReadonlySet<string>;
}

/** Opções do construtor para o wizard (pré-validação e checklist). */
export interface OpcoesPacote {
  /**
   * Aceita imagens ainda ausentes da pasta. O wizard valida o contrato antes
   * da checklist e só exige os arquivos depois de cada pergunta.
   */
  permitirAusentes?: boolean;
  /** Imagens do corpo puladas no checklist (`p`): sem figura, import ou cópia. */
  pular?: ReadonlySet<string>;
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
  /** Avisos não impeditivos (imagem declarada sem uso, marcador inserido). */
  avisos: string[];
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

/** Normaliza um título em palavras: sem caixa, acentos nem pontuação. */
function normalizarPalavras(valor: string): string[] {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((palavra) => palavra !== "");
}

/**
 * Procura uma terminação de 2 ou mais palavras do título que se repita no fim
 * de outra Análise publicada (ticket 152). As duas Análises antigas continuam
 * publicadas; a regra vale para um título novo.
 */
export function conflitoDeTerminacao(
  titulo: string,
  existentes: readonly TituloDeAnalise[],
): { sufixo: string; existente: TituloDeAnalise } | undefined {
  const palavras = normalizarPalavras(titulo);
  for (const existente of existentes) {
    const outras = normalizarPalavras(existente.titulo);
    const limite = Math.min(palavras.length, outras.length);
    for (let tamanho = limite; tamanho >= 2; tamanho -= 1) {
      const sufixo = palavras.slice(-tamanho);
      const outro = outras.slice(-tamanho);
      if (sufixo.every((palavra, indice) => palavra === outro[indice])) {
        return { sufixo: sufixo.join(" "), existente };
      }
    }
  }
  return undefined;
}

/** Tira marcação simples (HTML, links, ênfase/código) do texto de um H2. */
function limparMarkup(valor: string): string {
  return valor
    .replace(/<[^>]*>/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** O texto de um H2 (`## ...`) sem markup, ou `undefined` para outra linha. */
function tituloDoH2(linha: string): string | undefined {
  const encontrado = /^\s{0,3}##\s+(.+?)\s*#*\s*$/.exec(linha);
  return encontrado === null ? undefined : limparMarkup(encontrado[1] ?? "");
}

function arquivoPulado(arquivo: string, pular: ReadonlySet<string>): boolean {
  return pular.has(arquivo) || pular.has(nomeDoArquivo(arquivo));
}

function estaPulada(imagem: ImagemDossie, pular: ReadonlySet<string>): boolean {
  return arquivoPulado(imagem.arquivo, pular);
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
 * Completa com `https://` um link colado sem esquema (`www.loja.com.br/...`),
 * mantendo intactos os que já trazem protocolo. A validação continua recusando
 * `http://` explícito; o esquema só é inferido quando o usuário o omitiu.
 */
function urlComEsquema(bruto: string): string {
  const url = texto(bruto);
  if (url === "" || /^[a-z][a-z0-9+.-]*:\/\//i.test(url)) {
    return url;
  }
  return `https://${url}`;
}

/**
 * A loja reconhecida pela URL do link de afiliado — `null` quando não dá para
 * afirmar qual é. Aceita o link com ou sem `https://`; o wizard pergunta em
 * vez de adivinhar (ticket 124).
 */
export function lojaPorUrl(url: string): LojaAfiliado | null {
  let endereco: URL;
  try {
    endereco = new URL(urlComEsquema(url));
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
  const url = urlComEsquema(texto(link.url));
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
      `Link de afiliado: a URL não é válida: ${url}. Copie o link completo, começando por www. ou https://.`,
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

/**
 * Separa os links digitados no briefing (vírgula, ponto e vírgula, espaço ou
 * quebra de linha) em uma lista e completa com `https://` os que vieram sem
 * esquema (`www.loja.com.br/...`), sem rede nem acesso ao disco.
 */
export function separarLinks(resposta: string): string[] {
  return resposta
    .split(/[\s,;]+/)
    .map((item) => urlComEsquema(item))
    .filter((item) => item !== "");
}

/**
 * Reconhece o primeiro link de afiliado válido do Mercado Livre ou da Amazon
 * entre os links informados (ticket 152), com ou sem `https://` explícito.
 * Sem nenhum reconhecido, devolve `undefined` e o wizard pergunta link e loja
 * como antes.
 */
export function reconhecerLinkDeAfiliado(
  links: readonly string[],
): { url: string; loja: LojaAfiliado } | undefined {
  for (const bruto of links) {
    const url = urlComEsquema(bruto);
    const loja = lojaPorUrl(url);
    if (loja === null) {
      continue;
    }
    try {
      return validarLink({ url, loja });
    } catch {}
  }
  return undefined;
}

function lerImagens(
  valor: unknown,
  arquivos: ReadonlySet<string>,
  permitirAusentes: boolean,
  pular: ReadonlySet<string> = new Set<string>(),
): ImagemDossie[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error(
      "Dossiê: `imagens`: liste ao menos a imagem de abertura, com `arquivo`, `secao`, `alt` e `prompt`.",
    );
  }
  const imagens: ImagemDossie[] = [];
  const nomes = new Set<string>();
  valor.forEach((item, indice) => {
    const onde = `imagens[${indice}]`;
    const bruto = objeto(item);
    if (bruto === undefined) {
      throw new Error(
        `Dossiê: ${onde}: precisa ser um objeto com arquivo, secao, alt e prompt.`,
      );
    }
    if (bruto.foco !== undefined) {
      throw new Error(
        `Dossiê: ${onde}: \`foco\` não faz parte do fluxo novo de criação. Remova o campo do dossie.json.`,
      );
    }
    const arquivo = validarCaminhoDaImagem(bruto.arquivo, onde);
    if (
      !permitirAusentes &&
      !arquivoPulado(arquivo, pular) &&
      !arquivos.has(arquivo)
    ) {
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
    const secao = texto(bruto.secao);
    if (secao === "") {
      throw new Error(
        `Dossiê: ${onde}: \`secao\` é obrigatória — use o texto do H2 onde a figura aparece (ou "${SECAO_ABERTURA}" para a abertura).`,
      );
    }
    const alt = texto(bruto.alt);
    if (alt === "") {
      throw new Error(
        `Dossiê: ${onde}: \`alt\` é obrigatório — descreva a imagem para quem não a vê.`,
      );
    }
    const prompt = texto(bruto.prompt);
    if (prompt === "") {
      throw new Error(
        `Dossiê: ${onde}: \`prompt\` é obrigatório — descreva a imagem para gerar ${arquivo}.`,
      );
    }
    if (prompt.length < PROMPT_MINIMO_CARACTERES) {
      throw new Error(
        `Dossiê: ${onde}: \`prompt\` está curto (${prompt.length} caracteres; mínimo ${PROMPT_MINIMO_CARACTERES}) — escreva o pedido completo para gerar ${arquivo} com fidelidade: assunto e modelo exato, ângulo, composição, iluminação, fundo, estilo e restrições (sem texto ou logotipo inventado, sem marca-d'água), além da resolução ou proporção ideal.`,
      );
    }
    if (
      !RESOLUCAO_NO_PROMPT.test(prompt) &&
      !PROPORCAO_NO_PROMPT.test(prompt)
    ) {
      throw new Error(
        `Dossiê: ${onde}: \`prompt\` precisa informar a resolução ou a proporção ideal da imagem para gerar ${arquivo} (ex.: "proporção 3:2, 1800×1200 px" ou "16:9, 1920×1080 px").`,
      );
    }
    const imagem: ImagemDossie = { arquivo, secao, alt, prompt };
    const legenda = texto(bruto.legenda);
    if (legenda !== "") {
      imagem.legenda = legenda;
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
): { arquivo: string; alt: string; legenda?: string } {
  const abertura = validarCaminhoDaImagem(arquivo, "`imagem`");
  const declarada = imagens.find((imagem) => imagem.arquivo === abertura);
  if (declarada === undefined) {
    throw new Error(
      `Dossiê: \`imagem\`: a abertura ${abertura} também precisa aparecer em \`imagens\`, com secao "${SECAO_ABERTURA}", alt e, se quiser, legenda e prompt.`,
    );
  }
  if (declarada.secao !== SECAO_ABERTURA) {
    throw new Error(
      `Dossiê: \`imagem\`: a abertura ${abertura} precisa ter \`secao\` "${SECAO_ABERTURA}" em \`imagens\`.`,
    );
  }
  const outrasAberturas = imagens.filter(
    (imagem) => imagem.secao === SECAO_ABERTURA && imagem.arquivo !== abertura,
  );
  if (outrasAberturas.length > 0) {
    throw new Error(
      `Dossiê: \`imagens\`: só a imagem de abertura pode usar \`secao\` "${SECAO_ABERTURA}": ${outrasAberturas
        .map((imagem) => imagem.arquivo)
        .join(", ")}.`,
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
  return {
    arquivo: abertura,
    alt,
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
 * Valida o marcador `{{oferta}}` antes de montar o corpo (ticket 152): exige
 * exatamente um, entre a primeira e a última seção H2; se faltar, insere no
 * ponto médio dos H2 com aviso; mais de um ou fora do meio é erro.
 */
function prepararMarcadorDeOferta(linhas: readonly string[]): {
  linhas: string[];
  avisos: string[];
} {
  const avisos: string[] = [];
  const marcadores: number[] = [];
  linhas.forEach((linha, indice) => {
    if (linha.includes(MARCADOR_OFERTA) && !FORMATO_LINHA_OFERTA.test(linha)) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: o marcador ${MARCADOR_OFERTA} precisa ficar sozinho na linha.`,
      );
    }
    if (FORMATO_LINHA_OFERTA.test(linha)) {
      marcadores.push(indice);
    }
  });
  const h2 = linhas
    .map((linha, indice) => ({ indice, titulo: tituloDoH2(linha) }))
    .filter(
      (item): item is { indice: number; titulo: string } =>
        item.titulo !== undefined,
    );
  if (marcadores.length > 1) {
    throw new Error(
      `corpo.md: o marcador ${MARCADOR_OFERTA} deve aparecer uma única vez no meio do corpo; encontrei ${marcadores.length}.`,
    );
  }
  if (marcadores.length === 1) {
    const indice = marcadores[0] as number;
    const antes = h2.filter((item) => item.indice < indice).length;
    const depois = h2.filter((item) => item.indice > indice).length;
    if (antes < 1 || depois < 1) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: o marcador ${MARCADOR_OFERTA} precisa ficar entre a primeira e a última seção, com pelo menos um H2 antes e um depois.`,
      );
    }
    return { linhas: [...linhas], avisos };
  }
  if (h2.length < 2) {
    throw new Error(
      `corpo.md: falta o marcador ${MARCADOR_OFERTA} e há menos de dois H2 para inseri-lo no ponto médio das seções.`,
    );
  }
  const alvo = h2[Math.floor(h2.length / 2)] as {
    indice: number;
    titulo: string;
  };
  const proximas = [...linhas];
  proximas.splice(alvo.indice, 0, MARCADOR_OFERTA);
  avisos.push(
    `corpo.md: faltava o marcador ${MARCADOR_OFERTA}; ele foi inserido no ponto médio das seções, antes de "## ${alvo.titulo}".`,
  );
  return { linhas: proximas, avisos };
}

/**
 * Substitui cada `{{imagem:arquivo.webp}}` do corpo por uma figura e o
 * `{{oferta}}` pela chamada da Oferta do meio. O placeholder precisa ficar
 * sozinho na linha e sob o H2 declarado em `secao`; a abertura é inserida pelo
 * script no topo e não pode aparecer de novo no corpo. Imagens puladas no
 * checklist (`p`) saem com o marcador, sem figura nem import. As variáveis de
 * import saem na ordem de primeira aparição: `fotoAbertura`, `foto1`, `foto2`...
 */
function montarCorpo(
  linhas: readonly string[],
  imagens: readonly ImagemDossie[],
  abertura: string,
  aparelhoId: string,
  pular: ReadonlySet<string>,
): {
  corpoMontado: string;
  usadas: ImagemDossie[];
  variaveis: Map<string, string>;
  avisos: string[];
} {
  const usadas: ImagemDossie[] = [];
  const figuras = new Map<string, string>();
  const variaveis = new Map<string, string>([[abertura, "fotoAbertura"]]);
  const montadas: string[] = [];
  const puladas = new Set<string>();
  const avisos: string[] = [];
  let secaoAtual: string | undefined;

  linhas.forEach((linha, indice) => {
    const h2 = tituloDoH2(linha);
    if (h2 !== undefined) {
      secaoAtual = h2;
      montadas.push(linha);
      return;
    }
    if (FORMATO_LINHA_OFERTA.test(linha)) {
      montadas.push(`<OfertaMeio aparelhoId="${aparelhoId}" />`);
      return;
    }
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
        `corpo.md, linha ${indice + 1}: a imagem ${arquivo} não está em \`imagens\` no dossie.json. Declare o arquivo (com secao, alt e prompt) ou corrija o placeholder.`,
      );
    }
    if (declarada.arquivo === abertura) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: ${arquivo} é a imagem de abertura e o script já a coloca no topo. Remova o placeholder.`,
      );
    }
    if (estaPulada(declarada, pular)) {
      puladas.add(declarada.arquivo);
      return;
    }
    const secaoDeclarada = limparMarkup(declarada.secao);
    if (secaoAtual === undefined || secaoAtual !== secaoDeclarada) {
      const onde =
        secaoAtual === undefined
          ? "fora de uma seção H2"
          : `sob o H2 "${secaoAtual}"`;
      throw new Error(
        `corpo.md, linha ${indice + 1}: a figura ${declarada.arquivo} está declarada para a seção "${declarada.secao}", mas aparece ${onde}. Mova o placeholder para o H2 declarado em \`secao\` ou corrija o dossie.json.`,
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

  const semUso = imagens.filter(
    (imagem) =>
      imagem.arquivo !== abertura &&
      !estaPulada(imagem, pular) &&
      !puladas.has(imagem.arquivo) &&
      !usadas.some((usada) => usada.arquivo === imagem.arquivo),
  );
  for (const imagem of semUso) {
    avisos.push(
      `corpo.md: a imagem ${imagem.arquivo} está declarada em \`imagens\` (seção "${imagem.secao}"), mas não é usada no corpo; ela não será copiada.`,
    );
  }

  const corpoMontado = montadas
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { corpoMontado, usadas, variaveis, avisos };
}

function normalizarParagrafo(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function linhaDeBlocoEspecial(linha: string): boolean {
  const aparada = linha.trim();
  return (
    aparada === "" ||
    /^#{1,6}\s/.test(aparada) ||
    /^<(?:section|table|thead|tbody|tr|td|th|figure|div|p|ul|ol|li|blockquote)/i.test(
      aparada,
    ) ||
    /^\{\{(?:imagem:|oferta)/.test(aparada) ||
    /^[-*+]\s/.test(aparada) ||
    /^\d+\.\s/.test(aparada) ||
    aparada.startsWith("|") ||
    aparada.startsWith(">") ||
    aparada.startsWith("![")
  );
}

/**
 * Avisos de qualidade estrutural do corpo (ticket 161), sem bloquear:
 * H2 repetido, parágrafo repetido entre seções, poucas seções H2, falta de
 * Veredito ou da linha "Fontes:". As referências publicadas servem de piso.
 */
export function analisarQualidadeDoCorpo(corpo: string): string[] {
  const linhas = semComentariosHtml(corpo).split(/\r?\n/);
  const avisos: string[] = [];
  const h2s: { linha: number; titulo: string }[] = [];
  const vistosH2 = new Map<string, number>();
  const paragrafos = new Map<string, number>();
  let bloco: string[] = [];
  let inicioBloco = 0;

  const fecharParagrafo = (): void => {
    const paragrafo = bloco.join(" ").trim();
    bloco = [];
    if (paragrafo === "") {
      return;
    }
    const chave = normalizarParagrafo(paragrafo);
    if (chave.length < 80) {
      return;
    }
    const anterior = paragrafos.get(chave);
    if (anterior !== undefined) {
      avisos.push(
        `corpo.md, linha ${inicioBloco + 1}: parágrafo repetido (já aparece na linha ${anterior}); consolide ou reescreva para não repetir a mesma prosa em seções diferentes.`,
      );
      return;
    }
    paragrafos.set(chave, inicioBloco + 1);
  };

  linhas.forEach((linha, indice) => {
    const h2 = tituloDoH2(linha);
    if (h2 !== undefined) {
      fecharParagrafo();
      h2s.push({ linha: indice + 1, titulo: h2 });
      const chave = normalizarPalavras(h2).join(" ");
      const anterior = vistosH2.get(chave);
      if (anterior !== undefined) {
        avisos.push(
          `corpo.md, linha ${indice + 1}: H2 repetido ("${h2}") — já aparece na linha ${anterior}; cada seção deve ter um título próprio.`,
        );
      } else {
        vistosH2.set(chave, indice + 1);
      }
      return;
    }
    if (linhaDeBlocoEspecial(linha)) {
      fecharParagrafo();
      return;
    }
    if (bloco.length === 0) {
      inicioBloco = indice;
    }
    bloco.push(linha.trim());
  });
  fecharParagrafo();

  if (h2s.length < MINIMO_SECOES_ALERTA) {
    avisos.push(
      `corpo.md: só ${h2s.length} seção(ões) H2; o padrão das Análises publicadas tem 10–15 (núcleo fixo + 3 a 6 seções variáveis). Amplie o texto se o aparelho tiver recursos, consumo e pontos de atenção a contar.`,
    );
  }
  const temVeredito = h2s.some(({ titulo }) =>
    normalizarPalavras(titulo).includes("veredito"),
  );
  if (!temVeredito) {
    avisos.push(
      "corpo.md: falta uma seção H2 de Veredito com para quem faz sentido, para quem não faz e os links da ficha técnica e da capacidade.",
    );
  }
  if (!/\bFontes\s*:/i.test(semComentariosHtml(corpo))) {
    avisos.push(
      'corpo.md: falta a linha "Fontes:" com as páginas oficiais consultadas, o registro INMETRO e a data.',
    );
  }
  return avisos;
}

function serializarFrontmatter(frontmatter: AnaliseFrontmatter): string {
  return [
    "---",
    `aparelhoId: ${frontmatter.aparelhoId}`,
    `slug: ${frontmatter.slug}`,
    `titulo: ${JSON.stringify(frontmatter.titulo)}`,
    `descricao: ${JSON.stringify(frontmatter.descricao)}`,
    `data: ${frontmatter.data}`,
    `imagem: ${frontmatter.imagem}`,
    `imagemAlt: ${JSON.stringify(frontmatter.imagemAlt)}`,
    "---",
  ].join("\n");
}

/** O texto do briefing que o agente lê para gerar `dossie.json` e `corpo.md`. */
export function montarBriefing(entrada: {
  links: readonly string[];
  data: string;
  /** A pasta de trabalho mostrada ao agente. */
  pasta?: string;
  /** O link de afiliado escolhido quando não veio na lista de links. */
  linkAfiliado?: { url: string; loja: string };
}): string {
  const linhas = [
    "# Briefing — Nova Análise",
    "",
    `Data: ${entrada.data}`,
    "",
    "## Links do produto",
    "",
    ...entrada.links.map((link) => `- ${link}`),
  ];
  const linkAfiliado = entrada.linkAfiliado;
  if (
    linkAfiliado !== undefined &&
    !entrada.links.some(
      (link) => urlComEsquema(link) === urlComEsquema(linkAfiliado.url),
    )
  ) {
    linhas.push(
      `- Link de afiliado (${linkAfiliado.loja}): ${linkAfiliado.url}`,
    );
  }
  const pasta =
    entrada.pasta === undefined || entrada.pasta === ""
      ? `${PASTA_TRABALHO_LOCAL}/`
      : entrada.pasta;
  linhas.push(
    "",
    "## Orientação para o agente",
    "",
    `Leia este briefing, identifique o Aparelho e o \`aparelhoId\` na base publicada (\`pnpm aparelho:buscar "<marca ou modelo>"\`), busque a ficha técnica oficial e o registro no INMETRO e gere em ${pasta} os arquivos \`dossie.json\` e \`corpo.md\`, seguindo \`docs/templates/dossie.json.template\`, \`docs/templates/corpo.md.template\` e \`docs/agents/como-escrever-uma-analise.md\`.`,
    "",
    "- **Qualidade e porte:** siga o nível das Análises publicadas (LG Dual Inverter AI Voice 9.000 e Samsung WindFree AI Pro 12.000): prosa editorial própria, 10–15 seções H2 (núcleo fixo + 3 a 6 seções variáveis conforme o aparelho), tabela comparativa INMETRO × fabricante, H3 para detalhes ou perguntas rápidas (FAQ), bullets nos recursos, pontos de atenção antes de comprar e Veredito com links para a ficha (`/aparelhos/<aparelhoId>/`) e para a lista da capacidade (`/aparelhos/?btu=<capacidade>`), terminando com a linha `Fontes:` (páginas oficiais, registro INMETRO e data). Não repita H2 nem parágrafos entre seções e não copie a sequência de outra Análise.",
    "",
    "- **Não copie o template:** as frases e comentários de `corpo.md.template` são instruções, não prosa. O wizard recusa frases de instrução do modelo e avisa sobre H2 ou parágrafo repetido, corpo com poucas seções e falta de Veredito ou `Fontes:`; escreva o texto específico deste aparelho e dos dados reais consultados.",
    "",
    '- `dossie.json`: `aparelhoId`, `slug`, `titulo`, `descricao`, `data`, `imagem` e `imagemAlt`, mais `imagens`; cada item declara `arquivo`, `secao` (o texto do H2 onde a figura aparece; a abertura usa "Abertura"), `alt`, `legenda` (opcional) e `prompt`. O `prompt` precisa ser um pedido completo para gerar a imagem com fidelidade ao aparelho real: assunto e modelo exato, ângulo, composição, iluminação, fundo, estilo, restrições (sem texto ou logotipo inventado, sem marca-d\'água) e a resolução ou proporção ideal (ex.: "proporção 3:2, resolução ideal 1800×1200 px" ou "16:9, 1920×1080 px"); mínimo de 80 caracteres. Não use `foco`.',
    "- `corpo.md`: a prosa completa da Análise, com os placeholders `{{imagem:arquivo.webp}}` sozinhos na linha e sob o H2 declarado em `secao`, e exatamente um marcador `{{oferta}}` entre a primeira e a última seção. Escreva o corpo inteiro substituindo cada comentário e cada frase do template por texto real; comentários HTML são ignorados pelo script, mas não deixe instruções no corpo.",
    "",
    "As imagens são `.webp` e ficam na pasta de trabalho; só as declaradas em `imagens` são copiadas. O título novo precisa de uma terminação própria, sem repetir as 2+ palavras finais de outra Análise publicada. O script não chama LLM/API nem faz rede: ele valida, guia, copia e grava o que você escrever; prompts fracos (curtos ou sem resolução/proporção) e frases de instrução do modelo são recusados antes de gravar.",
    "",
  );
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
  opcoes: OpcoesPacote = {},
): PacoteAnalise {
  const pular = opcoes.pular ?? new Set<string>();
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
  const conflito = conflitoDeTerminacao(titulo, contexto.titulosExistentes);
  if (conflito !== undefined) {
    const { sufixo, existente } = conflito;
    const referencia =
      existente.slug === undefined || existente.slug === ""
        ? `"${existente.titulo}"`
        : `"${existente.titulo}" (${existente.slug})`;
    throw new Error(
      `Dossiê: \`titulo\`: a terminação "${sufixo}" repete a de outra Análise publicada — ${referencia}. Dê ao título uma terminação própria.`,
    );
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

  const imagens = lerImagens(
    dossieBruto.imagens,
    contexto.arquivos,
    opcoes.permitirAusentes === true,
    pular,
  );
  const abertura = lerAbertura(
    dossieBruto.imagem,
    imagens,
    dossieBruto.imagemAlt,
  );
  const aberturaDeclarada = imagens.find(
    (imagem) => imagem.arquivo === abertura.arquivo,
  );
  if (aberturaDeclarada !== undefined && estaPulada(aberturaDeclarada, pular)) {
    throw new Error(
      `Checklist: a imagem de abertura ${abertura.arquivo} é obrigatória e não pode ser pulada.`,
    );
  }

  const corpoSemComentarios = semComentariosHtml(corpo);
  if (corpoSemComentarios.trim() === "") {
    throw new Error(
      `corpo.md está vazio. Escreva a prosa da Análise — o script não inventa texto.`,
    );
  }
  const linhasDoCorpo = corpoSemComentarios.split(/\r?\n/);
  linhasDoCorpo.forEach((linha, indice) => {
    const instrucao = FRASES_DE_INSTRUCAO_DO_MODELO.some((padrao) =>
      padrao.test(linha),
    );
    if (instrucao) {
      throw new Error(
        `corpo.md, linha ${indice + 1}: esta frase é instrução do modelo, não prosa da Análise ("${linha.trim()}"). Escreva o texto real sobre o aparelho com os dados oficiais e apague as instruções do template.`,
      );
    }
  });
  const avisosDeQualidade = analisarQualidadeDoCorpo(corpoSemComentarios);

  const preparado = prepararMarcadorDeOferta(linhasDoCorpo);
  const {
    corpoMontado,
    usadas,
    variaveis,
    avisos: avisosDoCorpo,
  } = montarCorpo(
    preparado.linhas,
    imagens,
    abertura.arquivo,
    aparelhoId,
    pular,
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
    imagem: `${RAIZ_IMAGENS_NO_FRONTMATTER}/${slug}/${nomeDoArquivo(abertura.arquivo)}`,
    imagemAlt: abertura.alt,
  };
  validarAnalises([frontmatter]);

  const dirImagens = `${RAIZ_IMAGENS_ANALISES}/${slug}`;
  const imports = [
    'import { Image } from "astro:assets";',
    `import fotoAbertura from "../../${dirImagens}/${nomeDoArquivo(abertura.arquivo)}";`,
    ...usadas.map(
      (imagem) =>
        `import ${variaveis.get(imagem.arquivo)} from "../../${dirImagens}/${nomeDoArquivo(imagem.arquivo)}";`,
    ),
    'import OfertaMeio from "../../components/OfertaMeio.astro";',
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
    avisos: [...preparado.avisos, ...avisosDoCorpo, ...avisosDeQualidade],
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
  if (partes.length !== 3 || partes[0] !== RAIZ_IMAGENS_NO_FRONTMATTER) {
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
