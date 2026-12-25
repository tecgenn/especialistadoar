import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { AnaliseFrontmatter } from "../src/lib/analises.ts";
import { formatarFaixa } from "../src/lib/ficha.ts";
import { formatarCapacidade, formatarClasse } from "../src/lib/home.ts";
import { ICONES } from "../src/lib/icones.ts";
import {
  ASSUNTOS_CONTATO,
  PAGINAS_INSTITUCIONAIS,
} from "../src/lib/institucionais.ts";
import {
  FRASE_OFERTA_FIM,
  FRASE_OFERTA_TOPO,
  MARCADOR_OFERTA,
  nomeAcessivelDoBadgeDaLoja,
  type Oferta,
} from "../src/lib/ofertas.ts";

/**
 * Seam de build (a mais alta) da camada de Análises: um build real do Astro com
 * uma fixture em MDX, fora do conteúdo publicado, e depois o build sem nenhuma
 * Análise. O teste olha só o que sai em `dist/` — página, link bidirecional,
 * sitemap, `analises.json`, JSON-LD, menu e página degradada.
 */

const raizRepo = fileURLToPath(new URL("../../../", import.meta.url));
const siteDir = fileURLToPath(new URL("../", import.meta.url));
const distDir = join(siteDir, "dist");
const dataBuildDir = join(raizRepo, "data", "build");

// Roda o CLI do Astro direto com o Node atual: dispensa shell/pnpm no teste e
// funciona igual em Windows e Linux.
const exigir = createRequire(import.meta.url);
const pacoteAstro = exigir.resolve("astro/package.json");
const binAstro = join(
  dirname(pacoteAstro),
  (JSON.parse(readFileSync(pacoteAstro, "utf8")) as { bin: { astro: string } })
    .bin.astro,
);

interface AparelhoDaBase {
  id: string;
  marca: string;
  modelo: string;
  linhas: number[];
  registros: Array<{ numero: string }>;
}

type AnaliseFixture = AnaliseFrontmatter;

function aparelhosDaBase(): AparelhoDaBase[] {
  return JSON.parse(
    readFileSync(join(dataBuildDir, "aparelhos.json"), "utf8"),
  ) as AparelhoDaBase[];
}

function contarHtml(dir: string): number {
  let total = 0;
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    if (entrada.isDirectory()) {
      total += contarHtml(join(dir, entrada.name));
    } else if (entrada.name.endsWith(".html")) {
      total += 1;
    }
  }
  return total;
}

function lerHtml(...partes: string[]): string {
  return readFileSync(join(distDir, ...partes, "index.html"), "utf8");
}

/** O HTML de uma rota do site a partir do href canônico (`/contato/`). */
function lerHtmlInstitucional(href: string): string {
  return lerHtml(...href.split("/").filter((parte) => parte !== ""));
}

/**
 * Páginas do site sem nenhuma Análise: uma ficha por Aparelho com Dados
 * declarados na Versão atual + `/` + `/aparelhos/` + `/assistente/` (ticket 41)
 * + `/comparar/` (ticket 49) + as três institucionais (ticket 57) + o 404
 * (ticket 85). Derivado da base publicada para que uma nova exportação não
 * deixe o número parado; a curadoria de Análises pode apontar para um id fora
 * da base, então o build sem Análise é o que o teste conta.
 */
const PAGINAS_BASE = aparelhosDaBase().length + 8;

/**
 * O build não gera mais o Pagefind nem a página `/busca/` (ticket 30) e publica
 * os redirecionamentos dos links antigos para a tabela de Aparelhos.
 */
function esperarSemBuscaAntiga(): void {
  expect(existsSync(join(distDir, "pagefind"))).toBe(false);
  expect(existsSync(join(distDir, "busca"))).toBe(false);
  const redirects = readFileSync(join(distDir, "_redirects"), "utf8");
  expect(redirects).toContain("/busca/ /aparelhos/ 301");
  expect(redirects).toContain("/busca /aparelhos/ 301");
}

/** O texto da página com os espaços colapsados, para comparar frases que o
 *  Astro quebra em linhas no HTML. */
function textoDaPagina(html: string): string {
  return html.replace(/\s+/g, " ");
}

/** O texto visível, sem tags — uma etiqueta monta rótulo e valor em spans. */
function textoVisivel(html: string): string {
  return textoDaPagina(html.replace(/<[^>]+>/g, " ")).trim();
}

/**
 * O CSS que o build serve: as folhas em `_astro/` (o Astro deixa de embutir a
 * folha quando ela cresce) mais qualquer `<style>` embutido na página.
 */
function cssDaPagina(html: string): string {
  const embutido = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((achado) => achado[1])
    .join("");
  const arquivos = readdirSync(join(distDir, "_astro"))
    .filter((nome) => nome.endsWith(".css"))
    .map((nome) => readFileSync(join(distDir, "_astro", nome), "utf8"))
    .join("");
  return embutido + arquivos;
}

/**
 * O minificador junta as declarações e pode reordená-las. Esta leitura ignora a
 * ordem para que o teste meça o contrato visual, não a saída do bundler.
 */
function regraCss(css: string, seletor: string): string[] {
  const declaracoes: string[] = [];
  let inicio = css.indexOf(`${seletor}{`);
  expect(inicio, `regra ${seletor} não publicada`).toBeGreaterThan(-1);
  while (inicio !== -1) {
    const fim = css.indexOf("}", inicio);
    expect(fim).toBeGreaterThan(inicio);
    declaracoes.push(
      ...css
        .slice(inicio + seletor.length + 1, fim)
        .split(";")
        .map((declaracao) => declaracao.trim())
        .filter(Boolean),
    );
    inicio = css.indexOf(`${seletor}{`, fim + 1);
  }
  return declaracoes;
}

function conterDeclaracoes(
  css: string,
  seletor: string,
  declaracoes: string[],
): void {
  const regra = regraCss(css, seletor);
  for (const declaracao of declaracoes) {
    expect(regra, `${seletor}: ${declaracao}`).toContain(declaracao);
  }
}

function jsonLdsDaPagina(html: string): Array<Record<string, unknown>> {
  return [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].map((achado) => JSON.parse(achado[1] ?? "{}") as Record<string, unknown>);
}

/** O primeiro bloco JSON-LD da página (o `WebSite` da home, o da própria rota nas demais). */
function jsonLdDaPagina(html: string): Record<string, unknown> {
  const [primeiro] = jsonLdsDaPagina(html);
  expect(primeiro).toBeDefined();
  return primeiro as Record<string, unknown>;
}

type ItemDeNavegacao = "Aparelhos" | "Comparar" | "Assistente" | "Análises";

/**
 * Seam de build do shell global (tickets 67 e 86): a mesma moldura em todas as
 * rotas — skip link primeiro, cabeçalho com o item ativo, largura declarada,
 * rodapé em tinta e metadados sociais completos. Nenhuma imagem é inventada:
 * `og:image` existe só onde há imagem real (a Análise com imagem de abertura).
 */
function conferirShell(
  html: string,
  esperado: {
    ativo: ItemDeNavegacao | null;
    largura: "shell" | "leitura" | "capa";
    /** Tipo de Open Graph da rota: `article` na Análise, `website` nas demais. */
    tipoOg?: "website" | "article";
    /** A Análise com imagem de abertura publica `og:image`; as demais não. */
    imagemSocial?: boolean;
  },
): void {
  expect(html).toContain(`<body data-largura="${esperado.largura}">`);
  expect(html).toContain(`class="shell principal-${esperado.largura}"`);

  // Skip link: primeiro elemento focável do body, leva ao main.
  const corpo = html.slice(html.indexOf("<body"));
  const posicaoSkip = corpo.indexOf('class="skip-link"');
  const posicaoHeader = corpo.indexOf("<header");
  const posicaoMain = corpo.indexOf('<main id="conteudo"');
  expect(posicaoSkip).toBeGreaterThan(-1);
  expect(posicaoSkip).toBeLessThan(posicaoHeader);
  expect(posicaoHeader).toBeLessThan(posicaoMain);
  expect(corpo).toContain('href="#conteudo"');

  // Header: marca com o símbolo inline de ids próprios e o nome, navegação com
  // ícone + rótulo e exatamente um item ativo (tickets 111 e 156).
  expect(html).toContain('<header class="site-header">');
  expect(html).toMatch(
    /<a class="marca" href="\/" data-astro-prefetch(?: data-marca-topo)?>/,
  );
  expect(html).toMatch(
    /<a class="marca"[^>]*>.*<span class="marca-nome"><span>Especialista<\/span> <span class="marca-do-ar">do Ar<\/span><\/span><\/a>/,
  );
  const inicioNav = html.indexOf('<nav class="site-nav"');
  const nav = html.slice(inicioNav, html.indexOf("</nav>", inicioNav));
  const ativos = [
    ...nav.matchAll(
      /aria-current="page"[^>]*>[\s\S]*?<span class="site-nav-rotulo">([^<]+)<\/span>/g,
    ),
  ].map((achado) => achado[1]);
  expect(ativos).toEqual(esperado.ativo === null ? [] : [esperado.ativo]);

  // Rodapé em azul-frio escuro com proveniência, institucionais e um bloco
  // único de transparência com o leitor. A Versão da tabela é publicada uma
  // vez por página, aqui (tickets 95, 100 e 156).
  const { rodape } = conferirVersaoNoRodape(html);
  expect(rodape).toContain('data-superficie="escura"');
  const textoRodape = textoDaPagina(rodape);

  // O favicon é global: o mesmo `<head>` em todas as rotas, inclusive no 404,
  // e os dois arquivos publicados a partir do símbolo da marca (ticket 156).
  const headHtml = html.slice(0, html.indexOf("</head>"));
  expect(headHtml).toContain(
    '<link rel="icon" href="/favicon.ico" sizes="any">',
  );
  expect(headHtml).toContain(
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  );
  for (const arquivoFavicon of ["favicon.ico", "favicon.svg"]) {
    expect(
      existsSync(join(siteDir, "public", arquivoFavicon)),
      `public/${arquivoFavicon} ausente`,
    ).toBe(true);
    expect(
      existsSync(join(distDir, arquivoFavicon)),
      `dist/${arquivoFavicon} ausente`,
    ).toBe(true);
  }
  const faviconSvg = readFileSync(join(distDir, "favicon.svg"), "utf8");
  expect(faviconSvg).toContain(
    '<rect width="48" height="48" rx="10" fill="#082F49"/>',
  );
  expect(faviconSvg).toContain('id="g"');
  expect(faviconSvg).toContain('id="e"');
  expect(faviconSvg).toContain('id="d"');
  expect(faviconSvg).toContain('fill="url(#g)"');
  expect(faviconSvg).toContain('mask="url(#e)"');
  expect(faviconSvg).toContain('mask="url(#d)"');
  const faviconIco = readFileSync(join(distDir, "favicon.ico"));
  expect(faviconIco.readUInt16LE(0)).toBe(0);
  expect(faviconIco.readUInt16LE(2)).toBe(1);
  expect(faviconIco.readUInt16LE(4)).toBeGreaterThanOrEqual(1);

  // A proveniência reformulada (ticket 156): marca com símbolo inline de ids
  // únicos, frase PBE/INMETRO/Portaria 269/2021, linha de fontes com cadeado
  // de traço e link oficial, e o bloco de informações da base.
  expect(rodape).toContain('class="rodape-marca"');
  expect(rodape).toContain('class="rodape-marca-simbolo"');
  expect(rodape).toContain('class="rodape-marca-nome"');
  expect(rodape).toContain('<span class="rodape-marca-do-ar">do Ar</span>');
  expect(rodape).toMatch(/<p class="rodape-marca">[\s\S]*?<\/p>/);
  const marcaRodape =
    /<p class="rodape-marca">[\s\S]*?<\/p>/.exec(rodape)?.[0] ?? "";
  expect(textoVisivel(marcaRodape)).toBe("Especialista do Ar");
  expect(marcaRodape).toContain('viewBox="0 0 48 48"');
  expect(marcaRodape).toContain('aria-hidden="true"');
  expect(marcaRodape).toContain('focusable="false"');
  expect(marcaRodape).toContain("#7DD3FC");
  expect(marcaRodape).toContain("#38BDF8");
  const idsDoRodape = [...marcaRodape.matchAll(/\bid="([^"]+)"/g)].map(
    (achado) => achado[1],
  );
  expect(idsDoRodape).toEqual([
    "rodape-marca-gelo",
    "rodape-marca-esquerda",
    "rodape-marca-direita",
  ]);
  const inicioCabecalho = html.indexOf('<header class="site-header">');
  const cabecalho = html.slice(
    inicioCabecalho,
    html.indexOf("</header>", inicioCabecalho),
  );
  const idsDoCabecalho = [...cabecalho.matchAll(/\bid="([^"]+)"/g)].map(
    (achado) => achado[1],
  );
  expect(idsDoCabecalho).toEqual([
    "marca-gelo",
    "marca-esquerda",
    "marca-direita",
    "menu-navegacao",
  ]);
  for (const id of idsDoRodape) {
    expect(
      idsDoCabecalho,
      `id repetido entre cabeçalho e rodapé: ${id}`,
    ).not.toContain(id);
  }
  const idsDaPagina = [...html.matchAll(/\bid="([^"]+)"/g)].map(
    (achado) => achado[1],
  );
  expect(new Set(idsDaPagina).size, "ids repetidos na página").toBe(
    idsDaPagina.length,
  );
  expect(textoRodape).toContain(
    "Base de dados fundamentada nas informações oficiais do Programa Brasileiro de Etiquetagem (PBE), disponibilizadas pelo INMETRO, conforme a Portaria INMETRO nº 269/2021.",
  );
  const fontes =
    /<p class="rodape-fontes">[\s\S]*?<\/p>/.exec(rodape)?.[0] ?? "";
  expect(fontes, "linha de fontes ausente").toBeTruthy();
  expect(fontes).toContain('class="icone"');
  expect(fontes).toContain('width="16"');
  expect(fontes).toContain('height="16"');
  expect(fontes).toContain('stroke-width="1.5"');
  expect(fontes).toContain(
    "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z",
  );
  expect(fontes).toContain("M8 11V7a4 4 0 0 1 8 0v4");
  expect(textoVisivel(fontes)).toContain(
    "Dados de referência provenientes de fontes públicas oficiais, com histórico de atualização e validação. Consulte a fonte oficial gov.br/inmetro",
  );
  expect(fontes).toContain(
    '<a href="https://www.gov.br/inmetro/pt-br" target="_blank" rel="noopener">gov.br/inmetro</a>',
  );
  expect(rodape).toContain('class="rodape-base-dados"');
  expect(rodape).toContain(
    '<p class="rodape-rotulo">Informações da base de dados</p>',
  );
  expect(rodape).toContain('class="rodape-versao"');
  expect(textoRodape).toContain("Transparência");
  expect(textoRodape).toContain("projeto técnico e editorial independente");
  expect(textoRodape).toContain("Não é filiado ao INMETRO nem ao Procel");
  expect(textoRodape).toContain("não vende produtos diretamente");
  expect(textoRodape).toContain("receber comissão em caso de compra");
  expect(textoRodape).toContain("sem custo adicional ao visitante");
  expect(textoRodape).toContain("Esses links não representam recomendação");
  expect(textoRodape).toContain("A monetização ajuda a manter o projeto");
  expect(rodape.match(/Transparência/g) ?? []).toHaveLength(1);
  for (const pagina of Object.values(PAGINAS_INSTITUCIONAIS)) {
    expect(rodape).toContain(`href="${pagina.href}"`);
  }

  // Metadados sociais completos (ticket 86): tipo, título e descrição são os
  // mesmos da página em todas as rotas; a imagem só existe quando há uma real.
  expect(html).toContain('<meta name="theme-color" content="#F2F5F1">');
  expect(html).toContain(
    `<meta property="og:type" content="${esperado.tipoOg ?? "website"}">`,
  );
  expect(html).toContain(
    '<meta property="og:site_name" content="Especialista do Ar">',
  );
  expect(html).toContain('<meta property="og:locale" content="pt_BR">');
  const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const descricao = html.match(
    /<meta name="description" content="([^"]*)">/,
  )?.[1];
  expect(titulo, "título ausente").toBeTruthy();
  expect(descricao, "description ausente").toBeTruthy();
  const ogTitulo = html.match(
    /<meta property="og:title" content="([^"]*)">/,
  )?.[1];
  expect(ogTitulo).toBe(titulo);
  expect(html).toContain(
    `<meta property="og:description" content="${descricao}">`,
  );
  expect(html).toContain(`<meta name="twitter:title" content="${titulo}">`);
  expect(html).toContain(
    `<meta name="twitter:description" content="${descricao}">`,
  );
  expect(html).toContain(
    `<meta name="twitter:card" content="${esperado.imagemSocial ? "summary_large_image" : "summary"}">`,
  );
  if (esperado.imagemSocial) {
    const imagem = html.match(
      /<meta property="og:image" content="([^"]*)">/,
    )?.[1];
    expect(imagem).toMatch(
      /^https:\/\/especialista-do-ar\.pages\.dev\/_astro\/[\w.-]+\.webp$/,
    );
    expect(html).toContain(`<meta name="twitter:image" content="${imagem}">`);
    expect(html).toContain('<meta property="og:image:alt"');
    expect(html).toContain('<meta name="twitter:image:alt"');
  } else {
    expect(html).not.toContain('property="og:image"');
    expect(html).not.toContain('name="twitter:image"');
  }
}

/**
 * Cabeçalho global (ticket 111): o símbolo desenhado ao lado do nome em serifa,
 * a navegação com ícone de 18 px + rótulo e a exceção da capa. Só a home
 * declara `data-capa` e recebe o script que troca o estado transparente pelo
 * sólido; nas demais rotas a barra já nasce giz.
 */
function conferirCabecalho(
  html: string,
  esperado: { icones: number; marcaAoTopo?: boolean },
): void {
  const inicio = html.indexOf('<header class="site-header">');
  expect(inicio, "cabeçalho ausente").toBeGreaterThan(-1);
  const cabecalho = html.slice(inicio, html.indexOf("</header>", inicio));

  // A marca (Fase 16): logotipo SVG inline à esquerda do título, com "do Ar"
  // em ciano; o nome acessível continua "Especialista do Ar".
  const linkMarcaHtml =
    /<a class="marca"[^>]*>[\s\S]*?<\/a>/.exec(cabecalho)?.[0] ?? "";
  const linkMarca =
    /<a class="marca"[^>]*>([\s\S]*?)<\/a>/.exec(cabecalho)?.[1] ?? "";
  expect(linkMarca).not.toContain("simbolo-marca");
  expect(
    linkMarca
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  ).toBe("Especialista do Ar");
  expect(linkMarcaHtml).toContain('class="marca-logo-svg"');
  expect(linkMarcaHtml).toContain('aria-hidden="true"');
  expect(linkMarcaHtml).toContain('focusable="false"');
  expect(linkMarcaHtml).toContain("#7DD3FC");
  expect(linkMarcaHtml).toContain("#38BDF8");
  expect(linkMarca).toContain('<span class="marca-nome">');
  expect(linkMarca).toContain('<span class="marca-do-ar">do Ar</span>');
  expect(linkMarcaHtml).toContain('href="/"');

  // A marca volta ao topo só na home (ticket 117): o gancho `data-marca-topo`
  // e o script ficam na capa; nas outras rotas o link é um link comum e a URL
  // nunca ganha `#`. Sem JavaScript a navegação para `/` acontece normalmente.
  if (esperado.marcaAoTopo) {
    expect(linkMarcaHtml).toContain("data-marca-topo");
    expect(html).toContain('getElementById("home-titulo")');
    expect(html).toContain(
      'behavior: reduzirMovimento.matches ? "auto" : "smooth"',
    );
    expect(html).toContain("titulo.focus({ preventScroll: true })");
    expect(html).toContain("prefers-reduced-motion: reduce");
  } else {
    expect(linkMarcaHtml).not.toContain("data-marca-topo");
    expect(html).not.toContain("data-marca-topo");
    expect(html).not.toContain('getElementById("home-titulo")');
  }

  // Cada item da navegação é ícone de 18 px + rótulo; o ícone nunca entra na
  // ordem de tabulação nem no nome acessível.
  const itens = [
    ...cabecalho.matchAll(
      /<a href="\/[\w-]+\/" data-astro-prefetch(?: aria-current="page")?><svg class="icone"[^>]*>[\s\S]*?<\/svg><span class="site-nav-rotulo">([^<]+)<\/span><\/a>/g,
    ),
  ];
  expect(itens.map((achado) => achado[1])).toEqual(
    ["Aparelhos", "Comparar", "Assistente", "Análises"].slice(
      0,
      esperado.icones,
    ),
  );
  for (const item of itens) {
    const svg = /<svg class="icone"[^>]*>/.exec(item[0])?.[0] ?? "";
    expect(svg).toContain('width="18"');
    expect(svg).toContain('height="18"');
    expect(svg).toContain('stroke-width="1.5"');
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).toContain('focusable="false"');
  }

  // Menu sanduíche do celular (ticket 112): o botão nasce fechado e aponta
  // para o painel, que traz as mesmas seções da navegação, o atalho de busca
  // e os destinos institucionais no HTML — sem JavaScript ele fica estático,
  // no fluxo, e todos os links continuam alcançáveis.
  const botaoMenu =
    /<button[^>]*data-menu-botao[^>]*>([\s\S]*?)<\/button>/.exec(
      cabecalho,
    )?.[0];
  expect(botaoMenu, "botão de menu ausente").toBeTruthy();
  expect(botaoMenu).toContain('aria-expanded="false"');
  expect(botaoMenu).toContain('aria-controls="menu-navegacao"');
  expect(botaoMenu).toContain('aria-label="Abrir menu de navegação"');
  // Os dois glifos do botão têm 24 px: o menu fechado e o X aberto.
  expect(botaoMenu?.match(/width="24" height="24"/g)).toHaveLength(2);

  const painel = /<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/.exec(
    cabecalho,
  )?.[1];
  expect(painel, "painel de navegação ausente").toBeTruthy();
  expect(cabecalho).toContain('id="menu-navegacao"');
  for (const item of itens) {
    const href = /href="([^"]+)"/.exec(item[0])?.[1];
    expect(painel).toContain(`href="${href}"`);
  }
  const busca = /<a class="menu-busca"[^>]*>([\s\S]*?)<\/a>/.exec(painel ?? "");
  expect(busca, "link de busca ausente").toBeTruthy();
  expect(busca?.[0]).toContain('href="/aparelhos/"');
  expect(busca?.[0]).toContain('width="18"');
  for (const pagina of Object.values(PAGINAS_INSTITUCIONAIS)) {
    expect(painel).toContain(`href="${pagina.href}"`);
  }

  // O cabeçalho é sempre escuro (Fase 16): não há mais estado transparente
  // nem script de rolagem; o protótipo descartável não entra no HTML.
  expect(html).toContain('<html lang="pt-BR">');
  expect(html).not.toContain("data-capa");
  expect(html).not.toContain("capaVisivel");
  expect(html).not.toContain("prototipo-fase16");

  // Barra escura, fixa, sem backdrop-filter; a shell pina o teto do
  // cabeçalho e do conteúdo em todas as rotas (a variante ampla do catálogo
  // saiu no ticket 160).
  const css = cssDaPagina(html);
  expect(css).toMatch(/\.site-header\{[^}]*position:sticky/);
  expect(css).toMatch(/\.site-header\{[^}]*top:0/);
  expect(css).toMatch(/\.site-header\{[^}]*background:var\(--profundo\)/);
  expect(css).toMatch(/\.site-header\{[^}]*color:var\(--marfim\)/);
  expect(css).toMatch(/--mov-hover:(?:120ms|\.12s)/);
  expect(css).not.toContain("backdrop-filter");
  expect(css).not.toContain("data-capa");
  expect(css).not.toMatch(/data-largura=["']?ampla/);
  expect(css).toMatch(/\.shell\s*\{[^}]*max-width:\s*var\(--largura-shell\)/);
  expect(css).toMatch(
    /\.menu-secoes a:hover\{[^}]*background:var\(--brisa\)[^}]*color:var\(--brisa-tinta\)/,
  );
  expect(css).toMatch(
    /\.menu-secoes a\[aria-current=("?)page\1\]\{[^}]*box-shadow:inset 0 -2px 0 var\(--brisa\)/,
  );
  expect(css).toMatch(
    /prefers-reduced-motion:reduce\)\{[^}]*transition-duration:\.?01ms!important/,
  );

  // O menu do celular só existe abaixo de 900 px e com JavaScript; o painel
  // fica oculto até abrir, por visibilidade e opacidade (nunca altura).
  expect(css).toMatch(
    /\.menu-botao,\.menu-busca,\.menu-institucional\{display:none\}/,
  );
  expect(css).toMatch(
    /html\[data-menu=("?)js\1\] \.menu-botao\{[^}]*width:44px[^}]*height:44px/,
  );
  expect(css).toMatch(
    /html\[data-menu=("?)js\1\] \.site-nav\{[^}]*visibility:hidden/,
  );
  expect(css).toMatch(
    /html\[data-menu=("?)js\1\] \.site-nav\{[^}]*box-shadow:var\(--sombra-sobreposicao\)/,
  );
  expect(css).not.toContain("rgb(0 0 0/.3)");
  expect(css).toMatch(
    /html\[data-menu=("?)js\1\]\[data-menu-aberto=("?)(sim)\2\] \.site-nav\{[^}]*visibility:visible/,
  );
  expect(css).toMatch(
    /html\[data-menu=("?)js\1\] \.site-nav\{[^}]*transition:opacity[^}]*var\(--mov-hover\)/,
  );
  expect(css).toMatch(/\.menu-secoes a\{[^}]*min-height:56px/);
  // A faixa rolável do #73 deu lugar ao menu: nada de rolagem horizontal no
  // cabeçalho.
  expect(css).not.toMatch(/\.site-nav\{[^}]*overflow-x:auto/);
  expect(html).toContain('dataset.menu = "js"');
}

/**
 * Seam de build das páginas institucionais (ticket 57): as três rotas saem no
 * `dist/`, cada uma com título/descrição/canonical próprios no layout de leitura,
 * entram no sitemap e no rodapé e dizem só o que é verdade hoje.
 */
function conferirPaginasInstitucionais(): void {
  const site = "https://especialista-do-ar.pages.dev";
  const paginas = Object.values(PAGINAS_INSTITUCIONAIS);

  for (const pagina of paginas) {
    const html = lerHtmlInstitucional(pagina.href);
    expect(html).toContain(`<title>${pagina.titulo}</title>`);
    expect(html).toContain(
      `<meta name="description" content="${pagina.descricao}">`,
    );
    expect(html).toContain(
      `<link rel="canonical" href="${site}${pagina.href}">`,
    );
    expect(html).toContain('<body data-largura="leitura">');
    expect(html).toContain("<h1>");
    conferirShell(html, { ativo: null, largura: "leitura" });
  }

  const sitemap = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");
  const home = lerHtml("");
  for (const pagina of paginas) {
    expect(sitemap).toContain(`<loc>${site}${pagina.href}</loc>`);
    expect(home).toContain(`href="${pagina.href}"`);
  }

  const htmlContato = lerHtml("contato");
  const contato = textoDaPagina(htmlContato);
  expect(contato).toContain('<form id="form-contato"');
  expect(contato).toContain('id="nome-contato"');
  expect(contato).toContain('id="email-contato"');
  expect(contato).toContain('id="assunto-contato"');
  expect(contato).toContain('id="mensagem-contato"');
  expect(contato).toContain('id="botao-enviar"');

  // Cada erro é descrição do campo que o provou (ticket 87): o anúncio
  // `aria-live` sozinho não diz ao leitor de tela qual controle está inválido.
  // A nota de uso também é descrição de todos os campos.
  for (const [campo, erro] of [
    ["nome-contato", "erro-nome"],
    ["email-contato", "erro-email"],
    ["assunto-contato", "erro-assunto"],
    ["mensagem-contato", "erro-mensagem"],
  ]) {
    const abertura = new RegExp(
      `<(?:input|select|textarea)[^>]*id="${campo}"[^>]*>`,
    ).exec(htmlContato)?.[0];
    expect(abertura, `campo ${campo} ausente`).toBeTruthy();
    expect(abertura, `campo ${campo} sem descrição do erro`).toContain(
      `aria-describedby="${erro} nota-contato"`,
    );
    expect(htmlContato).toContain(`id="${erro}"`);
    expect(htmlContato).toContain('id="nota-contato"');
  }
  expect(contato).toContain("Enviar mensagem");
  // Os três assuntos do site viram opções do select (chave → rótulo).
  for (const assunto of ASSUNTOS_CONTATO) {
    expect(contato).toContain(`<option value="${assunto.chave}">`);
    expect(contato).toContain(assunto.rotulo);
  }
  // A armadilha anti-spam existe no HTML, invisível, e o envio vai para a
  // Pages Function: nenhum destinatário nem chave fica na página.
  expect(contato).toContain('id="botcheck-contato"');
  expect(contato).toContain("/api/contato");
  expect(contato).not.toContain("onboarding@resend.dev");
  expect(contato).not.toContain("RESEND_API_KEY");
  expect(contato).not.toContain('href="mailto:"');
  expect(contato).toContain("usados apenas para responder");
  expect(contato).not.toContain("Antes de escrever");

  const privacidade = textoDaPagina(lerHtml("politica-de-privacidade"));
  for (const trecho of [
    "Quem somos",
    "independente do INMETRO",
    "não coletamos",
    "sem cadastro",
    "sem cookies próprios",
    "Cloudflare Web Analytics",
    "Cloudflare Pages",
    "lojas parceiras",
    "navegador",
    "URL",
    "LGPD",
    "tecgenn@gmail.com",
  ]) {
    expect(privacidade).toContain(trecho);
  }
  expect(privacidade).not.toContain("GA4");
  expect(privacidade).not.toContain("AdSense");

  const termos = textoDaPagina(lerHtml("termos-de-uso"));
  for (const trecho of [
    "Finalidade e independência",
    "INMETRO",
    "Valores oficiais",
    "Valores calculados",
    "não vendemos",
    "não exibimos preços",
    "não processamos pedidos",
    "comissão",
    "Variantes",
    "Marca de catálogo",
    "Análises",
    "atribuição",
    "responsabilidade",
    "legislação brasileira",
  ]) {
    expect(termos).toContain(trecho);
  }

  // Nenhuma das três promete preço, economia ou um modelo como escolha.
  for (const pagina of paginas) {
    const html = lerHtmlInstitucional(pagina.href);
    expect(html).not.toContain("R$");
    expect(html).not.toContain("economize");
    expect(html).not.toContain("recomendamos");
  }
}

/** O `<main>` de uma página — o 404 não segue o padrão `.../index.html`. */
function mainDaPagina(html: string): string {
  const inicio = html.indexOf("<main");
  expect(inicio).toBeGreaterThan(-1);
  const fim = html.indexOf("</main>", inicio);
  expect(fim).toBeGreaterThan(inicio);
  return html.slice(inicio, fim);
}

/**
 * Seam de build do 404 (ticket 85): a mesma moldura das outras rotas, uma lista
 * de destinos no lugar de qualquer leitura de escala, `noindex` e ausência no
 * sitemap. A página sai em `dist/404.html`, não em `dist/404/index.html`.
 */
function conferirPagina404(): void {
  const html = readFileSync(join(distDir, "404.html"), "utf8");
  expect(html).toContain("<title>Fora da escala</title>");
  expect(html).toContain('<meta name="robots" content="noindex">');
  conferirShell(html, { ativo: null, largura: "leitura" });

  const main = mainDaPagina(html);
  expect(main).toContain('<h1 id="pagina-404-titulo">Fora da escala</h1>');
  const texto = textoVisivel(main);
  expect(texto).toContain("Esta página não está neste endereço.");
  expect(texto).toContain("Escolha um destino para continuar.");
  // A régua saiu do site no ticket 94: o 404 não recria a escala em miniatura.
  expect(main).not.toMatch(/regua|escala-/i);
  expect(cssDaPagina(html)).not.toMatch(/regua-capacidade|home-escala/);

  const destinos = [
    { href: "/aparelhos/", rotulo: "Aparelhos" },
    { href: "/assistente/", rotulo: "Assistente" },
    { href: "/comparar/", rotulo: "Comparar" },
    { href: "/", rotulo: "Home" },
  ];
  const links = [
    ...main.matchAll(/<a class="pagina-404-link" href="([^"]+)">/g),
  ].map((achado) => achado[1]);
  expect(links).toEqual(destinos.map((destino) => destino.href));
  for (const destino of destinos) {
    expect(texto).toContain(destino.rotulo);
  }

  // Uma coluna só, sem palavra que force rolagem horizontal em 320/390 px, e
  // alvo de 44 px em cada destino.
  const css = cssDaPagina(html);
  const regraLinks = /\.pagina-404-links\{[^}]*\}/.exec(css)?.[0] ?? "";
  expect(regraLinks).toContain("grid-template-columns:minmax(0,1fr)");
  expect(regraLinks).toContain("overflow-wrap:anywhere");
  conterDeclaracoes(css, ".pagina-404-link", [
    "min-height:44px",
    "white-space:normal",
  ]);

  const sitemap = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");
  expect(sitemap).not.toContain("/404");
}

/**
 * As contagens que a home precisa mostrar, calculadas aqui de forma
 * independente a partir do `consulta.json` publicado — se a página escrevesse um
 * número à mão, este teste falharia assim que a base mudasse.
 */
function contagensDoBuild(): {
  aparelhos: string;
  marcas: string;
  capacidades: string;
} {
  const itens = JSON.parse(
    readFileSync(join(distDir, "consulta.json"), "utf8"),
  ) as Array<{ marcaCatalogo: string; capacidadesBtu: number[] }>;
  const numero = new Intl.NumberFormat("pt-BR");
  return {
    aparelhos: numero.format(itens.length),
    marcas: numero.format(
      new Set(itens.map((item) => item.marcaCatalogo).filter((m) => m !== ""))
        .size,
    ),
    capacidades: numero.format(
      new Set(itens.flatMap((item) => item.capacidadesBtu)).size,
    ),
  };
}

/** As capacidades e marcas curadas que existem na base publicada. */
function curadoriaPresente(): {
  btus: number[];
  marcas: Array<{ valor: string; rotulo: string }>;
} {
  const curadoria = JSON.parse(
    readFileSync(join(siteDir, "filtros.json"), "utf8"),
  ) as {
    btus: number[];
    marcas: Array<{ valor: string; rotulo: string }>;
  };
  const itens = JSON.parse(
    readFileSync(join(distDir, "consulta.json"), "utf8"),
  ) as Array<{ marcaCatalogo: string; capacidadesBtu: number[] }>;
  const capacidades = new Set(itens.flatMap((item) => item.capacidadesBtu));
  const marcas = new Set(itens.map((item) => item.marcaCatalogo));
  return {
    btus: curadoria.btus
      .filter((btu) => capacidades.has(btu))
      .sort((a, b) => a - b),
    marcas: curadoria.marcas.filter((marca) => marcas.has(marca.valor)),
  };
}

/**
 * A Versão da tabela atual, como o rodapé passa a publicá-la (tickets 95 e
 * 156). O texto esperado é montado aqui de forma independente, direto do
 * `manifest.json`, para que um número escrito à mão no layout falhe o teste.
 */
function versaoDaTabela():
  | {
      hash: string;
      obtidoEm: string;
      contagemLinhas: number | null;
      texto: string;
    }
  | undefined {
  const manifest = JSON.parse(
    readFileSync(join(dataBuildDir, "manifest.json"), "utf8"),
  ) as {
    versaoAtual: string | null;
    versoes: Array<{
      hash: string;
      obtidoEm: string;
      contagemLinhas: number | null;
    }>;
  };
  const versao = manifest.versoes.find(
    (candidata) => candidata.hash === manifest.versaoAtual,
  );
  if (!versao) return undefined;
  const [ano, mes, dia] = versao.obtidoEm.split("-");
  const partes = [
    `Versão: ${versao.hash.slice(0, 12)}`,
    `Atualizada em ${dia}/${mes}/${ano}`,
  ];
  if (versao.contagemLinhas !== null) {
    partes.push(
      `${new Intl.NumberFormat("pt-BR").format(versao.contagemLinhas)} registros`,
    );
  }
  return {
    hash: versao.hash.slice(0, 12),
    obtidoEm: versao.obtidoEm,
    contagemLinhas: versao.contagemLinhas,
    texto: partes.join(" · "),
  };
}

/**
 * A linha de versão aparece uma vez por página na tela, no bloco de
 * informações da base do rodapé, em todas as rotas. A ficha imprime a mesma
 * versão no cabeçalho de papel (ticket 78), então o bloco `.ficha-impressao`
 * sai da contagem: ele só é exibido na impressão.
 */
function conferirVersaoNoRodape(html: string): {
  rodape: string;
  inicioRodape: number;
  versao: {
    hash: string;
    obtidoEm: string;
    contagemLinhas: number | null;
    texto: string;
  };
} {
  const versao = versaoDaTabela();
  expect(versao).toBeDefined();
  const inicioRodape = html.indexOf('<footer class="site-footer"');
  expect(inicioRodape).toBeGreaterThan(-1);
  const rodape = html.slice(inicioRodape);
  expect(rodape).toContain(
    `<p class="rodape-rotulo">Informações da base de dados</p>`,
  );
  expect(textoDaPagina(rodape)).toContain(versao?.texto as string);
  expect(rodape).not.toContain("Versão da tabela:");
  expect(rodape).not.toContain("obtida em");
  expect(rodape).not.toContain("Linhas da tabela");
  expect(rodape).not.toContain(
    "Base construída a partir da exportação oficial de produtos do INMETRO",
  );
  const htmlDaTela = html.replace(
    /<div class="ficha-impressao">[\s\S]*?<\/div>/,
    "",
  );
  expect(htmlDaTela.split("Versão:")).toHaveLength(2);
  expect(htmlDaTela.split(versao?.hash as string)).toHaveLength(2);
  return {
    rodape,
    inicioRodape,
    versao: versao as {
      hash: string;
      obtidoEm: string;
      contagemLinhas: number | null;
      texto: string;
    },
  };
}

/**
 * A home é um hub (ticket 46), e tudo nela é derivado da base publicada: as
 * capacidades em destaque, as Análises e o FAQ. A Versão da tabela saiu da home
 * no ticket 95 e vive só no footer (todas as rotas); a faixa de cobertura da
 * base saiu no ticket 105.
 */
function conferirHomeHub(html: string): void {
  const contagens = contagensDoBuild();
  const curadoria = curadoriaPresente();
  const numero = new Intl.NumberFormat("pt-BR");

  // 1. Hero do ticket 113 (revisão): manchete restaurada, lead funcional e a
  //    prova de confiança com o ícone escudo-check no lugar das promessas.
  expect(html).toContain('id="home-titulo"');
  expect(html).toContain(
    '<h1 id="home-titulo" class="home-titulo" tabindex="-1">',
  );
  expect(html).toContain("Seu conforto começa");
  expect(html).toContain("pela escolha certa.");
  expect(html).toContain(
    "Encontre o ar-condicionado ideal, compare modelos e escolha o mais eficiente para seu ambiente.",
  );
  expect(html).not.toContain("Encontrar meu ar ideal");
  expect(html).not.toContain('href="#simulador"');
  expect(html).not.toContain('id="simulador"');
  expect(html).toContain('class="home-confianca"');
  expect(html).toContain('class="icone home-confianca-icone"');
  expect(html).toContain(
    "Informações técnicas baseadas em dados oficiais do INMETRO.",
  );

  // 1a. O campo de ar: duas camadas decorativas presas ao hero da home. A
  //     camada inteira é `aria-hidden`; nenhuma informação mora nela.
  expect(html).toContain('class="home-hero-campo" aria-hidden="true"');
  // A imagem do hero é desktop-only (ticket 147): o GIF transparente é o
  // fallback abaixo de 64 rem; a imagem real só existe nos <source>.
  expect(html).toContain(
    '<picture class="home-hero-imagem" aria-hidden="true">',
  );
  expect(html).toMatch(
    /<source media="\(min-width: 64rem\)" type="image\/avif"/,
  );
  expect(html).toContain('src="data:image/gif;base64,');
  expect(html).toContain('class="home-hero-veu"');
  expect(html).not.toMatch(/hero-mobile/);
  expect(html).toContain('class="home-hero-luz"');
  expect(html).toContain('class="home-hero-grao"');
  expect(html).not.toContain('class="home-hero-curvas"');

  // 2. Console do ambiente (tickets 104 e 113): o painel claro sobre o campo,
  //    com régua de área, chips de sol e duas ações com a URL preenchida pelo
  //    estado padrão (16 m², sol à tarde).
  const inicioSimulador = html.indexOf('class="hero-simulador"');
  expect(inicioSimulador).toBeGreaterThan(-1);
  const simulador = html.slice(
    inicioSimulador,
    html.indexOf("</section>", inicioSimulador),
  );
  expect(simulador).toContain('id="hero-area"');
  expect(simulador).toContain('type="range"');
  expect(simulador).toContain('min="8"');
  expect(simulador).toContain('max="60"');
  expect(simulador).toContain('aria-valuetext="16 metros quadrados"');
  expect(simulador).toContain('class="hero-area-valor-pilula"');
  expect(simulador).toContain("16<!-- --> m²</span>");
  expect(simulador).toContain(
    '<label class="hero-area-rotulo" for="hero-area">Área</label>',
  );
  expect(simulador).toContain('class="hero-area-marcas"');
  expect(simulador.match(/style="left:/g) ?? []).toHaveLength(14);
  expect(simulador).toContain("Descubra quantos BTUs o seu ambiente precisa");
  expect(simulador).toContain(
    "A área e o sol já bastam para uma primeira estimativa.",
  );
  expect(simulador).toContain("Incidência de sol");
  expect(simulador).toContain("Capacidade recomendada");
  // O texto como o leitor de tela o monta: o React separa nós com comentários.
  const textoSimulador = textoDaPagina(simulador.replace(/<[^>]+>/g, " "));
  expect(textoSimulador).toContain("16 m²");
  expect(textoSimulador).toContain("12.000 BTU/h");
  // A conta aberta é um `<dl>` de três linhas, com os rótulos do ticket.
  expect(simulador).toContain('class="hero-simulador-calculo"');
  expect(simulador.match(/<dt>/g) ?? []).toHaveLength(3);
  expect(simulador).toContain("Área × sol");
  expect(simulador).toContain("Capacidade calculada");
  expect(simulador).toContain("Faixa comercial");
  expect(textoSimulador).toContain("12.000 BTU/h");
  expect(textoSimulador).toMatch(
    /\d+ aparelhos de 12\.000 BTU\/h · \d+ com Classe A/,
  );
  // A ação primária leva ao Assistente com área e sol já preenchidos; a
  // secundária abre o recorte exato da capacidade.
  expect(simulador).toMatch(
    /<a class="botao botao-primario" href="\/assistente\/\?forma=metros&amp;area=16&amp;sol=tarde" data-astro-prefetch="">/,
  );
  expect(simulador).toContain("Continuar no Assistente");
  expect(simulador).toContain('href="/aparelhos/?btu=12000"');
  expect(textoSimulador).toContain("Ver aparelhos de 12.000 BTU/h");
  expect(simulador.match(/class="hero-sol-opcao"/g) ?? []).toHaveLength(4);
  expect(simulador).toContain('aria-pressed="true">Tarde</button>');
  // A região viva é só a capacidade; a conta aberta fica fora dela.
  expect(simulador.match(/aria-live=/g) ?? []).toHaveLength(1);
  expect(html).toContain("botao-primario");
  expect(html).toContain("botao-secundario");
  expect(html).not.toContain("Simule o seu ambiente");
  expect(html).not.toContain("Capacidade comercial recomendada");
  expect(html).not.toContain("Ver esses aparelhos");
  expect(html).not.toContain("Explorar o catálogo");
  expect(html).not.toContain("Calcular BTUs");
  expect(html).not.toContain("Dimensionar meu ambiente");

  // 2a. O H1 grande continua sendo o elemento gráfico da primeira tela, em
  //     duas linhas com mask para a entrada. O campo full-bleed não cria
  //     rolagem horizontal e o hero é a única rota com fundo escuro.
  expect(html).toContain('class="home-hero"');
  expect(html).toContain('class="home-titulo"');
  expect(html).toContain('class="home-hero-texto"');
  expect(html).not.toContain('class="home-escala"');
  const inicioTitulo = html.indexOf('class="home-titulo"');
  const titulo = html.slice(
    html.indexOf(">", inicioTitulo) + 1,
    html.indexOf("</h1>", inicioTitulo),
  );
  expect(titulo.match(/class="home-titulo-linha"/g) ?? []).toHaveLength(2);
  expect(textoDaPagina(titulo.replace(/<[^>]+>/g, " ")).trim()).toBe(
    "Seu conforto começa pela escolha certa.",
  );

  // A entrada é opt-in (só com no-preference); a atmosfera anima só
  // transform/opacity e para em movimento reduzido e cores forçadas.
  const css = cssDaPagina(html);
  // O preenchimento cobre o pontilhado: base giz de 5 px e gradiente de 3 px
  // centrado, para o antialias das bordas não deixar os pontos vazarem.
  conterDeclaracoes(css, ".hero-area-preenchimento", [
    "height:5px",
    "background-color:var(--giz)",
    "background-image:linear-gradient(90deg, var(--brisa), var(--azul-frio))",
    "background-size:100% 3px",
    "background-position:50%",
    "background-repeat:no-repeat",
  ]);
  // Slider (ticket 147): alça com borda azul-frio e interior brisa nos dois
  // motores; pílula em brisa com tinta e peso 600.
  for (const thumb of [
    ".hero-area-campo::-webkit-slider-thumb",
    ".hero-area-campo::-moz-range-thumb",
  ]) {
    conterDeclaracoes(css, thumb, [
      "border:2px solid var(--azul-frio)",
      "background:var(--brisa)",
    ]);
  }
  conterDeclaracoes(css, ".hero-area-valor-pilula", [
    "background:var(--brisa)",
    "color:var(--brisa-tinta)",
    "font-weight:var(--peso-semi)",
  ]);
  // Hero (ticket 147): gradiente escuro à esquerda no desktop e vertical no
  // celular, só em CSS.
  expect(css).toMatch(
    /\.home-hero-veu\{background:linear-gradient\(90deg,#082f49e0 0%,#082f49a3 34%,#082f491f 62%,#082f4900 100%\)/,
  );
  expect(css).toMatch(
    /@media\s*\((?:width<=63\.999rem|max-width:63\.999rem)\)\{[^@]*\.home-hero-veu\{background:linear-gradient\(#082f499e 0%,#082f4957 48%,#082f49a8 100%\)/,
  );
  // Chips de sol (ticket 147): selecionado azul-gelo com peso reforçado;
  // hover do não selecionado e hover do selecionado preservando a seleção.
  conterDeclaracoes(css, ".hero-sol-opcao[aria-pressed=true]", [
    "border:2px solid var(--selecao-borda)",
    "background:var(--selecao-fundo)",
    "color:var(--brisa-tinta)",
    "font-weight:var(--peso-semi)",
  ]);
  conterDeclaracoes(css, ".hero-sol-opcao:hover", [
    "border-color:var(--selecao-borda)",
    "background:var(--selecao-hover)",
  ]);
  conterDeclaracoes(css, ".hero-sol-opcao[aria-pressed=true]:hover", [
    "border-color:var(--selecao-borda)",
    "background:var(--selecao-fundo)",
    "color:var(--brisa-tinta)",
  ]);
  // O chip de capacidade selecionado usa a família azul-gelo (ticket 147):
  // fundo, borda de 2 px, texto escuro e peso reforçado; o hover sem seleção
  // antecipa a borda e o fundo claros.
  expect(css).toMatch(
    /\.home-destaques-chip\[aria-pressed=("?)true\1\]\{[^}]*border:2px solid var\(--selecao-borda\)[^}]*background:var\(--selecao-fundo\)[^}]*color:var\(--brisa-tinta\)[^}]*font-weight:var\(--peso-semi\)/,
  );
  conterDeclaracoes(css, ".home-destaques-chip:hover", [
    "border-color:var(--selecao-borda)",
    "background:var(--selecao-hover)",
    "color:var(--tinta)",
  ]);
  expect(css).toMatch(/@keyframes\s+hero-linha-sobe/);
  expect(css).toMatch(/@keyframes\s+hero-entra/);
  expect(css).toMatch(/@keyframes\s+hero-respira/);
  expect(css).toMatch(/prefers-reduced-motion:\s*no-preference/);
  expect(css).toMatch(/@media\s*\(forced-colors:\s*active\)/);
  expect(css).toMatch(/--mov-respiro:\s*18s/);
  // Full-bleed sem rolagem: o documento usa clip, nunca hidden.
  expect(css).toMatch(/overflow-x:\s*clip/);
  expect(css).not.toMatch(/overflow-x:\s*hidden/);
  // No celular o simulador precisa aparecer cedo: título e lead descem de
  // escala (ticket 147) e o respiro do hero encolhe.
  expect(css).toMatch(
    /@media\s*\((?:width<=63\.999rem|max-width:63\.999rem)\)\{[^@]*\.home-titulo\{font-size:clamp\(1\.75rem,5\.5vw,2\.25rem\)\}/,
  );
  expect(css).toMatch(
    /\.home-hero-lead\{font-size:1rem;line-height:var\(--entrelinha-pequena\)\}/,
  );
  expect(css).not.toMatch(/@media\s*\(width<=22rem\)\{\.home-titulo/);
  expect(css).not.toMatch(/home-escala/);
  expect(css).toMatch(/outline:\s*2px solid var\(--foco\)/);
  expect(css).toMatch(/outline-color:\s*var\(--marfim\)/);
  expect(css).not.toMatch(/outline:\s*2px solid var\(--primaria\)/);
  // O marcador da linha analisada usa o ciano do foco (ticket 127) e o
  // primitivo de aviso mantém a hairline ciano de 2 px; o antigo traço de
  // 3 px em azul-frio não pode voltar. O aviso de transparência da Análise
  // deixou de ser bloco com borda no ticket 150.
  expect(css).toMatch(
    /\.consulta \.tabela-aparelhos tbody tr\.linha-analisado td:first-child\{[^}]*border-inline-start:3px solid var\(--foco\)/,
  );
  expect(css).toMatch(
    /\.aviso\{[^}]*border-inline-start:2px solid var\(--foco\)/,
  );
  expect(css).not.toMatch(/border-left:\s*3px solid var\(--primaria\)/);
  expect(css).toMatch(/min-height:\s*44px/);
  // Texto 6/12 e console 6/12 no desktop, ambos em minmax(0, …).
  expect(css).toMatch(
    /grid-template-columns:\s*repeat\(12,\s*minmax\(0,\s*1fr\)\)/,
  );
  expect(css).toMatch(
    /grid-template-areas:[^;]*texto texto texto texto texto texto console console console console console console/,
  );
  // O console é a única superfície clara: painel giz de 14 px com hairline e
  // a sombra do painel; o CTA antigo não volta.
  const painel = /\.hero-simulador\{[^}]*\}/.exec(css)?.[0] ?? "";
  expect(painel).toContain("background:var(--giz)");
  expect(painel).toContain("border:1px solid var(--linha)");
  expect(painel).toContain("border-radius:var(--raio-lg)");
  expect(painel).toContain("box-shadow:var(--sombra-console)");
  expect(css).toMatch(/--raio-lg:\s*14px/);
  expect(css).not.toMatch(/\.home-hero-acao/);
  expect(html).not.toContain("home-hero-acao");

  // 2b. A régua de capacidade saiu da home (ticket 94): o simulador é a única
  //     leitura de escala, sem segundo gráfico, sem ticks e sem link de faixa
  //     na página. O contrato `btuMin`/`btuMax` segue no catálogo.
  expect(html).not.toContain("regua-capacidade");
  expect(html).not.toMatch(/btuMin=|btuMax=/);
  expect(css).not.toMatch(
    /regua-capacidade|regua-tick-entra|regua-barra-entra|--proporcao/,
  );

  // 3. A faixa "Cobertura da base" saiu do meio da home no ticket 105: nenhuma
  //    contagem de aparelhos, marcas ou capacidades volta como bloco, e a
  //    Versão da tabela segue só no footer (ticket 95), uma vez, em mono.
  expect(html).toContain("home-confianca");
  expect(html).not.toContain("Cobertura da base");
  expect(html).not.toContain(`<strong>${contagens.aparelhos}</strong>`);
  expect(html).not.toContain(`<strong>${contagens.marcas}</strong>`);
  expect(html).not.toContain(`<strong>${contagens.capacidades}</strong>`);
  expect(css).toMatch(/home-confianca/);
  // A seção seguinte ao hero assume a hairline superior: o respiro entre o
  // simulador e os destaques não dobra.
  expect(css).toMatch(
    /\.home-destaques,[^{]*\{[^}]*border-top:\s*1px solid var\(--linha\)/,
  );
  const { inicioRodape, versao } = conferirVersaoNoRodape(html);
  expect(html.indexOf(versao.hash)).toBeGreaterThan(inicioRodape);
  // A fita de calibração saiu junto: "Base INMETRO" acima do H1 era um kicker
  // e o H1 já diz "dados do INMETRO" (ticket 95).
  expect(html).not.toContain('class="home-fita"');
  const inicioHero = html.indexOf('class="home-hero"');
  const inicioAntes = html.indexOf('class="home-antes"');
  const trechosSemVersao = [
    html.slice(inicioHero, html.indexOf("</section>", inicioHero)),
    html.slice(inicioAntes, html.indexOf("</section>", inicioAntes)),
  ];
  for (const trecho of trechosSemVersao) {
    expect(trecho).not.toContain("Versão:");
    expect(trecho).not.toContain("Versão da tabela");
    expect(trecho).not.toContain(`Versão ${versao.hash}`);
    expect(trecho).not.toContain("Atualizada em");
    expect(trecho).not.toContain(versao.hash);
  }
  expect(css).toMatch(
    /\.rodape-versao\s*\{[^}]*font-family:\s*var\(--fonte-mono\)[^}]*font-size:\s*var\(--texto-rotulo\)[^}]*font-variant-numeric:\s*tabular-nums/,
  );
  // Rodapé com três colunas no desktop, a Proveniência mais larga (ticket
  // 156), e alvos de 44 px nos links institucionais; no celular, a grade
  // empilha com a proveniência primeiro (ticket 100). O CSS publicado está
  // minificado: sem espaço após ":" e zeros à esquerda opcionais.
  expect(css).toMatch(
    /\.site-footer-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1?\.45fr\)\s*minmax\(0,\s*\.?75fr\)\s*minmax\(0,\s*1?\.05fr\)/,
  );
  // O bloco de informações da base fica a 0.6 sobre o azul profundo, e o
  // foco dos links do rodapé usa o ciano claro da superfície escura. O CSS
  // publicado está minificado: opacity:.6 (sem zero à esquerda).
  expect(css).toMatch(/\.rodape-base-dados\s*\{[^}]*opacity:\s*\.?0?\.6/);
  expect(css).toMatch(
    /\.site-footer a:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--foco-sobre-escuro\)[^}]*outline-offset:\s*2px/,
  );
  expect(css).toMatch(
    /\.rodape-bloco p\.rodape-marca\s*\{[^}]*font-family:\s*var\(--fonte-marca\)[^}]*font-weight:\s*var\(--peso-forte\)/,
  );
  expect(css).toMatch(
    /\.rodape-marca-svg\s*\{[^}]*width:\s*34px[^}]*height:\s*34px/,
  );
  expect(css).toMatch(/\.rodape-institucional a\s*\{[^}]*min-height:\s*44px/);
  // O rodapé é cor sólida (ticket 147): sem imagem de fundo no HTML nem CSS.
  expect(css).toMatch(
    /\.site-footer\{[^}]*background:var\(--azul-frio-escuro\)/,
  );
  expect(css).not.toMatch(/\.footer-imagem/);
  const inicioRodapeSolido = html.indexOf('<footer class="site-footer"');
  const rodapeSolido = html.slice(
    inicioRodapeSolido,
    html.indexOf("</footer>", inicioRodapeSolido),
  );
  expect(rodapeSolido).not.toContain("<picture");
  expect(rodapeSolido).not.toContain("footer.avif");

  // 4. As listas de capacidades e marcas populares deram lugar a uma única
  //    vitrine de produto (ticket 114), conferida à parte quando há destaque.
  //    "Análises em destaque" saiu da home e do repositório; a leitura continua
  //    em `/analises/`.
  expect(html).not.toContain("Capacidades populares");
  expect(html).not.toContain("Marcas populares");
  expect(html).not.toContain("home-populares");
  expect(html).not.toContain("Análises em destaque");
  expect(html).not.toContain("analises-destaque");
  expect(html).not.toContain("home-links");

  // 7. A chamada do Assistente saiu da home no ticket 98: ela repetia a mesma
  //    estimativa de 16 m² do hero sem acrescentar fatores, conta aberta por
  //    fator ou confiança. O caminho para a ferramenta completa fica na nota do
  //    simulador e na metodologia — não num segundo CTA disfarçado de seção.
  for (const trecho of [
    "home-assistente",
    "home-passos",
    "home-passo-numero",
    "Descubra quantos BTUs você precisa",
    "Usar o Assistente",
    "Responda cinco perguntas",
    "Veja a conta aberta",
    "Compare antes de comprar",
  ]) {
    expect(html).not.toContain(trecho);
  }
  // O FAQ da home fala em três etapas (ticket 136).
  expect(html).not.toContain("cinco perguntas");
  expect(html).toContain("responder em três etapas");
  expect(css).not.toMatch(
    /\.home-assistente|\.home-passos|\.home-passo-numero/,
  );
  expect(html).toContain(
    '<a href="/assistente/" data-astro-prefetch="">Ajustar os outros fatores no Assistente</a>',
  );

  // 8. FAQ visível e o mesmo conteúdo no JSON-LD FAQPage. WebSite e canonical
  //    da home sobrevivem à reformulação visual do hero.
  expect(html).toContain("Perguntas frequentes");
  expect(html).toContain(
    '<link rel="canonical" href="https://especialista-do-ar.pages.dev/">',
  );
  const blocos = jsonLdsDaPagina(html);
  expect(blocos.map((bloco) => bloco["@type"])).toContain("WebSite");
  const faq = blocos.find((bloco) => bloco["@type"] === "FAQPage");
  expect(faq).toBeDefined();
  const entidades = (faq as Record<string, unknown>).mainEntity as Array<{
    "@type": string;
    name: string;
    acceptedAnswer: { "@type": string; text: string };
  }>;
  expect(entidades).toHaveLength(8);
  // O FAQ visível é `<details>` nativo, fechado por padrão, com a pergunta no
  // `summary` — a mesma lista que alimenta o JSON-LD (ticket 71).
  expect(html.match(/<details class="home-pergunta">/g) ?? []).toHaveLength(
    entidades.length,
  );
  expect(
    html.match(/<details class="home-pergunta">\s*<summary>/g) ?? [],
  ).toHaveLength(entidades.length);
  expect(html).not.toContain('<details class="home-pergunta" open');

  // 9. Cabeçalho de seção padrão da home (ticket 102): o mesmo primitivo em
  //    Aparelhos em destaque e em "Antes de decidir" — ícone de 20 px num tile
  //    hairline de 32 px ao lado do `h2`, com lead opcional. Sem nenhum Aparelho
  //    em destaque sobra o cabeçalho da seção única do FAQ e da metodologia.
  const cabecalhos = html.match(/class="cabecalho-secao-icone"/g) ?? [];
  expect(cabecalhos.length).toBeGreaterThanOrEqual(1);
  const tile = /\.cabecalho-secao-icone\{[^}]*\}/.exec(css)?.[0] ?? "";
  expect(tile).toContain("width:32px");
  expect(tile).toContain("height:32px");
  expect(tile).toContain("border:1px solid var(--linha)");
  expect(html).toContain('id="home-antes-titulo"');
  expect(html).toContain('aria-labelledby="home-antes-titulo"');
  expect(html).not.toContain('id="analises-destaque-titulo"');
  // O traço de 2 px acima do H1 saiu junto com o acento âmbar (ticket 102).
  expect(css).not.toMatch(/home-titulo::before/);
  expect(css).not.toMatch(/--sinal|--escala-/);
  const nomes = entidades.map((entidade) => entidade.name);
  expect(nomes).toContain("O que é BTU/h?");
  expect(nomes).toContain("Qual tensão escolher: 127 V ou 220 V?");
  expect(nomes).not.toContain("Como comparar o consumo de energia?");
  for (const entidade of entidades) {
    expect(entidade["@type"]).toBe("Question");
    expect(entidade.name.length).toBeGreaterThan(0);
    expect(entidade.acceptedAnswer["@type"]).toBe("Answer");
    expect(entidade.acceptedAnswer.text.length).toBeGreaterThan(0);
    expect(html).toContain(entidade.name);
    expect(html).toContain(entidade.acceptedAnswer.text);
  }

  // 9. Antes de decidir: origem, IDRS/Classe e caráter oficial dos valores.
  expect(html).toContain("Tire suas dúvidas");
  expect(html).toContain("Metodologia");
  expect(html).toContain("exportação oficial de produtos do INMETRO");
  expect(html).toContain("IDRS");
  expect(html).toContain("Classe");
  expect(html).toContain("estimat");
  // As três condições de ensaio, a vigência da classificação e a nota sobre
  // Inverter (ticket 64), no mesmo bloco de metodologia.
  const textoHome = textoDaPagina(html);
  const metodologia = textoHome.slice(textoHome.indexOf("Tire suas dúvidas"));
  for (const trecho of [
    "carga total a 35 °C",
    "carga parcial a 35 °C",
    "carga parcial a 29 °C",
    "1º de janeiro de 2023",
    "Portaria INMETRO 269/2021",
    "Inverter",
    "mesma capacidade",
    "descartadas ao montar a tabela",
    "está ausente",
    "Cancelado e Inativo são status do Registro INMETRO",
  ]) {
    expect(metodologia).toContain(trecho);
  }
  // Com a seção removida, a metodologia explica o que o Assistente completo
  // acrescenta ao simulador do hero e onde ele fica (ticket 98).
  for (const trecho of [
    'href="/assistente/"',
    "pessoas",
    "eletrônicos",
    "lâmpadas",
    "janelas",
    "conta fator por fator",
    "confiança",
  ]) {
    expect(metodologia).toContain(trecho);
  }

  // 10. A metodologia é um `<details>` nativo por tópico (ticket 99): fechado
  //     por padrão, com o tópico como título no `summary` — a mesma interação
  //     do FAQ, sem tirar o texto editorial da página. As fontes seguem em
  //     mono e o conteúdo do `FAQPage` não muda (o bloco acima confere).
  const inicioSecaoMetodologia = html.indexOf(
    'id="home-antes-painel-metodologia"',
  );
  expect(inicioSecaoMetodologia).toBeGreaterThan(-1);
  const secaoMetodologia = html.slice(
    inicioSecaoMetodologia,
    html.indexOf("</section>", inicioSecaoMetodologia),
  );
  const temas = secaoMetodologia.match(/<details class="home-tema">/g) ?? [];
  expect(temas).toHaveLength(8);
  expect(secaoMetodologia).not.toContain('<details class="home-tema" open');
  expect(
    secaoMetodologia.match(
      /<summary>\s*<span class="home-item-indice" aria-hidden="true">\d{2}<\/span>\s*<h3>/g,
    ) ?? [],
  ).toHaveLength(8);
  expect(secaoMetodologia.match(/<\/details>/g) ?? []).toHaveLength(8);
  // A nota de fontes saiu da home no ticket 109: a afirmação de proveniência
  // vive no rodapé, junto da Versão da tabela, em um lugar só.
  expect(secaoMetodologia).not.toContain("home-fontes");
  expect(secaoMetodologia).not.toContain("Fontes · exportação");
  expect(css).not.toMatch(/\.home-fontes/);
  expect(css).toMatch(/\.home-tema summary::-webkit-details-marker/);
  for (const titulo of [
    "De onde vêm os dados",
    "O recorte da tabela",
    "IDRS e Classe energética",
    "Condições de ensaio",
    "Vigência da classificação",
    "Aparelhos Inverter",
    "Simulador e Assistente",
    "O que é estimativa",
  ]) {
    expect(secaoMetodologia).toContain(`<h3>${titulo}</h3>`);
  }

  // 11. "Antes de decidir" (ticket 115): um único contêiner de seção, os dois
  //     painéis no HTML — sem JS as duas listas aparecem empilhadas — e as
  //     abas progressivas com o rótulo de cada lista. A densidade muda (uma
  //     coluna de leitura, não duas), mas `PERGUNTAS_FREQUENTES`, o `FAQPage`
  //     e a numeração 01–08 não mudam (bloco 8).
  expect(html.match(/class="home-antes"/g) ?? []).toHaveLength(1);
  expect(html).toContain("data-home-antes");
  expect(html).toContain("Entenda os critérios e escolha com mais segurança.");
  expect(html).toContain('role="tablist"');
  expect(html.match(/role="tab"/g) ?? []).toHaveLength(2);
  expect(html).toContain('aria-controls="home-antes-painel-faq"');
  expect(html).toContain('aria-controls="home-antes-painel-metodologia"');
  expect(html).toContain('id="home-antes-painel-faq"');
  expect(html).toContain('id="home-antes-painel-metodologia"');
  expect(html).toContain('aria-labelledby="home-antes-aba-faq"');
  expect(html).toContain('aria-labelledby="home-antes-aba-metodologia"');
  expect(html.match(/role="tabpanel"/g) ?? []).toHaveLength(2);
  // O controle segmentado: "Perguntas frequentes" é a primeira aba, aberta
  // ativa, com roving tabindex (a ativa é a única parada de tabulação).
  const inicioControle = html.indexOf('role="tablist"');
  const controle = html.slice(
    inicioControle,
    html.indexOf("</div>", inicioControle),
  );
  expect(controle).toMatch(/>\s*Perguntas frequentes\s*<\/button>/);
  expect(controle).toMatch(/>\s*Metodologia\s*<\/button>/);
  expect(controle).toContain('aria-selected="true"');
  expect(controle).toContain('aria-selected="false"');
  expect(controle).toContain('tabindex="0"');
  expect(controle).toContain('tabindex="-1"');
  // Sem JavaScript o controle não existe e as duas listas seguem no HTML.
  expect(controle).not.toContain("data-home-antes-abas hidden=");
  expect(html).toMatch(/data-home-antes-abas\s+hidden/);
  const inicioPainelFaq = html.indexOf('id="home-antes-painel-faq"');
  const inicioPainelMetodologia = html.indexOf(
    'id="home-antes-painel-metodologia"',
  );
  const painelFaq = html.slice(inicioPainelFaq, inicioPainelMetodologia);
  // O texto original de pelo menos uma pergunta e um tópico, palavra por palavra.
  expect(painelFaq).toContain("Quantos BTUs preciso para o meu ambiente?");
  expect(painelFaq).toContain(
    "Como referência de mercado, um ambiente residencial pede cerca de 600 a 800 BTU/h por m²",
  );
  expect(
    painelFaq.match(/<details class="home-pergunta">/g) ?? [],
  ).toHaveLength(8);
  expect(secaoMetodologia).toContain("De onde vêm os dados");
  expect(secaoMetodologia).toContain(
    "Os dados técnicos — capacidade, consumo, IDRS e Classe — vêm da",
  );
  const numeros = [
    ...html.matchAll(
      /<span class="home-item-indice" aria-hidden="true">\s*(\d{2})\s*<\/span>/g,
    ),
  ].map((achado) => achado[1]);
  expect(numeros).toHaveLength(entidades.length + temas.length);
  // O FAQ vai de 01 a 08 (oito perguntas) e a metodologia de 01 a 08.
  expect(numeros.slice(0, entidades.length)).toEqual(
    entidades.map((_, indice) => String(indice + 1).padStart(2, "0")),
  );
  expect(numeros.slice(entidades.length)).toEqual([
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
  ]);
  // Uma coluna de leitura: a lista não vira grade de duas colunas e o painel
  // limita a medida a 68ch. O controle segmentado tem alvos de 44 px, foco de
  // 2 px e um fade curto que respeita `prefers-reduced-motion`.
  const listaAntes = /\.home-antes-lista\{([^}]*)\}/.exec(css)?.[1] ?? "";
  expect(listaAntes).toContain("display:grid");
  expect(listaAntes).not.toContain("grid-template-columns");
  expect(css).not.toMatch(/home-faq-lista|home-metodologia-lista/);
  expect(css).toMatch(/\.home-antes-painel\{[^}]*max-width:68ch/);
  const abaCss = /\.home-antes-aba\{([^}]*)\}/.exec(css)?.[1] ?? "";
  expect(abaCss).toContain("min-height:44px");
  expect(css).toMatch(
    /\.home-antes-aba:focus-visible\{[^}]*outline:2px solid var\(--foco\)/,
  );
  expect(css).toMatch(/\[data-abas=["']?js["']?\]/);
  expect(css).toMatch(/@keyframes antes-painel-entra/);
  expect(css).toMatch(
    /@media \(prefers-reduced-motion:reduce\)\{[^@]*animation:none/,
  );
  const resumoItem =
    /\.home-pergunta summary,\s*\.home-tema summary\s*\{[^}]*\}/.exec(
      css,
    )?.[0] ?? "";
  expect(resumoItem).toContain("align-items:start");
  expect(resumoItem).toContain("min-height:56px");
  expect(resumoItem).toContain("padding-block:var(--esp-4)");
  expect(resumoItem).toContain("grid-template-columns:auto minmax(0,1fr) auto");
  expect(css).toMatch(
    /\.home-item-indice\s*\{[^}]*font-family:\s*var\(--fonte-mono\)/,
  );
  expect(css).toMatch(
    /\.home-pergunta summary::?after,\s*\.home-tema summary::?after\s*\{[^}]*color:\s*var\(--foco-texto\)/,
  );
  // O FAQ responde em interface e a metodologia explica na fonte de leitura,
  // que vem do `body` (tokens.test) — a distinção que o `DESIGN.md` descreve.
  expect(css).toMatch(
    /\.home-pergunta p\s*\{[^}]*font-family:\s*var\(--fonte-interface\)/,
  );
  expect(/\.home-tema p\s*\{([^}]*)\}/.exec(css)?.[1] ?? "").not.toContain(
    "font-family",
  );

  // 12. A Proveniência do rodapé (ticket 156): marca, frase PBE/INMETRO,
  //     fontes oficiais com link e o bloco de informações da base derivado do
  //     manifest; a Versão aparece uma vez, dentro da Proveniência, e não há
  //     uma quarta coluna.
  const rodape = textoDaPagina(html.slice(html.indexOf('class="site-footer"')));
  expect(rodape.match(/rodape-bloco rodape-/g) ?? []).toHaveLength(3);
  // A frase, o link oficial e a Versão não podem estar soltos em qualquer
  // coluna: pertencem à Proveniência, junto da marca e das informações da base.
  const inicioProveniencia = html.indexOf(
    'class="rodape-bloco rodape-proveniencia"',
  );
  const proveniencia = textoDaPagina(
    html.slice(inicioProveniencia, html.indexOf("</div>", inicioProveniencia)),
  );
  expect(proveniencia).toContain(
    "Base de dados fundamentada nas informações oficiais do Programa Brasileiro de Etiquetagem (PBE), disponibilizadas pelo INMETRO, conforme a Portaria INMETRO nº 269/2021.",
  );
  expect(proveniencia).toContain(
    "Dados de referência provenientes de fontes públicas oficiais, com histórico de atualização e validação. Consulte a fonte oficial",
  );
  expect(proveniencia).toContain("Informações da base de dados");
  expect(proveniencia).toContain(versao.texto);
  expect(proveniencia).not.toContain("Versão da tabela:");

  // A home continua sem baixar JSON no cliente.
  expect(html).not.toContain("consulta.json");
  expect(html).not.toContain("analises.json");
  expect(html).not.toContain("ofertas.json");
}

/**
 * A vitrine única de produto da home (ticket 114). Um **Aparelho em destaque**
 * tem Análise publicada com imagem de abertura **e** ao menos uma Oferta; o
 * cartão é compacto — foto, placa de dados oficiais, título da Análise, os dois
 * botões de leitura e a faixa da Oferta —, sem o resumo da Análise. A marca
 * aparece como logotipo quando há SVG e como texto quando não há — nunca um
 * placeholder. O teste olha só o HTML publicado.
 */
interface CartaoDestaqueEsperado {
  aparelhoId: string;
  slug: string;
  titulo: string;
  /** A descrição da Análise: o cartão não a republica. */
  descricao: string;
  marca: string;
  /** O nome no `alt` do logotipo; ausente quando a marca cai no texto. */
  logotipo?: string;
  capacidadeBtu: number;
  /** As URLs das Ofertas do Aparelho, na ordem do arquivo. */
  ofertas: string[];
  /** O texto alternativo da abertura: não aparece em nenhum cartão. */
  imagemAlt?: string;
}

/**
 * A foto decorativa dos cartões (ticket 149): a imagem padrão única, com
 * `alt=""` e `aria-hidden="true"`, sem `object-position` nem o `imagemAlt` da
 * Análise. Devolve o `src` para conferir que todos os cartões usam o mesmo
 * arquivo.
 */
function conferirImagemPadraoDoCartao(
  htmlDoCartao: string,
  imagemAltDaAnalise?: string,
): string {
  expect(htmlDoCartao).toContain('class="cartao-aparelho-foto"');
  const foto =
    /<span class="cartao-aparelho-foto"[^>]*>[\s\S]*?<img\b[^>]*>/.exec(
      htmlDoCartao,
    )?.[0];
  expect(foto, "foto do cartão ausente").toBeDefined();
  const img = /<img\b[^>]*>/.exec(foto ?? "")?.[0] ?? "";
  // O Astro serializa `alt=""` como `alt`; em qualquer forma, o alt é vazio.
  expect(img).toMatch(/\balt(?:=""|\s|>)/);
  expect(img).not.toMatch(/\balt="[^"]+"/);
  expect(img).toContain('aria-hidden="true"');
  expect(img).not.toContain("object-position");
  expect(htmlDoCartao).not.toContain("object-position");
  if (imagemAltDaAnalise !== undefined) {
    expect(htmlDoCartao).not.toContain(imagemAltDaAnalise);
  }
  const src = /\bsrc="([^"]+)"/.exec(img)?.[1];
  expect(src, "src da imagem padrão ausente").toBeDefined();
  expect(src).toContain("/ar-condicionado-padrao.");
  return src as string;
}

function conferirAparelhosEmDestaque(
  html: string,
  esperado: {
    capacidades: number[];
    capacidadesAusentes?: number[];
    cartoes: CartaoDestaqueEsperado[];
  },
): void {
  const inicio = html.indexOf('<section class="home-destaques"');
  expect(inicio, "seção Aparelhos em destaque ausente").toBeGreaterThan(-1);
  const secao = html.slice(inicio, html.indexOf("</section>", inicio));

  expect(secao).toContain('aria-labelledby="home-destaques-titulo"');
  expect(secao).toContain('id="home-destaques-titulo"');
  expect(secao).toContain("Aparelhos em destaque");
  expect(secao).toContain("Modelos com análise publicada, por capacidade.");
  expect(secao).not.toContain("Análises em destaque");
  expect(secao).not.toContain("analises-destaque");
  // O cartão não republica a data de publicação nem inventa um CTA de leitura.
  expect(secao).not.toContain("<time");
  expect(secao).not.toContain("datetime=");
  expect(secao).not.toContain("Ler análise");
  // O resumo da Análise não aparece: o cartão é título + dados + ações.
  const descricoes = esperado.cartoes.map((cartao) => cartao.descricao);
  for (const descricao of descricoes) {
    if (descricao.trim() !== "") {
      expect(secao).not.toContain(descricao);
    }
  }

  // Um painel por capacidade com conteúdo, na ordem da seleção.
  expect(secao.match(/class="home-destaques-painel"/g) ?? []).toHaveLength(
    esperado.capacidades.length,
  );
  for (const capacidade of esperado.capacidades) {
    expect(secao).toContain(`id="capacidade-${capacidade}"`);
    expect(secao).toContain(`Ver todos de ${formatarCapacidade(capacidade)}`);
    expect(secao).toContain(`href="/aparelhos/?btu=${capacidade}"`);
  }
  // Capacidade só com Oferta (ou sem cartão) não vira painel vazio.
  for (const capacidade of esperado.capacidadesAusentes ?? []) {
    expect(secao).not.toContain(`id="capacidade-${capacidade}"`);
    expect(secao).not.toContain(
      `Ver todos de ${formatarCapacidade(capacidade)}`,
    );
  }

  // Com duas ou mais capacidades o seletor nasce em chips; com uma só, a
  // capacidade é um rótulo estático.
  const chips = secao.match(/class="home-destaques-chip"/g) ?? [];
  if (esperado.capacidades.length > 1) {
    expect(chips).toHaveLength(esperado.capacidades.length);
    expect(secao).toContain('aria-pressed="true"');
    // O spec exige <button aria-pressed>, não um span ou div com o atributo.
    expect(secao).toContain(
      '<button type="button" class="home-destaques-chip"',
    );
  } else {
    expect(chips).toHaveLength(0);
  }

  const cartoes = [
    ...secao.matchAll(
      /<article class="cartao-aparelho cartao-aparelho--compacto">[\s\S]*?<\/article>/g,
    ),
  ].map((achado) => achado[0]);
  expect(cartoes).toHaveLength(esperado.cartoes.length);

  // A ordem é a das Análises, da mais recente para a mais antiga, por painel.
  const posicoes = esperado.cartoes.map((cartao) =>
    secao.indexOf(`href="/analises/${cartao.slug}/"`),
  );
  expect(posicoes.every((posicao) => posicao >= 0)).toBe(true);
  expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));

  const imagensPadrao = new Set<string>();
  for (const esperadoDoCartao of esperado.cartoes) {
    const cartao = cartoes.find((htmlCartao) =>
      htmlCartao.includes(`href="/analises/${esperadoDoCartao.slug}/"`),
    );
    expect(cartao, `cartão de ${esperadoDoCartao.slug} ausente`).toBeTruthy();
    const htmlCartao = cartao as string;
    const texto = textoDaPagina(htmlCartao);
    const dados = dadosDoAparelhoNaBase(esperadoDoCartao.aparelhoId);
    const leituras = valoresDoAparelho(esperadoDoCartao.aparelhoId);
    expect(
      dados,
      `Aparelho ${esperadoDoCartao.aparelhoId} fora da base`,
    ).toBeDefined();
    expect(leituras).toBeDefined();

    // O cartão não publica resumo nem o título da Análise: a leitura acontece
    // ao clicar em "Ver análise".
    expect(htmlCartao).not.toContain('class="cartao-aparelho-titulo"');
    expect(texto).not.toContain(esperadoDoCartao.titulo);
    expect(htmlCartao).not.toContain(esperadoDoCartao.descricao);
    imagensPadrao.add(
      conferirImagemPadraoDoCartao(htmlCartao, esperadoDoCartao.imagemAlt),
    );

    // O cartão compacto põe marca e modelo ao lado da foto; a placa 2×2 traz
    // os quatro dados técnicos, cada um com o rótulo escrito antes do valor.
    expect(htmlCartao).toContain('class="cartao-aparelho-placa"');
    expect(htmlCartao).toContain('class="cartao-aparelho-ident"');
    expect(htmlCartao).toContain('class="cartao-aparelho-modelo"');
    expect(texto).toContain(dados?.modelo as string);
    expect(texto).toContain(formatarCapacidade(esperadoDoCartao.capacidadeBtu));
    expect(texto).not.toContain("Marca:");
    expect(texto).not.toContain("Modelo:");
    for (const rotulo of ["Capacidade:", "IDRS:", "Classe:", "Tipo:"]) {
      expect(texto).toContain(rotulo);
    }
    expect(texto).toContain(leituras?.idrs as string);
    expect(texto).toContain(leituras?.classe as string);
    const etiquetaDaClasse = htmlCartao.match(
      /<span class="etiqueta-classe" data-classe="([A-F])"/,
    );
    expect(
      etiquetaDaClasse,
      "Classe do cartão deve usar a etiqueta colorida",
    ).not.toBeNull();
    expect(htmlCartao).not.toContain("Consumo anual");

    // Marca: logotipo oficial com o nome no `alt`, ou o nome em texto quando
    // não existe arquivo — sem placeholder.
    if (esperadoDoCartao.logotipo !== undefined) {
      expect(htmlCartao).toContain('class="marca-logo-imagem"');
      expect(htmlCartao).toContain(`alt="${esperadoDoCartao.logotipo}"`);
      // O nome da marca não aparece como texto na placa: só no `alt` do
      // logotipo SVG. O título da Análise pode conter o nome, mas a placa não.
      const placaHtml =
        htmlCartao.match(
          /<dl class="cartao-aparelho-placa">[\s\S]*?<\/dl>/,
        )?.[0] ?? "";
      expect(placaHtml).not.toContain(`>${esperadoDoCartao.logotipo}<`);
    } else {
      expect(htmlCartao).toContain(
        `class="marca-logo-fallback">${esperadoDoCartao.marca}<`,
      );
      expect(htmlCartao).not.toContain('class="marca-logo-imagem"');
    }

    // As duas ações de leitura ficam lado a lado e levam a destinos próprios:
    // "Ver análise" à Análise, "Ver ficha técnica" ao Aparelho.
    expect(htmlCartao).toContain('class="cartao-aparelho-acoes"');
    expect(htmlCartao).toMatch(
      /<a class="cartao-aparelho-acao" href="\/analises\/[^"]+"[^>]*data-astro-prefetch/,
    );
    expect(htmlCartao).toContain("Ver análise");
    expect(htmlCartao).toContain(
      `<a class="cartao-aparelho-acao" href="/aparelhos/${esperadoDoCartao.aparelhoId}/"`,
    );
    expect(htmlCartao).toContain("Ver ficha técnica");

    // A faixa da Oferta ocupa a largura do cartão: badge à esquerda e
    // "Ver oferta" à direita, cada um como link próprio para o mesmo destino,
    // com os atributos do afiliado.
    expect(htmlCartao).toContain('class="cartao-aparelho-oferta"');
    expect(htmlCartao).toContain("Ver oferta");
    for (const url of esperadoDoCartao.ofertas) {
      expect(htmlCartao).toContain(`href="${url}"`);
    }
    expect(htmlCartao).toContain('rel="sponsored nofollow noopener"');
    expect(htmlCartao).toContain('target="_blank"');
    expect(htmlCartao).toContain('class="cartao-aparelho-oferta-loja"');
    expect(htmlCartao).toContain('class="cartao-aparelho-oferta-cta"');
    expect(htmlCartao).toContain('class="cartao-aparelho-oferta-icone"');
    expect(htmlCartao).toContain('d="M5 12h14M13 6l6 6-6 6"');
    expect(htmlCartao).not.toContain("→");
  }
  expect(imagensPadrao.size).toBe(1);

  const css = cssDaPagina(html);
  // Grade 1/2/4 colunas (ticket 129): um cartão abaixo de 640 px, dois entre
  // 640 e 1023 px e quatro a partir de 1024 px; o cartão compacto tem teto de
  // 20rem e fica centralizado na célula.
  conterDeclaracoes(css, ".home-destaques-cartoes", [
    "grid-template-columns:minmax(0,1fr)",
  ]);
  expect(css).toMatch(
    /@media \(width>=40rem\)\{\.home-destaques-cartoes\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}\}/,
  );
  expect(css).toMatch(
    /@media \(width>=64rem\)\{\.home-destaques-cartoes\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}\}/,
  );
  conterDeclaracoes(css, ".home-destaque-cartao", ["justify-content:center"]);
  conterDeclaracoes(css, ".cartao-aparelho--compacto", [
    "max-width:20rem",
    "padding:var(--esp-4)",
  ]);
  const regraCompacto = regraCss(css, ".cartao-aparelho--compacto").join(";");
  expect(regraCompacto).toContain('"foto ident"');
  expect(regraCompacto).toContain("84px minmax(0,1fr)");
  // O cartão é a superfície mineral sobre o papel, com padding de 16 px em
  // todos os formatos, sem sombra, sem lift e sem hover de borda (o cartão não
  // é mais um alvo clicável).
  conterDeclaracoes(css, ".cartao-aparelho", [
    "background:var(--mineral)",
    "border:1px solid var(--linha)",
    "border-radius:var(--raio-lg)",
    "padding:var(--esp-4)",
  ]);
  const regraCartao = regraCss(css, ".cartao-aparelho").join(";");
  expect(regraCartao).not.toContain("box-shadow");
  expect(regraCartao).not.toContain("translateY");
  expect(css).not.toContain(".cartao-aparelho:hover");
  expect(css).not.toContain("cartao-aparelho-resumo");
  expect(css).not.toContain("cartao-aparelho-prancha");
  expect(css).not.toContain("cartao-aparelho-leituras");
  expect(css).not.toContain(".cartao-aparelho--retrato");
  expect(css).not.toContain(".cartao-aparelho-faixa");
  expect(css).not.toContain(".cartao-aparelho-tipo");
  // A imagem padrão ocupa um quadro 4:3 de 84 px, sem padding, e mostra o
  // arquivo inteiro.
  conterDeclaracoes(css, ".cartao-aparelho-foto", [
    "width:84px",
    "aspect-ratio:4/3",
    "background:var(--giz)",
  ]);
  const regraFoto = regraCss(css, ".cartao-aparelho-foto").join(";");
  expect(regraFoto).not.toContain("padding");
  expect(regraFoto).not.toContain("height:84px");
  conterDeclaracoes(css, ".cartao-aparelho-foto img", ["object-fit:contain"]);
  // A placa 2×2 tem células giz separadas por hairline sobre o mineral, com o
  // par rótulo/valor em mono.
  conterDeclaracoes(css, ".cartao-aparelho-placa", [
    "background:var(--linha)",
    "border-radius:var(--raio-sm)",
    "font-family:var(--fonte-mono)",
    "grid-template-columns:repeat(2,minmax(0,1fr))",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-dado", ["background:var(--giz)"]);
  conterDeclaracoes(css, ".cartao-aparelho-dado dt", [
    "text-transform:uppercase",
    "font-size:.6875rem",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-dado dd", ["font-size:.8125rem"]);
  // A Classe usa a etiqueta colorida da tabela, num tamanho próprio da placa.
  conterDeclaracoes(css, ".cartao-aparelho .etiqueta-classe", [
    "min-width:1.5rem",
    "padding:1px 5px",
    "border-width:1px",
    "font-size:.6875rem",
  ]);
  // O logotipo não tem altura fixa: a área óptica chega inline; o modelo
  // reserva duas linhas e os cartões ficam com a mesma altura.
  conterDeclaracoes(
    css,
    ".cartao-aparelho-ident .marca-logo,.cartao-aparelho-cabeca .marca-logo",
    ["max-width:100%"],
  );
  conterDeclaracoes(
    css,
    ".cartao-aparelho-ident .marca-logo-imagem,.cartao-aparelho-cabeca .marca-logo-imagem",
    ["object-fit:contain", "object-position:left center"],
  );
  // Os dois botões iguais com 40 px de alvo, raio de 8 px, sombra de 1 px e
  // hover mineral, nunca papel.
  conterDeclaracoes(css, ".cartao-aparelho-acoes", [
    "grid-template-columns:repeat(2,minmax(0,1fr))",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-acao", [
    "min-height:40px",
    "border-radius:var(--raio-md)",
    "background:var(--giz)",
    "font-size:.8125rem",
    "font-weight:600",
    "box-shadow:0 1px #082a450f",
  ]);
  conterDeclaracoes(
    css,
    ".cartao-aparelho-acao:hover,.cartao-aparelho-acao:focus-visible",
    [
      "border-color:var(--selecao-borda)",
      "background:var(--selecao-hover)",
      "color:var(--brisa-tinta)",
    ],
  );
  conterDeclaracoes(css, ".cartao-aparelho-acao:active", [
    "border-color:var(--selecao-borda)",
    "background:var(--selecao-fundo)",
    "color:var(--brisa-tinta)",
  ]);
  expect(css).not.toMatch(
    /\.cartao-aparelho-acao:hover[^{]*\{[^}]*var\(--papel\)/,
  );
  // A faixa da Oferta V1 tem hairline no topo, badge à esquerda e botão à
  // direita; o botão usa os estados do primário (Unificado 3, ticket 147):
  // azul-petróleo em repouso, azul-gelo no hover/foco e `--selecao-ativa`
  // no pressed, com borda visual de 2 px via inset shadow.
  conterDeclaracoes(css, ".cartao-aparelho-oferta", [
    "justify-content:space-between",
    "border-top:1px solid var(--linha)",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-oferta-loja", [
    "min-height:36px",
    "border-radius:var(--raio-md)",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-oferta-loja .loja-marca", [
    "min-height:36px",
    "padding:0 var(--esp-2)",
    "border-radius:var(--raio-sm)",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-oferta-cta", [
    "border:1px solid var(--azul-frio)",
    "background:var(--azul-frio)",
    "color:var(--giz)",
    "font-size:.8125rem",
    "font-weight:600",
    "min-height:36px",
    "border-radius:var(--raio-md)",
    "box-shadow:0 1px #082a450f",
  ]);
  conterDeclaracoes(
    css,
    ".cartao-aparelho-oferta-cta:hover,.cartao-aparelho-oferta-cta:focus-visible",
    [
      "background:var(--selecao-fundo)",
      "border-color:var(--selecao-borda)",
      "box-shadow:inset 0 0 0 1px var(--selecao-borda)",
      "color:var(--brisa-tinta)",
    ],
  );
  conterDeclaracoes(css, ".cartao-aparelho-oferta-cta:active", [
    "background:var(--selecao-ativa)",
    "border-color:var(--selecao-borda)",
    "box-shadow:inset 0 0 0 1px var(--selecao-borda)",
    "color:var(--brisa-tinta)",
  ]);
  conterDeclaracoes(css, ".cartao-aparelho-oferta-icone", [
    "width:18px",
    "height:18px",
    "color:var(--giz)",
  ]);
  // No cartão esmaecido do carrossel a seta volta ao neutro do texto
  // (`--tinta`), nunca ao azul-petróleo do cartão ativo (ticket 143).
  expect(css).toMatch(
    /\.home-hero-cartao--esmaecido \.cartao-aparelho-oferta-icone[^{]*\{[^}]*color:var\(--tinta\)/,
  );
  expect(css).not.toMatch(
    /\.home-hero-cartao--esmaecido \.cartao-aparelho-oferta-icone[^{]*\{[^}]*color:var\(--azul-frio\)/,
  );
  conterDeclaracoes(css, ".cartao-aparelho-oferta-loja .loja-logo", [
    "height:20px",
  ]);
  // O catálogo usa o mesmo cartão em escala densa.
  conterDeclaracoes(css, ".cartao-aparelho--retangular .cartao-aparelho-acao", [
    "min-height:34px",
    "font-size:.75rem",
  ]);
  conterDeclaracoes(
    css,
    ".cartao-aparelho--retangular .cartao-aparelho-oferta-cta",
    ["min-height:32px", "font-size:.75rem"],
  );
  conterDeclaracoes(
    css,
    ".cartao-aparelho--retangular .cartao-aparelho-oferta-loja .loja-logo",
    ["height:15px"],
  );
  conterDeclaracoes(css, ".cartao-aparelho--retangular .cartao-aparelho-dado", [
    "padding:var(--esp-2) var(--esp-3)",
  ]);
  conterDeclaracoes(
    css,
    ".cartao-aparelho--retangular .cartao-aparelho-dado dt",
    ["font-size:.625rem"],
  );
  conterDeclaracoes(
    css,
    ".cartao-aparelho--retangular .cartao-aparelho-dado dd",
    ["font-size:.75rem"],
  );
  conterDeclaracoes(css, ".cartao-aparelho--retangular .etiqueta-classe", [
    "min-width:1.25rem",
    "padding:1px 4px",
    "font-size:.625rem",
  ]);
  // No celular os alvos do cartão voltam ao mínimo de 44 px, inclusive no
  // formato denso do catálogo.
  expect(css).toMatch(
    /@media \(width<=639px\)\{\.cartao-aparelho \.cartao-aparelho-acao[^}]*min-height:44px/,
  );
  conterDeclaracoes(css, ".home-destaques-ver-todos", ["min-height:44px"]);
}

/**
 * Índice editorial (tickets 82 e 148): todas as Análises em cartões D iguais,
 * numa grade de duas colunas no desktop, com a imagem padrão decorativa, sem
 * legenda de prancha nem ordinal e nenhuma data de publicação na rota. A prova
 * lê só o HTML e o CSS publicados — nenhum dado ou foto é inventado.
 */
function conferirIndiceEditorial(
  html: string,
  analises: readonly AnaliseFixture[],
): void {
  const urlDe = (analise: AnaliseFixture): string =>
    `/analises/${analise.slug}/`;
  expect(analises.length).toBeGreaterThan(0);

  conferirShell(html, { ativo: "Análises", largura: "shell" });
  expect(html).toContain("<h1>Análises</h1>");
  expect(textoDaPagina(html)).toContain(
    "Leituras editoriais para decidir a compra, sempre com link para os dados oficiais do INMETRO de cada Aparelho.",
  );
  expect(html).toContain('class="indice-analises"');
  expect(html).not.toContain("analises-cartao");

  // Nem manchete nem régua: todas as Análises estão na mesma grade de cartões
  // D, sem a legenda de prancha nem o ordinal que existiam antes do #148.
  expect(html).not.toContain("indice-destaque");
  expect(html).not.toContain("indice-analises-linhas");
  expect(html).not.toContain("indice-prancha");
  expect(html).not.toMatch(/aria-hidden="true">\d{2}<\/span>/);
  expect(html.match(/<article class="indice-cartao">/g) ?? []).toHaveLength(
    analises.length,
  );

  const cartoes = [
    ...html.matchAll(/<article class="indice-cartao">[\s\S]*?<\/article>/g),
  ].map((achado) => achado[0]);
  expect(cartoes).toHaveLength(analises.length);

  // A data não aparece na rota — nem como `<time>`, nem como atributo, nem como
  // texto —, mas continua no frontmatter e na ordenação do carregador.
  expect(html).not.toContain("<time");
  expect(html).not.toContain("datetime=");
  for (const analise of analises) {
    expect(html).not.toContain(analise.data);
  }

  const imagensPadrao = new Set<string>();
  analises.forEach((analise, indice) => {
    const cartao = cartoes[indice] as string;
    expect(cartao).toContain(`href="${urlDe(analise)}"`);
    expect(cartao).toContain(
      `<h2 class="indice-cartao-titulo"><a href="${urlDe(analise)}" data-astro-prefetch>`,
    );

    // A imagem padrão é decorativa e única em todo cartão: `alt` vazio dentro
    // de um bloco `aria-hidden`, sem a foto de abertura nem o `imagemFoco`.
    expect(cartao.match(/<img\b/g) ?? []).toHaveLength(1);
    expect(cartao).toMatch(
      /<span class="indice-cartao-midia" aria-hidden="true"><img\b[^>]*\balt(?:=""|\s|>)/,
    );
    const imagem = /<img\b[^>]*>/.exec(cartao)?.[0] as string;
    expect(imagem).not.toMatch(/\balt="[^"]+"/);
    expect(imagem).not.toContain("object-position");
    expect(imagem).toContain('loading="lazy"');
    expect(imagem).toContain('decoding="async"');
    const src = /\bsrc="([^"]+)"/.exec(imagem)?.[1];
    expect(src).toBeTruthy();
    expect(src).toContain("/ar-condicionado-padrao.");
    imagensPadrao.add(src as string);
    if (analise.imagemAlt !== undefined) {
      expect(html).not.toContain(analise.imagemAlt);
    }

    // Ações: "Ler análise" no botão primário com seta e "Ficha técnica" no
    // secundário, ambos com prefetch e alvo de 44 px. O Aparelho Ausente não
    // ganha ficha, marca, modelo nem BTU — a ação fica sozinha na linha.
    expect(cartao).toMatch(
      /<a class="botao botao-primario indice-cartao-acao" href="\/analises\/[^"]+" data-astro-prefetch(?:="")?>/,
    );
    expect(cartao).toContain("Ler análise");
    expect(cartao).toContain("indice-cartao-acao");
    const idDoCartao =
      /<div class="indice-cartao-id">([\s\S]*?)<\/div>/.exec(cartao)?.[1] ?? "";
    const dados = dadosDoAparelhoNaBase(analise.aparelhoId);
    if (dados === undefined) {
      expect(cartao).toContain("Fora da tabela atual");
      expect(textoVisivel(idDoCartao)).toBe("Fora da tabela atual");
      expect(cartao).toContain("indice-cartao-acoes--unica");
      expect(cartao).not.toContain("Ficha técnica");
      expect(cartao).not.toContain(`href="/aparelhos/${analise.aparelhoId}/"`);
      expect(cartao).not.toContain('class="indice-cartao-modelo"');
      expect(cartao.match(/class="botao\b/g) ?? []).toHaveLength(1);
    } else {
      expect(cartao).toContain(
        `<span class="indice-cartao-marca">${dados.marca}</span>`,
      );
      const textoId = textoVisivel(idDoCartao);
      expect(textoId).toContain(dados.marca);
      expect(textoId).toContain(dados.modelo);
      for (const capacidade of dados.capacidades) {
        expect(textoId).toContain(capacidade);
      }
      expect(cartao).toContain(`href="/aparelhos/${analise.aparelhoId}/"`);
      expect(cartao).toContain("Ficha técnica");
      expect(cartao).not.toContain("indice-cartao-acoes--unica");
      expect(cartao.match(/class="botao\b/g) ?? []).toHaveLength(2);
      expect(cartao).toMatch(
        /<a class="botao botao-secundario indice-cartao-acao" href="\/aparelhos\/[^"]+" data-astro-prefetch(?:="")?>/,
      );
    }
  });
  expect(imagensPadrao.size).toBe(1);

  // A ordem é a do carregador: a mais recente primeiro, sem destaque de posição.
  const posicoes = analises.map((analise) =>
    html.indexOf(`href="${urlDe(analise)}"`),
  );
  expect(posicoes.every((posicao) => posicao >= 0)).toBe(true);
  for (let indice = 1; indice < posicoes.length; indice += 1) {
    expect(posicoes[indice]).toBeGreaterThan(posicoes[indice - 1] as number);
  }

  const css = cssDaPagina(html);
  expect(css).not.toMatch(/\.indice-destaque|\.indice-linha/);
  expect(css).not.toContain("indice-prancha");
  conterDeclaracoes(css, ".indice-analises", ["width:100%", "max-width:74rem"]);
  conterDeclaracoes(css, ".indice-analises-lista", [
    "display:grid",
    "grid-template-columns:repeat(2,minmax(0,1fr))",
    "gap:var(--esp-5)",
  ]);

  // O cartão D: mineral com hairline e raio de 14 px, mídia de 128 px à
  // esquerda, identificação e título ao lado, resumo na largura toda e ações
  // em duas colunas separadas por hairline.
  conterDeclaracoes(css, ".indice-cartao", [
    "height:100%",
    "border:1px solid var(--linha)",
    "border-radius:var(--raio-lg)",
    "background:var(--mineral)",
    "column-gap:var(--esp-5)",
    "row-gap:var(--esp-3)",
  ]);
  expect(css).toMatch(
    /\.indice-cartao\{[^}]*grid-template(?:-columns)?:[^}]*128px minmax\(0,1fr\)/,
  );
  conterDeclaracoes(css, ".indice-cartao-midia", [
    "aspect-ratio:4/3",
    "width:100%",
    "overflow:hidden",
    "border-radius:var(--raio-md)",
  ]);
  conterDeclaracoes(css, ".indice-cartao-midia img", [
    "display:block",
    "width:100%",
    "height:100%",
    "object-fit:cover",
  ]);
  conterDeclaracoes(css, ".indice-cartao-meta", [
    "font-family:var(--fonte-mono)",
    "font-size:.6875rem",
    "letter-spacing:.06em",
    "font-variant-numeric:tabular-nums",
  ]);
  // A marca fica um pouco maior que a capacidade (ticket 150, ajuste pedido):
  // mesmo mono, 0,8 rem e entrelinha 1,25, sem sair da linha de meta.
  conterDeclaracoes(css, ".indice-cartao-marca", [
    "color:var(--tinta)",
    "font-size:.8rem",
    "font-weight:600",
    "line-height:1.25",
    "text-transform:uppercase",
  ]);
  conterDeclaracoes(css, ".indice-cartao-capacidade", [
    "font-size:.75rem",
    "line-height:1.25",
  ]);
  conterDeclaracoes(css, ".indice-cartao-modelo", [
    "font-family:var(--fonte-mono)",
    "font-size:.76rem",
    "font-weight:500",
  ]);
  conterDeclaracoes(css, ".indice-cartao-titulo", [
    "font-size:1.3rem",
    "text-wrap:balance",
  ]);
  conterDeclaracoes(css, ".indice-cartao-resumo", [
    "display:-webkit-box",
    "font-size:.86rem",
    "overflow:hidden",
    "-webkit-line-clamp:3",
  ]);
  conterDeclaracoes(css, ".indice-cartao-acoes", [
    "display:grid",
    "grid-template-columns:1fr 1fr",
    "gap:var(--esp-3)",
    "padding-top:var(--esp-4)",
    "border-top:1px solid var(--linha)",
  ]);
  conterDeclaracoes(css, ".indice-cartao-acoes--unica", [
    "grid-template-columns:minmax(0,1fr)",
  ]);
  conterDeclaracoes(css, ".indice-cartao-acoes .botao", [
    "width:100%",
    "min-height:44px",
  ]);

  // Hover e foco: borda azul-frio, foco ciano, título sublinhado e foco
  // visível nos links e botões do cartão.
  conterDeclaracoes(css, ".indice-cartao:hover", [
    "border-color:var(--azul-frio)",
  ]);
  conterDeclaracoes(css, ".indice-cartao:focus-within", [
    "border-color:var(--foco)",
  ]);
  expect(css).toMatch(
    /\.indice-cartao:hover \.indice-cartao-titulo a,\.indice-cartao:focus-within \.indice-cartao-titulo a\{[^}]*text-decoration:underline/,
  );
  expect(css).toMatch(
    /\.indice-cartao:hover \.indice-cartao-titulo a,\.indice-cartao:focus-within \.indice-cartao-titulo a\{[^}]*text-decoration-color:var\(--foco\)/,
  );

  // Abaixo de 760 px a grade vira uma coluna, o cartão estreita a mídia para
  // 104 px, o título ocupa a largura toda e o resumo perde o corte de 3 linhas.
  const mobile = css.slice(css.indexOf("@media (width<=760px)"));
  expect(mobile.indexOf("@media (width<=760px)")).toBeGreaterThan(-1);
  expect(mobile).toMatch(
    /^@media \(width<=760px\)\{[^@]*\.indice-analises-lista\{[^}]*grid-template-columns:minmax\(0,1fr\)/,
  );
  expect(mobile).toMatch(
    /^@media \(width<=760px\)\{[^@]*\.indice-cartao\{[^}]*grid-template-columns:104px minmax\(0,1fr\)/,
  );
  const resumoMobile =
    /@media \(width<=760px\)\{[^@]*\.indice-cartao-resumo\{([^}]*)\}/.exec(
      mobile,
    )?.[1] ?? "";
  expect(resumoMobile).toContain("display:block");
  expect(resumoMobile).toContain("overflow:visible");
  expect(resumoMobile).toContain("-webkit-line-clamp:unset");
}

function mdx(analise: AnaliseFixture, corpo: string): string {
  const imagem =
    analise.imagem === undefined
      ? ""
      : `imagem: ${analise.imagem}\nimagemAlt: "${analise.imagemAlt ?? ""}"\n`;
  const foco =
    analise.imagemFoco === undefined
      ? ""
      : `imagemFoco: "${analise.imagemFoco}"\n`;
  return `---
aparelhoId: ${analise.aparelhoId}
slug: ${analise.slug}
titulo: "${analise.titulo}"
descricao: "${analise.descricao}"
data: ${analise.data}
${imagem}${foco}---

${corpo}
`;
}

/**
 * Template editorial da Análise (ticket 83): o `<article>` publica a trilha, o
 * H1 display, a linha mono, a nota, o corpo e os CTAs nessa ordem. A trilha
 * mantém o `Article` e ganha o `BreadcrumbList` no ticket 86.
 */
function conferirTemplateEditorial(
  html: string,
  esperado: { url: string; titulo: string; aparelhoId: string },
): void {
  const inicio = html.indexOf('<article class="analise-artigo">');
  expect(inicio, "artigo editorial ausente").toBeGreaterThan(-1);
  const artigo = html.slice(inicio, html.indexOf("</article>", inicio));
  const css = cssDaPagina(html);

  // Trilha visual antes do título, com o `BreadcrumbList` (ticket 86) saindo
  // dos mesmos itens: Início / Análises / título, em URL absoluta.
  expect(artigo).toContain('<nav class="trilha analise-trilha"');
  expect(artigo).toContain('aria-label="Trilha de navegação"');
  expect(artigo).toContain(
    'href="/analises/" data-astro-prefetch>Análises</a>',
  );
  expect(artigo).toContain('aria-current="page"');
  expect(artigo.indexOf("analise-trilha")).toBeLessThan(
    artigo.indexOf("analise-titulo"),
  );
  // O `Article` continua sendo o primeiro bloco; o breadcrumb vem depois.
  const blocos = jsonLdsDaPagina(html);
  expect(blocos.map((bloco) => bloco["@type"])).toEqual([
    "Article",
    "BreadcrumbList",
  ]);
  const trilhaEstruturada = blocos[1] as {
    itemListElement: Array<{ position: number; name: string; item: string }>;
  };
  const itensTrilha = trilhaEstruturada.itemListElement;
  expect(itensTrilha.map((item) => item.position)).toEqual([1, 2, 3]);
  expect(itensTrilha.map((item) => item.name)).toEqual([
    "Início",
    "Análises",
    esperado.titulo,
  ]);
  expect(itensTrilha.map((item) => item.item)).toEqual([
    "https://especialista-do-ar.pages.dev/",
    "https://especialista-do-ar.pages.dev/analises/",
    esperado.url,
  ]);
  // Coerência com a trilha visível: mesmos rótulos, na mesma ordem.
  for (const item of itensTrilha.slice(0, 2)) {
    expect(artigo).toContain(`>${item.name}</a>`);
  }

  expect(artigo).toContain('<h1 class="analise-titulo">');
  expect(artigo).toContain('<p class="analise-meta">');
  expect(artigo).toMatch(/<time datetime="\d{4}-\d{2}-\d{2}">/);
  expect(artigo).toMatch(/\d+ min de leitura/);
  expect(jsonLdDaPagina(html)["@type"]).toBe("Article");

  // A nota de transparência é a mesma de sempre, agora como bloco de nota.
  const nota = /<aside class="analise-nota"[\s\S]*?<\/aside>/.exec(artigo);
  expect(nota).not.toBeNull();
  expect(textoDaPagina(nota?.[0] ?? "")).toContain("Aviso de transparência");
  expect(textoDaPagina(nota?.[0] ?? "")).toContain(
    "Este artigo contém links de afiliados. Podemos receber uma comissão pelas compras realizadas através desses links, sem custo adicional para você.",
  );
  expect(artigo.indexOf("analise-nota")).toBeLessThan(
    artigo.indexOf("analise-corpo"),
  );

  // Estrutura do corpo: subtítulos, lista, link e citação saem no HTML.
  expect(artigo).toContain('<div class="analise-corpo">');
  expect(artigo).toMatch(/<h2[^>]*>Uma seção<\/h2>/);
  expect(artigo).toMatch(/<h3[^>]*>Um detalhe<\/h3>/);
  expect(artigo).toContain("<li>primeiro item</li>");
  expect(artigo).toContain('href="/aparelhos/"');
  expect(artigo).toContain("<blockquote>");

  // Layout B (ticket 150): cabeçalho na largura toda, coluna principal de
  // leitura e lateral com "Neste artigo" (H2 reais, na ordem) e "Dados do
  // aparelho" (base publicada, travessão para dado ausente).
  expect(artigo).toContain('<div class="analise-topo">');
  expect(artigo).toContain('<div class="analise-principal">');
  expect(artigo).toContain(
    '<aside class="analise-lateral" aria-label="Apoio à leitura">',
  );
  expect(artigo.indexOf("analise-topo")).toBeLessThan(
    artigo.indexOf("analise-principal"),
  );
  expect(artigo.indexOf("analise-principal")).toBeLessThan(
    artigo.indexOf("analise-lateral"),
  );
  expect(artigo.indexOf("analise-nota")).toBeLessThan(
    artigo.indexOf("analise-principal"),
  );
  expect(artigo.indexOf("analise-titulo")).toBeLessThan(
    artigo.indexOf("analise-nota"),
  );

  const lateral =
    /<aside class="analise-lateral"[\s\S]*?<\/aside>/.exec(artigo)?.[0] ?? "";
  const navNesteArtigo =
    /<nav class="analise-lateral-bloco" aria-labelledby="analise-lateral-neste-artigo">([\s\S]*?)<\/nav>/.exec(
      lateral,
    )?.[1] ?? "";
  expect(navNesteArtigo).toContain(
    '<p class="analise-lateral-rotulo" id="analise-lateral-neste-artigo">Neste artigo</p>',
  );
  const linksDoIndice = [
    ...navNesteArtigo.matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/g),
  ].map((achado) => ({ slug: achado[1], texto: achado[2] }));
  const h2DoCorpo = [
    ...artigo.matchAll(/<h2 id="([^"]+)"[^>]*>([^<]+)<\/h2>/g),
  ].map((achado) => ({ slug: achado[1], texto: achado[2] }));
  expect(h2DoCorpo.length).toBeGreaterThan(0);
  expect(linksDoIndice).toEqual(h2DoCorpo);
  expect(linksDoIndice.map((link) => link.texto)).not.toContain("Um detalhe");

  const dados = dadosDaLateralNaBase(esperado.aparelhoId);
  expect(dados, "Aparelho da fixture ausente da base").toBeDefined();
  const secaoDados =
    /<section class="analise-lateral-bloco" aria-labelledby="analise-lateral-dados">[\s\S]*?<\/section>/.exec(
      lateral,
    )?.[0] ?? "";
  expect(secaoDados).toContain("Dados do aparelho");
  const textoDados = textoVisivel(secaoDados);
  for (const rotulo of ["Marca", "Modelo", "Capacidade", "Classe", "Tensão"]) {
    expect(textoDados).toContain(rotulo);
  }
  for (const valor of [
    dados?.marca as string,
    dados?.modelo as string,
    dados?.capacidade as string,
    dados?.classe as string,
    dados?.tensao as string,
  ]) {
    expect(textoDados).toContain(valor);
  }
  // Dado ausente vira travessão nas duas pontas do contrato (capacidade,
  // Classe e tensão), como na ficha e na comparação.
  expect(formatarFaixa([], " BTU/h")).toBe("—");
  expect(formatarClasse([])).toBe("—");
  expect(formatarFaixa([], " V")).toBe("—");

  // A tabela do corpo continua tabela, com cabeçalhos escopados e uma região
  // de rolagem rotulada e focável no celular (ticket 87).
  const tabelaCorpo = /<section class="analise-tabela"[\s\S]*?<\/section>/.exec(
    artigo,
  );
  expect(tabelaCorpo, "tabela da Análise ausente").not.toBeNull();
  const htmlTabela = tabelaCorpo?.[0] ?? "";
  expect(htmlTabela).toContain('tabindex="0"');
  expect(htmlTabela).toContain(
    'aria-label="Dados oficiais e fabricante; role horizontalmente para ver todas as colunas"',
  );
  expect(htmlTabela).toContain(
    "<caption>Dado, INMETRO e fabricante da fixture</caption>",
  );
  for (const cabecalho of [
    '<th scope="col">Dado</th>',
    '<th scope="col">INMETRO</th>',
    '<th scope="col">Fabricante</th>',
    '<th scope="row">Capacidade</th>',
  ]) {
    expect(htmlTabela).toContain(cabecalho);
  }

  // Figura real (a da fixture), com dimensões inferidas e atributos explícitos.
  const figura = /<figure class="analise-figura">[\s\S]*?<\/figure>/.exec(
    artigo,
  );
  expect(figura, "figura da Análise ausente").not.toBeNull();
  const imagem = /<img[^>]+>/.exec(figura?.[0] ?? "");
  expect(imagem).not.toBeNull();
  for (const atributo of [
    'width="2736"',
    'height="2188"',
    'loading="eager"',
    'decoding="async"',
    'alt="Foto real da abertura"',
  ]) {
    expect(imagem?.[0]).toContain(atributo);
  }
  expect(figura?.[0]).toContain("Legenda da figura");

  // Contrato visual publicado no CSS (o minificador remove os espaços).
  conterDeclaracoes(css, ".analise-titulo", [
    "font-family:var(--fonte-interface)",
    "font-size:var(--texto-display)",
    "font-weight:var(--peso-medio)",
    "line-height:var(--entrelinha-display)",
  ]);
  conterDeclaracoes(css, ".analise-meta", [
    "font-family:var(--fonte-mono)",
    "font-variant-numeric:tabular-nums",
  ]);
  // Layout B (ticket 150): grade de duas colunas no desktop, cabeçalho na
  // largura toda, leitura em 68 ch e lateral sticky de 15 rem com vão de 48 px.
  conterDeclaracoes(css, ".analise-artigo", [
    "display:grid",
    "width:100%",
    "max-width:74rem",
    "margin-inline:auto",
    "column-gap:48px",
  ]);
  expect(css).toMatch(
    /\.analise-artigo\{[^}]*grid-template-columns:minmax\(0,1fr\) 15rem/,
  );
  conterDeclaracoes(css, ".analise-topo", ["grid-column:1/-1"]);
  conterDeclaracoes(css, ".analise-principal", [
    "min-width:0",
    "max-width:var(--largura-leitura)",
  ]);
  conterDeclaracoes(css, ".analise-lateral", [
    "position:sticky",
    "align-self:start",
    "flex-direction:column",
  ]);
  conterDeclaracoes(css, ".analise-lateral-indice", [
    "flex-direction:column",
    "font-size:.82rem",
  ]);
  conterDeclaracoes(css, ".analise-lateral-fatos dd", [
    "font-variant-numeric:tabular-nums",
    "font-weight:500",
    "text-align:right",
  ]);
  // Abaixo de 56,25 rem a lateral some e o artigo volta à coluna única de 68 ch.
  const colunaUnica = css.slice(css.indexOf("@media (width<=56.25rem)"));
  expect(colunaUnica.indexOf("@media (width<=56.25rem)")).toBeGreaterThan(-1);
  expect(colunaUnica).toMatch(
    /^@media \(width<=56\.25rem\)\{[^@]*\.analise-artigo\{[^}]*display:block/,
  );
  expect(colunaUnica).toMatch(
    /\.analise-artigo\{[^}]*max-width:var\(--largura-leitura\)/,
  );
  expect(colunaUnica).toMatch(/\.analise-lateral\{[^}]*display:none/);
  expect(colunaUnica).toMatch(/\.analise-principal\{[^}]*max-width:none/);

  // O aviso de transparência é discreto (ticket 150): 0,78 rem em --mudo, sem
  // fundo, sem borda lateral e sem caixa; o rótulo mantém peso discreto.
  conterDeclaracoes(css, ".analise-nota", [
    "max-width:var(--largura-leitura)",
    "padding:0",
    "border:0",
    "border-radius:0",
    "color:var(--mudo)",
    "font-size:.78rem",
    "line-height:1.55",
  ]);
  const regraNota = regraCss(css, ".analise-nota");
  expect(regraNota).not.toContain("border-left:2px solid var(--foco)");
  expect(regraNota).not.toContain("background:var(--superficie)");
  conterDeclaracoes(css, ".analise-nota strong", [
    "color:var(--grafite)",
    "font-weight:500",
  ]);
  conterDeclaracoes(css, ".analise-corpo", [
    "font-family:var(--fonte-leitura)",
    "font-size:var(--texto-corpo)",
    "line-height:var(--entrelinha-corpo)",
  ]);
  // O minificador agrupa as duas regras de título numa só.
  conterDeclaracoes(css, ".analise-corpo h2,.analise-corpo h3", [
    "font-family:var(--fonte-interface)",
  ]);
  expect(css).toMatch(
    /\.analise-corpo ul>li:before\{[^}]*width:1px;height:1px/,
  );
  expect(css).toMatch(
    /\.analise-corpo a\{[^}]*text-decoration(?:-line)?:underline/,
  );
  conterDeclaracoes(css, ".analise-corpo blockquote", [
    "font-family:var(--fonte-leitura)",
    "font-style:italic",
  ]);
  // A rolagem sai da `<table>` (que mantém a semântica de tabela) e passa para
  // o contêiner, que também recebe o contorno de foco global (ticket 87).
  conterDeclaracoes(css, ".analise-tabela", ["overflow-x:auto"]);
  expect(regraCss(css, ".analise-corpo table")).not.toContain("display:block");
  conterDeclaracoes(css, ".analise-figura figcaption", [
    "font-family:var(--fonte-mono)",
  ]);
  // CTAs seguem cartões de hairline e empilham no celular.
  conterDeclaracoes(css, ".cta-cartao", ["border:1px solid var(--linha)"]);
  expect(css).toMatch(
    /@media \(width<=40rem\)\{[^@]*\.cta-cartao-acoes\{[^}]*flex-direction:column/,
  );
}

function buildarSite(
  analisesBase?: string,
  ofertasJson?: string,
  selecaoJson?: string,
): void {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.ANALISES_BASE;
  delete env.OFERTAS_JSON;
  delete env.SELECAO_JSON;
  if (analisesBase !== undefined) {
    env.ANALISES_BASE = analisesBase;
  }
  if (ofertasJson !== undefined) {
    env.OFERTAS_JSON = ofertasJson;
  }
  if (selecaoJson !== undefined) {
    env.SELECAO_JSON = selecaoJson;
  }
  // O store da content layer é cache de build; limpar garante que os dois
  // builds enxerguem exatamente o diretório apontado por ANALISES_BASE.
  rmSync(join(siteDir, "node_modules", ".astro"), {
    recursive: true,
    force: true,
  });
  const resultado = spawnSync(process.execPath, [binAstro, "build"], {
    cwd: siteDir,
    env,
    encoding: "utf8",
  });
  if (resultado.status !== 0) {
    throw new Error(
      `build falhou (${resultado.status}):\n${resultado.stdout}\n${resultado.stderr}`,
    );
  }
}

/** Aparelhos da base publicada que têm a capacidade curada pedida. */
function aparelhosNaCapacidade(capacidadeBtu: number): AparelhoDaBase[] {
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{ id: string; capacidadesBtu: number[] }>;
  const ids = new Set(
    itens
      .filter((item) => item.capacidadesBtu.includes(capacidadeBtu))
      .map((item) => item.id),
  );
  return aparelhosDaBase().filter((item) => ids.has(item.id));
}

/** A capacidade que a Análise usa no CTA da tabela filtrada. */
function capacidadeDoAparelho(id: string): number | undefined {
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{ id: string; capacidadesBtu: number[] }>;
  return itens.find((item) => item.id === id)?.capacidadesBtu[0];
}

/**
 * Identidade e capacidades publicadas do Aparelho, lidas da base — o índice
 * editorial não pode inventar marca, modelo nem BTU para um Aparelho Ausente.
 */
function dadosDoAparelhoNaBase(
  id: string,
): { marca: string; modelo: string; capacidades: string[] } | undefined {
  const aparelho = aparelhosDaBase().find((item) => item.id === id);
  if (aparelho === undefined) {
    return undefined;
  }
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{ id: string; capacidadesBtu: number[] }>;
  const numero = new Intl.NumberFormat("pt-BR");
  return {
    marca: aparelho.marca,
    modelo: aparelho.modelo,
    capacidades: [
      ...new Set(itens.find((item) => item.id === id)?.capacidadesBtu ?? []),
    ]
      .sort((a, b) => a - b)
      .map((btu) => `${numero.format(btu)} BTU/h`),
  };
}

/** Dados que a lateral da Análise publica, lidos da base (ticket 150). */
function dadosDaLateralNaBase(id: string):
  | {
      marca: string;
      modelo: string;
      capacidade: string;
      classe: string;
      tensao: string;
    }
  | undefined {
  const aparelho = aparelhosDaBase().find((item) => item.id === id);
  if (aparelho === undefined) {
    return undefined;
  }
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{
    id: string;
    capacidadesBtu: number[];
    classes: string[];
    tensoes: number[];
  }>;
  const item = itens.find((candidato) => candidato.id === id);
  const numero = new Intl.NumberFormat("pt-BR");
  const faixa = (valores: readonly number[], sufixo: string): string => {
    const primeiro = valores.at(0);
    const ultimo = valores.at(-1);
    if (primeiro === undefined || ultimo === undefined) {
      return "—";
    }
    const texto =
      primeiro === ultimo
        ? numero.format(primeiro)
        : `${numero.format(primeiro)} – ${numero.format(ultimo)}`;
    return `${texto}${sufixo}`;
  };
  const classes = item?.classes ?? [];
  const primeiraClasse = classes.at(0);
  const ultimaClasse = classes.at(-1);
  return {
    marca: aparelho.marca,
    modelo: aparelho.modelo,
    capacidade: faixa(item?.capacidadesBtu ?? [], " BTU/h"),
    classe:
      primeiraClasse === undefined || ultimaClasse === undefined
        ? "—"
        : primeiraClasse === ultimaClasse
          ? primeiraClasse
          : `${primeiraClasse} – ${ultimaClasse}`,
    tensao: faixa(item?.tensoes ?? [], " V"),
  };
}

/**
 * formato da ficha — lidas do `consulta.json` publicado para o teste não repetir
 * número.
 */
function valoresDoAparelho(
  id: string,
): { idrs: string; classe: string } | undefined {
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{ id: string; idrs: number[]; classes: string[] }>;
  const item = itens.find((candidato) => candidato.id === id);
  if (item === undefined) {
    return undefined;
  }
  return {
    idrs: formatarFaixa(item.idrs),
    classe: formatarClasse(item.classes),
  };
}

/**
 * Os Aparelhos de fixture saem da base publicada, não de ids escritos à mão.
 * São quatro de 12.000 BTU/h com Análise, imagem e Oferta (um com logotipo
 * GREE e os outros sem SVG), mais um de 12.000 sem Oferta, um de 12.000 só com
 * Oferta (sem imagem) e um fora da tabela. A concorrência de 12.000 exercita o
 * teto de quatro cartões por capacidade; os 9.000 dão o segundo painel; os 18.000
 * provam que uma capacidade só com Oferta não vira bloco. Só entra Aparelho cuja
 * lista de Variantes é exatamente a capacidade pedida: um modelo que também
 * declare 9.000 apareceria nos dois painéis.
 */
function capacidadesPorId(): Map<string, number[]> {
  return new Map(
    (
      JSON.parse(
        readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
      ) as Array<{ id: string; capacidadesBtu: number[] }>
    ).map((item) => [item.id, item.capacidadesBtu]),
  );
}

function aparelhoDaFixture(
  capacidadeBtu: number,
  marca: string,
): AparelhoDaBase {
  const capacidades = capacidadesPorId();
  const encontrado = aparelhosNaCapacidade(capacidadeBtu).find(
    (item) =>
      item.marca === marca &&
      capacidades.get(item.id)?.length === 1 &&
      capacidades.get(item.id)?.[0] === capacidadeBtu,
  );
  if (encontrado === undefined) {
    throw new Error(
      `data/build/consulta.json precisa de um Aparelho de ${capacidadeBtu} BTU/h da marca ${marca}.`,
    );
  }
  return encontrado;
}

function aparelhoUnicoNaCapacidade(capacidadeBtu: number): AparelhoDaBase {
  const capacidades = capacidadesPorId();
  const encontrado = aparelhosNaCapacidade(capacidadeBtu).find(
    (item) =>
      capacidades.get(item.id)?.length === 1 &&
      capacidades.get(item.id)?.[0] === capacidadeBtu,
  );
  if (encontrado === undefined) {
    throw new Error(
      `data/build/consulta.json precisa de um Aparelho só de ${capacidadeBtu} BTU/h para a fixture do hero.`,
    );
  }
  return encontrado;
}

const aparelho = aparelhoDaFixture(12000, "SPRINGER MIDEA");
const outroAparelho = aparelhoDaFixture(12000, "CONSUL");
const greeAparelho = aparelhoDaFixture(12000, "GREE");
const aufitAparelho = aparelhoDaFixture(12000, "AUFIT");
const kianAparelho = aparelhoDaFixture(12000, "KIAN");
const lifeAparelho = aparelhoDaFixture(12000, "LIFE");

const idsConhecidos = new Set(
  aparelhosNaCapacidade(12000).map((item) => item.id),
);

/**
 * Um Aparelho de outra capacidade curada (9.000 e 18.000 BTU/h) e sem 12.000,
 * para o build exercitar o segundo painel e a capacidade que só tem Oferta.
 */
function idNaCapacidade(capacidadeBtu: number): string {
  const itens = JSON.parse(
    readFileSync(join(dataBuildDir, "consulta.json"), "utf8"),
  ) as Array<{ id: string; capacidadesBtu: number[] }>;
  const encontrado = itens.find(
    (item) =>
      item.capacidadesBtu.includes(capacidadeBtu) &&
      !item.capacidadesBtu.includes(12000) &&
      !idsConhecidos.has(item.id),
  );
  if (encontrado === undefined) {
    throw new Error(
      `Nenhum Aparelho de ${capacidadeBtu} BTU/h fora de 12.000 na base.`,
    );
  }
  return encontrado.id;
}

function aparelhoPorId(id: string): AparelhoDaBase {
  const encontrado = aparelhosDaBase().find((item) => item.id === id);
  if (encontrado === undefined) {
    throw new Error(`Aparelho ausente de data/build/aparelhos.json: ${id}`);
  }
  return encontrado;
}

const aparelho9000 = aparelhoPorId(idNaCapacidade(9000));
const aparelho18000 = aparelhoPorId(idNaCapacidade(18000));

const imagemPrincipal = "analises/samsung-windfree-ai-pro-12000/abertura.webp";
const imagemSecundaria = "analises/samsung-windfree-ai-pro-12000/windfree.webp";

const valida: AnaliseFixture = {
  aparelhoId: aparelho.id,
  slug: "analise-fixture-decisao",
  titulo: "Vale a pena a análise de fixture?",
  descricao: "Uma leitura editorial do Aparelho de fixture.",
  data: "2026-10-20",
  imagem: imagemPrincipal,
  imagemAlt: "Abertura da análise de fixture",
};
const validaGree: AnaliseFixture = {
  aparelhoId: greeAparelho.id,
  slug: "analise-fixture-gree",
  titulo: "A Gree no teste de fixture",
  descricao: "Uma leitura editorial do Aparelho de 12.000 BTU/h da Gree.",
  data: "2026-10-19",
  imagem: imagemSecundaria,
  imagemAlt: "Abertura da análise da Gree",
  imagemFoco: "30% 40%",
};
const validaAufit: AnaliseFixture = {
  aparelhoId: aufitAparelho.id,
  slug: "analise-fixture-aufit",
  titulo: "A AUFIT no teste de fixture",
  descricao: "Uma leitura editorial do Aparelho de 12.000 BTU/h da AUFIT.",
  data: "2026-10-18",
  imagem: imagemPrincipal,
  imagemAlt: "Abertura da análise da AUFIT",
};
const validaKian: AnaliseFixture = {
  aparelhoId: kianAparelho.id,
  slug: "analise-fixture-kian",
  titulo: "A KIAN no teste de fixture",
  descricao: "Uma leitura editorial do Aparelho de 12.000 BTU/h da KIAN.",
  data: "2026-10-17",
  imagem: imagemSecundaria,
  imagemAlt: "Abertura da análise da KIAN",
};
const semOferta: AnaliseFixture = {
  aparelhoId: outroAparelho.id,
  slug: "analise-fixture-sem-oferta",
  titulo: "Um Aparelho sem Oferta",
  descricao: "Análise de um Aparelho que não tem Oferta cadastrada.",
  data: "2026-10-16",
};
const semImagem: AnaliseFixture = {
  aparelhoId: lifeAparelho.id,
  slug: "analise-fixture-sem-imagem",
  titulo: "Um Aparelho com Oferta e sem imagem",
  descricao: "Análise sem imagem de abertura, que não vira cartão de destaque.",
  data: "2026-10-15",
};
const ausente: AnaliseFixture = {
  aparelhoId: "ap-000000000000",
  slug: "analise-fixture-ausente",
  titulo: "Um modelo fora da tabela atual",
  descricao: "Análise de um Aparelho que não consta na Versão atual.",
  data: "2026-10-14",
  imagem: imagemSecundaria,
  imagemAlt: "Abertura da segunda análise de fixture",
};
const valida9000: AnaliseFixture = {
  aparelhoId: aparelho9000.id,
  slug: "analise-fixture-9000",
  titulo: "O Aparelho de 9.000 BTU/h",
  descricao: "Uma leitura editorial do Aparelho de 9.000 BTU/h.",
  data: "2026-10-13",
  imagem: imagemPrincipal,
  imagemAlt: "Abertura da análise de 9.000 BTU/h",
};

/** As oito Análises da fixture, da mais recente para a mais antiga. */
const analisesFixture: AnaliseFixture[] = [
  valida,
  validaGree,
  validaAufit,
  validaKian,
  semOferta,
  semImagem,
  ausente,
  valida9000,
];

const oferta: Oferta = {
  aparelhoId: aparelho.id,
  loja: "Mercado Livre",
  url: "https://www.mercadolivre.com.br/aparelho-fixture",
};
const ofertaAmazon: Oferta = {
  aparelhoId: aparelho.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture",
};
const ofertaGree: Oferta = {
  aparelhoId: greeAparelho.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture-gree",
};
const ofertaAufit: Oferta = {
  aparelhoId: aufitAparelho.id,
  loja: "Mercado Livre",
  url: "https://www.mercadolivre.com.br/aparelho-fixture-aufit",
};
const ofertaKian: Oferta = {
  aparelhoId: kianAparelho.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture-kian",
};
const ofertaSemImagem: Oferta = {
  aparelhoId: lifeAparelho.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture-sem-imagem",
};
const ofertaOutraCapacidade: Oferta = {
  aparelhoId: aparelho9000.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture-9000",
};
const ofertaSemDestaque: Oferta = {
  aparelhoId: aparelho18000.id,
  loja: "Amazon",
  url: "https://www.amazon.com.br/aparelho-fixture-18000",
};
const ofertasFixture: Oferta[] = [oferta, ofertaAmazon];
const ofertasDoBuild: Oferta[] = [
  ...ofertasFixture,
  ofertaGree,
  ofertaAufit,
  ofertaKian,
  ofertaSemImagem,
  ofertaOutraCapacidade,
  ofertaSemDestaque,
];

const diretoriosTemporarios: string[] = [];

function criarDiretorioTemporario(): string {
  const dir = mkdtempSync(join(siteDir, ".analises-fixture-"));
  diretoriosTemporarios.push(dir);
  return dir;
}

const fixtureBase = criarDiretorioTemporario();

// Sem nenhuma posição selecionada, todas as vitrines usam a regra automática.
// Os builds de fixture precisam apontar para ela porque o insumo publicado cita
// Aparelhos reais que não têm Análise na fixture.
const selecaoVaziaJson = join(fixtureBase, "selecao-vazia.json");
writeFileSync(
  selecaoVaziaJson,
  `${JSON.stringify({ hero: {}, destaques: {}, catalogo: [] }, null, 2)}\n`,
);

afterAll(() => {
  for (const dir of diretoriosTemporarios) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("build com uma Análise de fixture", () => {
  it("publica a seção, o link bidirecional, o CTA de Oferta, o analises.json, o JSON-LD e o estado degradado", () => {
    expect(
      aparelhosDaBase().some((item) => item.id === ausente.aparelhoId),
    ).toBe(false);
    const ofertasJson = join(fixtureBase, "ofertas-fixture.json");
    writeFileSync(ofertasJson, JSON.stringify(ofertasDoBuild, null, 2));
    writeFileSync(
      join(fixtureBase, "valida.mdx"),
      mdx(
        valida,
        [
          'import { Image } from "astro:assets";',
          'import abertura from "../src/assets/analises/samsung-windfree-ai-pro-12000/abertura.webp";',
          'import OfertaMeio from "../src/components/OfertaMeio.astro";',
          "",
          // O MDX recebe só a chamada da Oferta do meio (ticket 151); topo e
          // fim são garantidos pelo template da Análise (ticket 47).
          "Corpo editorial da fixture, com números próprios.",
          "",
          `<OfertaMeio aparelhoId="${valida.aparelhoId}" />`,
          "",
          "## Uma seção",
          "",
          "Texto com [link](/aparelhos/) e mais palavras.",
          "",
          '<section class="analise-tabela" tabindex="0" aria-label="Dados oficiais e fabricante; role horizontalmente para ver todas as colunas">',
          "  <table>",
          "    <caption>Dado, INMETRO e fabricante da fixture</caption>",
          "    <thead>",
          "      <tr>",
          '        <th scope="col">Dado</th>',
          '        <th scope="col">INMETRO</th>',
          '        <th scope="col">Fabricante</th>',
          "      </tr>",
          "    </thead>",
          "    <tbody>",
          "      <tr>",
          '        <th scope="row">Capacidade</th>',
          "        <td>9.000 BTU/h</td>",
          "        <td>9.000 BTU/h</td>",
          "      </tr>",
          "    </tbody>",
          "  </table>",
          "</section>",
          "",
          "### Um detalhe",
          "",
          "- primeiro item",
          "- segundo item",
          "",
          "> Uma citação editorial.",
          "",
          '<figure class="analise-figura">',
          "  <Image",
          "    src={abertura}",
          '    alt="Foto real da abertura"',
          "    widths={[480, 720, 1080]}",
          '    sizes="(min-width: 68rem) 60rem, 100vw"',
          '    loading="eager"',
          '    decoding="async"',
          "  />",
          "  <figcaption>Legenda da figura</figcaption>",
          "</figure>",
        ].join("\n"),
      ),
    );
    // As demais Análises cobrem os estados de exclusão e a segunda capacidade:
    // sem Oferta, sem imagem, fora da tabela, quarto de 12.000 e um de 9.000.
    for (const analise of analisesFixture.filter(
      (candidata) => candidata.slug !== valida.slug,
    )) {
      writeFileSync(
        join(fixtureBase, `${analise.slug}.mdx`),
        mdx(
          analise,
          [
            'import OfertaMeio from "../src/components/OfertaMeio.astro";',
            "",
            `## Uma seção\n\nCorpo editorial da fixture: ${analise.titulo}`,
            "",
            `<OfertaMeio aparelhoId="${analise.aparelhoId}" />`,
          ].join("\n"),
        ),
      );
    }

    buildarSite(fixtureBase, ofertasJson, selecaoVaziaJson);

    const htmlValida = lerHtml("analises", valida.slug);
    conferirShell(htmlValida, {
      ativo: "Análises",
      largura: "shell",
      tipoOg: "article",
      imagemSocial: true,
    });
    conferirTemplateEditorial(htmlValida, {
      url: `https://especialista-do-ar.pages.dev/analises/${valida.slug}/`,
      titulo: valida.titulo,
      aparelhoId: valida.aparelhoId,
    });
    expect(htmlValida).toContain(
      `<h1 class="analise-titulo">${valida.titulo}</h1>`,
    );
    expect(htmlValida).toContain("Corpo editorial da fixture");
    expect(htmlValida).toContain(`datetime="${valida.data}"`);
    expect(htmlValida).toContain(`href="/aparelhos/${aparelho.id}/"`);
    expect(htmlValida).toContain("Ver ficha técnica");

    const jsonLd = jsonLdDaPagina(htmlValida);
    expect(jsonLd["@type"]).toBe("Article");
    expect(jsonLd.headline).toBe(valida.titulo);
    expect(jsonLd.datePublished).toBe(valida.data);
    expect(jsonLd.description).toBe(valida.descricao);
    expect(jsonLd.url).toContain(`/analises/${valida.slug}/`);

    // A imagem real de abertura vira `og:image` em URL absoluta (ticket 86) e o
    // arquivo otimizado existe mesmo no build — nada de imagem fictícia.
    const imagemOg = htmlValida.match(
      /<meta property="og:image" content="([^"]*)">/,
    )?.[1];
    expect(imagemOg).toBeDefined();
    expect(
      existsSync(
        join(distDir, new URL(imagemOg as string).pathname.replace(/^\//, "")),
      ),
    ).toBe(true);
    expect(htmlValida).toContain(
      '<meta property="og:image:type" content="image/webp">',
    );
    expect(htmlValida).toContain(
      `<meta property="og:image:alt" content="${valida.imagemAlt}">`,
    );

    // Banner de transparência no topo, antes do corpo do artigo, com o texto
    // exato aprovado (ticket 47).
    const textoValida = textoDaPagina(htmlValida);
    expect(textoValida).toContain("Aviso de transparência");
    expect(textoValida).toContain(
      "Este artigo contém links de afiliados. Podemos receber uma comissão pelas compras realizadas através desses links, sem custo adicional para você.",
    );
    expect(htmlValida.indexOf("Aviso de transparência")).toBeLessThan(
      htmlValida.indexOf("analise-corpo"),
    );

    // Com Oferta: três cartões de Oferta (topo, meio e fim) e dois cartões
    // genéricos (Assistente e "Continue a pesquisa").
    expect(htmlValida.match(/<section class="cta-cartao/g) ?? []).toHaveLength(
      2,
    );
    const cartoesOferta = [
      ...htmlValida.matchAll(
        /<section class="oferta-analise"[\s\S]*?<\/section>/g,
      ),
    ].map((achado) => achado[0]);
    expect(cartoesOferta).toHaveLength(3);
    expect(htmlValida).toContain("Ver oferta");
    expect(htmlValida).toContain("Calcular os BTUs do meu ambiente");
    expect(htmlValida).toContain(
      "Responda em três etapas e veja a capacidade ideal, com a conta aberta.",
    );
    expect(htmlValida).not.toContain("cinco perguntas");
    expect(htmlValida).toContain('href="/assistente/"');
    expect(htmlValida).not.toContain("Onde comprar");
    // Frases por posição: topo e meio convidam a ver onde encontrar; o fim
    // lembra da tensão e da instalação (ticket 151).
    for (const indice of [0, 1]) {
      expect(cartoesOferta[indice]).toContain(FRASE_OFERTA_TOPO);
      expect(cartoesOferta[indice]).not.toContain(FRASE_OFERTA_FIM);
    }
    expect(cartoesOferta[2]).toContain(FRASE_OFERTA_FIM);
    expect(cartoesOferta[2]).not.toContain(FRASE_OFERTA_TOPO);

    const posicoesDosCartoes: number[] = [];
    let cursor = 0;
    for (const cartao of cartoesOferta) {
      const posicao = htmlValida.indexOf(cartao, cursor);
      expect(posicao).toBeGreaterThan(-1);
      posicoesDosCartoes.push(posicao);
      cursor = posicao + cartao.length;
    }
    // Ordem do template (ticket 83) com a Oferta do meio dentro do corpo:
    // topo, corpo com a Oferta do meio, Assistente, dados oficiais, Oferta do
    // fim e a ação final de pesquisa.
    const posicaoCorpo = htmlValida.indexOf('<div class="analise-corpo">');
    const posicaoAssistente = htmlValida.indexOf(
      "Calcular os BTUs do meu ambiente",
    );
    const posicaoDados = htmlValida.indexOf("Dados oficiais do INMETRO");
    const posicaoContinue = htmlValida.indexOf("Continue a pesquisa");
    for (const posicao of [
      posicaoCorpo,
      posicaoAssistente,
      posicaoDados,
      posicaoContinue,
    ]) {
      expect(posicao).toBeGreaterThan(-1);
    }
    const posicaoCartaoTopo = posicoesDosCartoes[0] ?? -1;
    const posicaoCartaoMeio = posicoesDosCartoes[1] ?? -1;
    const posicaoCartaoFim = posicoesDosCartoes[2] ?? -1;
    expect(posicaoCartaoTopo).toBeLessThan(posicaoCorpo);
    expect(posicaoCartaoMeio).toBeGreaterThan(posicaoCorpo);
    expect(posicaoCartaoMeio).toBeLessThan(posicaoAssistente);
    expect(posicaoAssistente).toBeLessThan(posicaoDados);
    expect(posicaoDados).toBeLessThan(posicaoCartaoFim);
    expect(posicaoCartaoFim).toBeLessThan(posicaoContinue);

    for (const ofertaPublicada of ofertasFixture) {
      expect(htmlValida).toContain(`href="${ofertaPublicada.url}"`);
    }
    expect(htmlValida).toContain('rel="sponsored nofollow noopener"');
    expect(htmlValida).toContain('target="_blank"');
    // As ações do cartão são o botão do sistema (ticket 69): o pill azul
    // antigo (`.cta-acao`) não existe mais no HTML.
    expect(htmlValida).not.toContain('class="cta-acao"');
    expect(htmlValida).toContain('class="botao botao-secundario"');
    // Os CTAs genéricos não ganham marca; a Oferta da Análise mostra a marca
    // em texto, ao lado do modelo em mono (ticket 151).
    const ctasGenericosValida = [
      ...htmlValida.matchAll(
        /<section class="cta-cartao">[\s\S]*?<\/section>/g,
      ),
    ].map((achado) => achado[0]);
    expect(ctasGenericosValida).toHaveLength(2);
    const ctaAssistenteValida = ctasGenericosValida.find((cta) =>
      cta.includes("Calcular os BTUs do meu ambiente"),
    );
    expect(ctaAssistenteValida).not.toContain("marca-logo");
    const ctaContinueValida = ctasGenericosValida.find((cta) =>
      cta.includes("Continue a pesquisa"),
    );
    expect(ctaContinueValida).not.toContain("marca-logo");

    const rotuloDoCartao = `aria-label="Oferta — ${aparelho.marca} ${aparelho.modelo}"`;
    for (const cartao of cartoesOferta) {
      expect(cartao).toContain(rotuloDoCartao);
      expect(cartao).toContain(`>${aparelho.modelo}`);
      expect(cartao).toContain(
        `<span class="oferta-analise-marca">${aparelho.marca}</span>`,
      );
      expect(cartao).not.toContain("marca-logo");
      const acoes = [
        ...cartao.matchAll(/<div class="oferta-analise-acao">[\s\S]*?<\/div>/g),
      ].map((achado) => achado[0]);
      // Cada Oferta do Aparelho continua aparecendo, na ordem do arquivo, com
      // seu selo e seu botão como links próprios para a mesma URL.
      expect(acoes).toHaveLength(ofertasFixture.length);
      for (const [indice, ofertaPublicada] of ofertasFixture.entries()) {
        const acao = acoes[indice] ?? "";
        expect(acao).toContain(
          `class="loja-marca loja-marca--${ofertaPublicada.loja === "Mercado Livre" ? "mercado-livre" : "amazon"}"`,
        );
        expect(acao).toContain(
          `aria-label="${nomeAcessivelDoBadgeDaLoja(ofertaPublicada.loja)}"`,
        );
        expect(acao).toContain(
          `aria-label="Ver oferta — ${ofertaPublicada.loja} — ${MARCADOR_OFERTA}"`,
        );
        expect(acao).toContain(
          `<span class="oferta-cta-loja-impressao" data-loja="${ofertaPublicada.loja}" aria-hidden="true"></span>`,
        );
        expect(acao.match(/<a /g) ?? []).toHaveLength(2);
        const hrefs = [...acao.matchAll(/href="([^"]+)"/g)].map(
          (achado) => achado[1],
        );
        expect(hrefs).toEqual([ofertaPublicada.url, ofertaPublicada.url]);
        expect(
          acao.match(/rel="sponsored nofollow noopener"/g) ?? [],
        ).toHaveLength(2);
        expect(acao.match(/target="_blank"/g) ?? []).toHaveLength(2);
        expect(acao.match(/data-astro-prefetch="false"/g) ?? []).toHaveLength(
          2,
        );
        expect(acao).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a\b/);
        // O selo tem o desenho oficial e o `title` de afiliado; o botão traz o
        // rótulo canônico e a seta do sistema.
        expect(acao).toContain('class="loja-logo"');
        expect(acao).toContain(`alt="${ofertaPublicada.loja}"`);
        expect(acao).toContain('title="link de afiliado"');
        expect(acao).toContain("Ver oferta");
        expect(acao).not.toContain(">link de afiliado<");
      }
    }
    // A Análise de uma Marca com SVG (GREE) também mostra a marca em texto no
    // cartão de Oferta, sem logo de marca dentro do cartão comercial.
    const htmlGreeAnalise = lerHtml("analises", validaGree.slug);
    const cartoesOfertaGree = [
      ...htmlGreeAnalise.matchAll(
        /<section class="oferta-analise"[\s\S]*?<\/section>/g,
      ),
    ].map((achado) => achado[0]);
    expect(cartoesOfertaGree).toHaveLength(3);
    for (const cartao of cartoesOfertaGree) {
      expect(cartao).toContain(
        `<span class="oferta-analise-marca">${greeAparelho.marca}</span>`,
      );
      expect(cartao).toContain(greeAparelho.modelo);
      expect(cartao).not.toContain("marca-logo");
    }
    expect(htmlGreeAnalise.match(/rel="sponsored/g) ?? []).toHaveLength(6);

    // O CTA de Oferta leva ao link afiliado com o logotipo da loja e o nome
    // acessível completo; o aviso visível saiu do cartão (ticket 108) e ficou
    // no `title` do logo. As duas lojas usam o SVG oficial em cartão de marca.
    expect(htmlValida).toContain("link de afiliado");
    // Nenhum nome de loja aparece como texto visível: só no nome acessível,
    // no `data-loja` da impressão e no `alt` do logo.
    expect(htmlValida).not.toContain(">Mercado Livre<");
    expect(htmlValida).not.toContain(">Amazon<");
    // Três cartões × duas Ofertas × dois links (selo e botão) = doze links.
    expect(htmlValida.match(/rel="sponsored/g) ?? []).toHaveLength(12);
    // O CSS publicado do cartão da Análise na variante 2 (ticket 151):
    // mineral, modelo em mono 600 com marca em interface, barra em giz e o
    // botão primário com foco visível e empilhamento abaixo de 420 px.
    const cssValida = cssDaPagina(htmlValida);
    conterDeclaracoes(cssValida, ".oferta-analise", [
      "background:var(--mineral)",
      "border:1px solid var(--linha)",
      "border-radius:var(--raio-lg)",
    ]);
    conterDeclaracoes(cssValida, ".oferta-analise .oferta-analise-modelo", [
      "font-family:var(--fonte-mono)",
      "font-weight:600",
    ]);
    conterDeclaracoes(cssValida, ".oferta-analise .oferta-analise-marca", [
      "font-family:var(--fonte-interface)",
      "color:var(--tinta)",
    ]);
    conterDeclaracoes(cssValida, ".oferta-analise .oferta-analise-acao", [
      "display:flex",
      "background:var(--giz)",
      "border-radius:var(--raio-md)",
    ]);
    conterDeclaracoes(cssValida, ".oferta-analise .oferta-analise-loja", [
      "border-right:1px solid var(--linha)",
    ]);
    conterDeclaracoes(cssValida, ".oferta-analise .oferta-analise-botao", [
      "flex:1",
      "border-radius:0",
      "background:var(--azul-frio)",
    ]);
    expect(cssValida).toContain(
      ".oferta-analise .oferta-analise-loja:focus-visible,.oferta-analise .oferta-analise-botao:focus-visible{outline:2px solid var(--foco);outline-offset:-2px}",
    );
    expect(cssValida).toContain(
      ".oferta-analise .oferta-analise-botao:hover,.oferta-analise .oferta-analise-botao:focus-visible{",
    );
    expect(cssValida).toContain(
      ".oferta-analise .oferta-analise-botao:active{background:var(--selecao-ativa)",
    );
    expect(cssValida).toContain("@media (width<=420px)");
    // Na impressão o selo colorido some e o nome da loja aparece em texto.
    expect(cssValida).toContain(".loja-marca{display:none!important}");
    expect(cssValida).toContain(
      '.oferta-cta-loja-impressao:before{content:"· " attr(data-loja)}',
    );
    expect(htmlValida).not.toContain("Oferta no meio do texto");
    // A tabela filtrada pela capacidade do Aparelho.
    const capacidade = capacidadeDoAparelho(aparelho.id);
    expect(capacidade).toBeDefined();
    expect(htmlValida).toContain(
      `Ver outros de ${new Intl.NumberFormat("pt-BR").format(capacidade as number)} BTU/h`,
    );
    expect(htmlValida).toContain(`href="/aparelhos/?btu=${capacidade}"`);

    const htmlFicha = lerHtml("aparelhos", aparelho.id);
    expect(htmlFicha).toContain("Leia a análise");
    expect(htmlFicha).toContain(`href="/analises/${valida.slug}/"`);
    for (const ofertaPublicada of ofertasFixture) {
      expect(htmlFicha).toContain(`href="${ofertaPublicada.url}"`);
    }
    expect(htmlFicha).toContain('rel="sponsored nofollow noopener"');
    // A seção id="ofertas" deixou de ser a faixa "Ofertas" e passou a ser a
    // vitrine "Aparelhos em destaque" (ticket 154): a mesma seleção, ordem e
    // cartões da home para a capacidade exata do Aparelho. No ticket 155 ela
    // fica fora das abas, abaixo dos painéis.
    expect(htmlFicha).toContain(
      '<section id="ofertas" class="ficha-destaques" tabindex="-1" aria-labelledby="ficha-destaques-titulo">',
    );
    expect(htmlFicha).toContain(
      '<h2 id="ficha-destaques-titulo">Aparelhos em destaque</h2>',
    );
    expect(htmlFicha).not.toContain('<section class="ofertas"');
    expect(htmlFicha).not.toContain('<nav class="ficha-indice"');

    // Abas da ficha (ticket 155): a lista nasce oculta para o HTML sem
    // JavaScript mostrar todos os painéis; o script a revela e esconde os
    // inativos. Cada aba aponta para o painel, e o painel para a aba.
    expect(htmlFicha).toContain('class="ficha-abas" data-ficha-abas');
    expect(htmlFicha).toContain(
      '<div class="ficha-aba-lista" role="tablist" aria-label="Seções da ficha" data-ficha-aba-lista hidden>',
    );
    for (const [chave, rotulo] of [
      ["resumo", "Resumo"],
      ["consumo", "Consumo e custo"],
      ["condicoes", "Condições e registros"],
      ["analise", "Leia a análise"],
    ] as const) {
      expect(htmlFicha).toContain(
        `id="ficha-aba-${chave}" aria-selected="${chave === "resumo" ? "true" : "false"}" aria-controls="ficha-painel-${chave}" tabindex="${chave === "resumo" ? "0" : "-1"}"`,
      );
      expect(htmlFicha).toContain(`data-ficha-painel="${chave}"`);
      expect(htmlFicha).toContain(`>${rotulo}</button>`);
    }
    expect(
      htmlFicha.match(/<div class="ficha-painel"[^>]*role="tabpanel"/g) ?? [],
    ).toHaveLength(4);
    expect(htmlFicha).toContain('id="ficha-painel-resumo"');
    expect(htmlFicha).toContain(
      'role="tabpanel" id="ficha-painel-resumo" aria-labelledby="ficha-aba-resumo"',
    );
    expect(htmlFicha).not.toContain('aria-current="location"');
    // No HTML os painéis não têm `hidden`: sem JavaScript tudo aparece.
    expect(htmlFicha).not.toMatch(/<div class="ficha-painel"[^>]*\bhidden\b/);
    for (const ancora of [
      "#resumo",
      "#especificacoes",
      "#entenda-os-numeros",
      "#consumo-e-custo",
      "#condicoes-de-ensaio",
      "#registros",
      "#proveniencia",
      "#analise",
    ]) {
      expect(htmlFicha).toContain(`id="${ancora.slice(1)}"`);
    }
    expect(htmlFicha).toContain(
      '<a class="leitura-link" href="#consumo-e-custo">',
    );
    const inicioDestaquesFicha = htmlFicha.indexOf('<section id="ofertas"');
    const destaquesFicha = htmlFicha.slice(
      inicioDestaquesFicha,
      htmlFicha.indexOf("</section>", inicioDestaquesFicha),
    );
    expect(destaquesFicha).toContain(
      '<p class="home-destaques-rotulo">12.000 BTU/h</p>',
    );
    expect(
      destaquesFicha.match(/class="home-destaque-cartao"/g) ?? [],
    ).toHaveLength(4);
    expect(
      destaquesFicha.match(/cartao-aparelho cartao-aparelho--compacto/g) ?? [],
    ).toHaveLength(4);
    expect(destaquesFicha).toContain("Ver todos de 12.000 BTU/h");
    expect(destaquesFicha).toContain('href="/aparelhos/?btu=12000"');
    expect(destaquesFicha).not.toContain("aria-current");
    const modelosDaFicha = [
      ...destaquesFicha.matchAll(
        /<p class="cartao-aparelho-modelo">([\s\S]*?)<\/p>/g,
      ),
    ].map((achado) => achado[1]);
    expect(modelosDaFicha).toEqual([
      aparelho.modelo,
      greeAparelho.modelo,
      aufitAparelho.modelo,
      kianAparelho.modelo,
    ]);
    // A Análise é editorial e vem depois da Proveniência, separada do dado
    // oficial por hairline; a vitrine de destaques fecha a leitura depois dela.
    expect(htmlFicha).toContain(
      '<section id="analise" tabindex="-1" class="analise-destaque">',
    );
    expect(htmlFicha).toContain('class="ficha-analise-link"');
    const posicaoProveniencia = htmlFicha.indexOf('<section id="proveniencia"');
    const posicaoAnalise = htmlFicha.indexOf('<section id="analise"');
    const posicaoOfertasFicha = htmlFicha.indexOf('<section id="ofertas"');
    expect(posicaoAnalise).toBeGreaterThan(posicaoProveniencia);
    expect(posicaoOfertasFicha).toBeGreaterThan(posicaoAnalise);
    const cssDaFicha = cssDaPagina(htmlFicha);
    expect(cssDaFicha).toMatch(
      /\.aparelho>section,\.ficha-painel>section\{[^}]*border-top:1px solid var\(--linha\)/,
    );
    // O override de 46 px vive só no escopo da ficha: a regra primitiva segue
    // 40 px, a Comparação mantém o override dela e o Assistente fica em 40 px.
    expect(cssDaFicha).toContain(
      ".aparelho .campo-entrada:has(+.campo-sufixo),.aparelho .campo-select{padding-inline-end:46px}",
    );
    expect(cssDaFicha).toContain(
      ".campo-entrada:has(+.campo-sufixo),.campo-select{padding-inline-end:40px}",
    );
    expect(cssDaFicha).toContain(
      ".comparar-painel-custo .campo-entrada:has(+.campo-sufixo){padding-inline-end:46px}",
    );
    // A vitrine de destaques não é impressa: o papel fica só com o datasheet.
    expect(cssDaFicha).toMatch(
      /\.skip-link,\.site-header,\.site-footer,[^{]*\.ficha-destaques[^{]*\{display:none!important\}/,
    );
    // A faixa não tem mais parágrafo de apresentação: título e lista de Ofertas.
    // O aviso de afiliado não está no texto visível (ticket 108); ele fica no
    // `title` do logo, no nome acessível e no rodapé.
    expect(textoDaPagina(htmlFicha)).not.toContain("Links comerciais");
    expect(textoDaPagina(htmlFicha)).not.toContain(
      "a compra acontece na loja e a comissão, se houver, não custa nada a você",
    );
    expect(htmlFicha).not.toContain('class="oferta-marcador"');
    expect(htmlFicha).not.toContain(">link de afiliado</span>");
    expect(htmlFicha).toContain('title="link de afiliado"');
    expect(htmlFicha).not.toContain(
      "Não fazem parte dos dados técnicos do INMETRO",
    );

    conferirIndiceEditorial(lerHtml("analises"), analisesFixture);

    // A home tem uma única vitrine de produto (ticket 114): **Aparelhos em
    // destaque**, com os modelos que têm Análise publicada com imagem **e** ao
    // menos uma Oferta. "Análises em destaque" saiu da home e do repositório.
    const htmlHome = lerHtml("");
    conferirCabecalho(htmlHome, {
      icones: 4,
      marcaAoTopo: true,
    });
    // A home virou um hub (ticket 46): os blocos são gerados no build.
    conferirHomeHub(htmlHome);
    expect(htmlHome).toContain(">Aparelhos</span></a>");
    expect(htmlHome).toContain(">Análises</span></a>");
    expect(htmlHome).not.toContain("Buscar no site");
    expect(htmlHome).not.toContain('href="/busca/"');
    expect(htmlHome).not.toContain('class="tabela-aparelhos"');
    expect(htmlHome).toContain(
      "<title>Ar-condicionado e BTUs: compare aparelhos com dados do INMETRO — Especialista do Ar</title>",
    );
    expect(htmlHome).toContain(
      '<meta name="description" content="Ar-condicionado e BTUs com os dados oficiais do INMETRO',
    );
    expect(htmlHome).toContain(
      'rel="canonical" href="https://especialista-do-ar.pages.dev/"',
    );
    const jsonLdHome = jsonLdDaPagina(htmlHome);
    expect(jsonLdHome["@type"]).toBe("WebSite");
    expect(jsonLdHome.name).toBe("Especialista do Ar");
    expect(htmlHome).not.toContain("Análises em destaque");
    expect(htmlHome).not.toContain("analises-destaque");
    expect(htmlHome).toContain('href="/analises/"');

    // Quatro Análises de 12.000 têm imagem e Oferta e preenchem a linha
    // completa (ticket 129). A de 9.000 abre o segundo painel.
    conferirAparelhosEmDestaque(htmlHome, {
      capacidades: [9000, 12000],
      capacidadesAusentes: [18000],
      cartoes: [
        {
          aparelhoId: aparelho9000.id,
          slug: valida9000.slug,
          titulo: valida9000.titulo,
          descricao: valida9000.descricao,
          marca: aparelho9000.marca,
          capacidadeBtu: 9000,
          ofertas: [ofertaOutraCapacidade.url],
          imagemAlt: valida9000.imagemAlt,
        },
        {
          aparelhoId: aparelho.id,
          slug: valida.slug,
          titulo: valida.titulo,
          descricao: valida.descricao,
          marca: aparelho.marca,
          capacidadeBtu: 12000,
          ofertas: [oferta.url, ofertaAmazon.url],
          imagemAlt: valida.imagemAlt,
        },
        {
          aparelhoId: greeAparelho.id,
          slug: validaGree.slug,
          titulo: validaGree.titulo,
          descricao: validaGree.descricao,
          marca: greeAparelho.marca,
          logotipo: "Gree",
          capacidadeBtu: 12000,
          ofertas: [ofertaGree.url],
          imagemAlt: validaGree.imagemAlt,
        },
        {
          aparelhoId: aufitAparelho.id,
          slug: validaAufit.slug,
          titulo: validaAufit.titulo,
          descricao: validaAufit.descricao,
          marca: aufitAparelho.marca,
          capacidadeBtu: 12000,
          ofertas: [ofertaAufit.url],
          imagemAlt: validaAufit.imagemAlt,
        },
        {
          aparelhoId: kianAparelho.id,
          slug: validaKian.slug,
          titulo: validaKian.titulo,
          descricao: validaKian.descricao,
          marca: kianAparelho.marca,
          capacidadeBtu: 12000,
          ofertas: [ofertaKian.url],
          imagemAlt: validaKian.imagemAlt,
        },
      ],
    });
    // Quem está sem imagem, sem Oferta ou fora da tabela continua no índice de
    // Análises, mas não vira cartão nem publica a Oferta na home.
    for (const analise of [semImagem, semOferta, ausente]) {
      expect(htmlHome).not.toContain(`href="/analises/${analise.slug}/"`);
    }
    expect(htmlHome).not.toContain(ofertaSemImagem.url);
    // Nenhuma foto de abertura das Análises aparece nos cartões da home.
    expect(htmlHome).not.toMatch(/\/_astro\/abertura\./);
    expect(htmlHome).not.toContain("object-position");
    // Capacidade só com Oferta não vira bloco nem publica o link comercial.
    expect(htmlHome).not.toContain(ofertaSemDestaque.url);

    // Duas capacidades com cartões (9.000 e 12.000): o seletor nasce em chips,
    // na ordem da seleção, com o primeiro painel ativo, e o HTML traz os dois
    // painéis sem `hidden` — o script inline só esconde o inativo depois de
    // inicializar, então sem JavaScript a lista aparece inteira.
    expect(htmlHome).toContain('class="home-destaques-seletor-rotulo"');
    expect(htmlHome).not.toContain('class="home-destaques-rotulo"');
    expect(htmlHome).toContain(
      'data-painel="capacidade-9000" aria-pressed="true"',
    );
    expect(htmlHome).toContain(
      'data-painel="capacidade-12000" aria-pressed="false"',
    );
    expect(htmlHome).not.toMatch(/class="home-destaques-painel"[^>]*hidden/);
    const inicio9000 = htmlHome.indexOf('id="capacidade-9000"');
    const painel9000 = htmlHome.slice(
      inicio9000,
      htmlHome.indexOf('id="capacidade-12000"', inicio9000),
    );
    expect(
      painel9000.match(/class="home-destaque-cartao"/g) ?? [],
    ).toHaveLength(1);
    expect(painel9000).toContain(`href="/analises/${valida9000.slug}/"`);
    const inicio12000 = htmlHome.indexOf('id="capacidade-12000"');
    const painel12000 = htmlHome.slice(
      inicio12000,
      htmlHome.indexOf("</section>", inicio12000),
    );
    expect(
      painel12000.match(/class="home-destaque-cartao"/g) ?? [],
    ).toHaveLength(4);

    // Os cartões do Assistente (ticket 122) são montados no build a partir da
    // mesma lista de Aparelhos em destaque por capacidade da home: o mapa
    // capacidade → cartões viaja nas props da ilha com Análise, Oferta e a foto
    // já otimizada, então o cliente não baixa analises.json nem ofertas.json.
    const htmlAssistente = lerHtml("assistente");
    for (const analise of [
      valida9000,
      valida,
      validaGree,
      validaAufit,
      validaKian,
    ]) {
      expect(htmlAssistente).toContain(`/analises/${analise.slug}/`);
      if (analise.imagemAlt !== undefined) {
        expect(htmlAssistente).not.toContain(analise.imagemAlt);
      }
    }
    for (const ofertaDoCartao of [
      ofertaOutraCapacidade,
      oferta,
      ofertaAmazon,
      ofertaGree,
      ofertaAufit,
      ofertaKian,
    ]) {
      expect(htmlAssistente).toContain(ofertaDoCartao.url);
    }
    // Capacidade só com Oferta não vira cartão; o Aparelho fora da tabela também
    // não aparece.
    expect(htmlAssistente).not.toContain(ofertaSemDestaque.url);
    expect(htmlAssistente).not.toContain(`/analises/${ausente.slug}/`);
    // Quatro cartões de 12.000 e um de 9.000, todos no formato `compacto` e
    // com a imagem padrão decorativa resolvida no build — a mesma em todos,
    // sem a foto de abertura nem os campos da Análise.
    expect(
      htmlAssistente.match(/&quot;formato&quot;:\[0,&quot;compacto&quot;\]/g) ??
        [],
    ).toHaveLength(5);
    expect(htmlAssistente.match(/&quot;imagem&quot;:\[/g) ?? []).toHaveLength(
      5,
    );
    const imagensDosCartoes = [
      ...htmlAssistente.matchAll(
        /&quot;imagem&quot;:\[0,\{&quot;src&quot;:\[0,&quot;([^&]+)&quot;\]/g,
      ),
    ].map((achado) => achado[1] ?? "");
    expect(imagensDosCartoes).toHaveLength(5);
    for (const src of imagensDosCartoes) {
      expect(src).toContain("/_astro/ar-condicionado-padrao.");
    }
    expect(new Set(imagensDosCartoes).size).toBe(1);
    expect(htmlAssistente).toContain("&quot;sizes&quot;:[0,&quot;84px&quot;]");
    expect(htmlAssistente).toContain(
      "&quot;srcSet&quot;:[0,&quot;/_astro/ar-condicionado-padrao.",
    );
    expect(htmlAssistente).not.toContain("&quot;imagemAlt&quot;");
    expect(htmlAssistente).not.toContain("&quot;imagemFoco&quot;");
    expect(htmlAssistente).not.toContain("object-position");
    expect(htmlAssistente).not.toMatch(/\/_astro\/abertura\./);
    expect(htmlAssistente).not.toContain("analises.json");
    expect(htmlAssistente).not.toContain("ofertas.json");

    // A página Aparelhos (ticket 27) mantém o menu e ganha o JSON-LD próprio.
    const htmlTabela = lerHtml("aparelhos");
    conferirCabecalho(htmlTabela, { icones: 4 });
    expect(htmlTabela).toContain(">Aparelhos</span></a>");
    expect(htmlTabela).toContain(">Análises</span></a>");
    expect(htmlTabela).not.toContain("Buscar no site");
    const jsonLdTabela = jsonLdDaPagina(htmlTabela);
    expect(jsonLdTabela["@type"]).toBe("CollectionPage");
    expect(jsonLdTabela.name).toBe("Aparelhos de ar-condicionado");
    expect(jsonLdTabela.url).toBe(
      "https://especialista-do-ar.pages.dev/aparelhos/",
    );

    // Na home, só o Aparelho com Análise e Oferta ganha link comercial — o
    // Ausente, o sem Oferta e o sem imagem não geram CTA.
    for (const ofertaPublicada of ofertasFixture) {
      expect(htmlHome).toContain(`href="${ofertaPublicada.url}"`);
    }
    expect(htmlHome).toContain('rel="sponsored nofollow noopener"');
    expect(htmlHome).toContain('target="_blank"');
    // O cartão de destaque não abre uma seção “Onde comprar”: a Oferta é uma
    // linha de loja no rodapé do cartão (ticket 114).
    expect(htmlHome).not.toContain("Onde comprar");
    // Duas Ofertas no cartão de 12.000 mais recente (o principal carrega todas
    // as Ofertas do Aparelho, ticket 106), uma no da GREE, uma no da AUFIT, uma
    // no da KIAN e uma no de 9.000: seis Ofertas, cada uma com badge e botão
    // (ticket 128), dão doze links comerciais, sem os cartões cortados.
    expect(htmlHome.match(/rel="sponsored/g) ?? []).toHaveLength(12);

    // O bloco é gerado no build: o cliente não baixa `ofertas.json` nem
    // `analises.json` para renderizá-lo.
    const scripts = readdirSync(join(distDir, "_astro"))
      .filter((nome) => nome.endsWith(".js"))
      .map((nome) => readFileSync(join(distDir, "_astro", nome), "utf8"));
    expect(htmlHome).not.toContain("analises.json");
    expect(htmlHome).not.toContain("ofertas.json");
    for (const nome of ["analises.json", "ofertas.json"]) {
      expect(scripts.some((texto) => texto.includes(nome))).toBe(false);
    }

    const sitemap = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");
    expect(sitemap).toContain(`/analises/${valida.slug}/`);
    expect(sitemap).toContain(`/analises/${ausente.slug}/`);

    const inventario = JSON.parse(
      readFileSync(join(distDir, "analises.json"), "utf8"),
    ) as Array<Record<string, string>>;
    // O `analises.json` publica as oito Análises na ordem do carregador
    // (data decrescente), sem o campo da imagem, que é site-only.
    expect(inventario).toEqual(
      analisesFixture.map((analise) => ({
        slug: analise.slug,
        url: `/analises/${analise.slug}/`,
        aparelhoId: analise.aparelhoId,
        titulo: analise.titulo,
        descricao: analise.descricao,
        data: analise.data,
      })),
    );

    const htmlAusente = lerHtml("analises", ausente.slug);
    expect(htmlAusente).toContain("não consta na Versão atual");
    for (const trecho of [
      "descartadas ao montar a tabela",
      "está ausente",
      "não o removem da tabela",
    ]) {
      expect(textoDaPagina(htmlAusente)).toContain(trecho);
    }
    expect(htmlAusente).not.toContain("Dados declarados por Variante");
    expect(htmlAusente).not.toContain("Ver ficha técnica");
    expect(htmlAusente).not.toContain("Onde comprar");
    expect(htmlAusente).not.toContain('rel="sponsored');
    expect(htmlAusente).not.toContain('class="oferta-analise"');
    expect(htmlAusente).not.toContain(FRASE_OFERTA_TOPO);
    // Sem Aparelho na base, a lateral mostra só "Neste artigo": os links
    // vêm dos H2 reais do corpo e "Dados do aparelho" some (ticket 150).
    const lateralAusente =
      /<aside class="analise-lateral"[\s\S]*?<\/aside>/.exec(
        htmlAusente,
      )?.[0] ?? "";
    expect(lateralAusente).toContain("Neste artigo");
    expect(lateralAusente).toMatch(/href="#uma-seção"/);
    expect(lateralAusente).not.toContain("Dados do aparelho");
    expect(lateralAusente).not.toContain("analise-lateral-fatos");
    // O banner de transparência aparece em toda Análise e o Aparelho Ausente
    // não tem ficha: os CTAs levam à tabela e ao Assistente.
    expect(textoDaPagina(htmlAusente)).toContain("Aviso de transparência");
    expect(htmlAusente.match(/<section class="cta-cartao/g) ?? []).toHaveLength(
      3,
    );
    expect(htmlAusente).toContain("Calcular os BTUs do meu ambiente");
    expect(htmlAusente).toContain('href="/aparelhos/"');

    // Sem Oferta para o Aparelho, não há link comercial — mas continuam os
    // três CTAs em cartão (ficha, Assistente e ficha + tabela).
    const htmlSemOferta = lerHtml("analises", semOferta.slug);
    expect(htmlSemOferta).toContain(
      `href="/aparelhos/${semOferta.aparelhoId}/"`,
    );
    expect(
      htmlSemOferta.match(/<section class="cta-cartao/g) ?? [],
    ).toHaveLength(3);
    expect(htmlSemOferta).toContain("Ver ficha técnica");
    expect(htmlSemOferta).toContain("Calcular os BTUs do meu ambiente");
    const capacidadeSemOferta = capacidadeDoAparelho(semOferta.aparelhoId);
    expect(capacidadeSemOferta).toBeDefined();
    expect(htmlSemOferta).toContain(
      `Ver outros de ${new Intl.NumberFormat("pt-BR").format(capacidadeSemOferta as number)} BTU/h`,
    );
    expect(htmlSemOferta).toContain(
      `href="/aparelhos/?btu=${capacidadeSemOferta}"`,
    );
    expect(htmlSemOferta).not.toContain("Onde comprar");
    expect(htmlSemOferta).not.toContain('rel="sponsored');
    // Sem Oferta, o topo cai no cartão de ficha técnica com a marca em texto
    // (CONSUL não tem SVG), o componente do meio não renderiza nada e os
    // cartões genéricos continuam iguais.
    expect(htmlSemOferta).not.toContain('class="oferta-analise"');
    expect(htmlSemOferta).not.toContain(FRASE_OFERTA_TOPO);
    const ctaTopoSemOferta = [
      ...htmlSemOferta.matchAll(
        /<section class="cta-cartao">[\s\S]*?<\/section>/g,
      ),
    ]
      .map((achado) => achado[0])
      .find((cta) => cta.includes("Ver ficha técnica"));
    expect(ctaTopoSemOferta).toContain('class="marca-logo-fallback">CONSUL<');
    expect(htmlSemOferta).not.toContain("marca-logo-imagem");
    // Sem imagem de abertura, a Análise continua `article` e não anuncia
    // `og:image`: nenhuma imagem fictícia entra no lugar (ticket 86).
    expect(htmlSemOferta).toContain(
      '<meta property="og:type" content="article">',
    );
    expect(htmlSemOferta).not.toContain('property="og:image"');
    expect(htmlSemOferta).toContain(
      '<meta name="twitter:card" content="summary">',
    );

    // O rodapé ganha a linha de afiliado depois do bloco de informações da
    // base — e ela aparece mesmo sem Oferta na página (ticket 58).
    const textoSemOferta = textoDaPagina(htmlSemOferta);
    expect(textoSemOferta).toContain("receber comissão em caso de compra");
    expect(textoSemOferta).toContain("sem custo adicional ao visitante");
    expect(textoSemOferta).toContain(
      "Esses links não representam recomendação",
    );
    expect(htmlSemOferta).toContain('href="/termos-de-uso/"');
    const posicaoVersao = textoSemOferta.indexOf("Versão:");
    const posicaoAfiliado = textoSemOferta.indexOf(
      "receber comissão em caso de compra",
    );
    expect(posicaoVersao).toBeGreaterThanOrEqual(0);
    expect(posicaoAfiliado).toBeGreaterThan(posicaoVersao);

    // Ofertas são site-only: não viram arquivo servido. A Comparação (ticket
    // 59) recebe as Ofertas já resolvidas no build, nas props da ilha: o
    // cliente não baixa `ofertas.json` (e os bundles em `_astro` não carregam
    // a URL comercial).
    expect(existsSync(join(distDir, "ofertas.json"))).toBe(false);
    for (const ofertaPublicada of ofertasFixture) {
      expect(scripts.some((texto) => texto.includes(ofertaPublicada.url))).toBe(
        false,
      );
    }
    const htmlComparar = lerHtml("comparar");
    conferirCabecalho(htmlComparar, { icones: 4 });
    // A ilha não renderiza cartões no SSR: as Ofertas viajam nas props,
    // resolvidas no build, e o cliente não baixa `ofertas.json`.
    for (const ofertaPublicada of ofertasFixture) {
      expect(htmlComparar).toContain(ofertaPublicada.loja);
      expect(htmlComparar).toContain(ofertaPublicada.url);
    }
    expect(htmlComparar).not.toContain("ofertas.json");

    // Os três slots de instrumento (ticket 79) já saem do SSR como uma lista
    // rotulada; as sugestões ficam no fluxo, sem cobrir o campo seguinte.
    const cssComparar = cssDaPagina(htmlComparar);
    expect(htmlComparar).toContain('aria-label="Modelos em comparação"');
    expect(cssComparar).toMatch(
      /\.comparar-slots\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/,
    );
    expect(cssComparar).toMatch(
      /\.comparar-slot\{[^}]*border:1px solid var\(--linha\)/,
    );
    expect(cssComparar).toMatch(/\.comparar-sugestoes\{[^}]*position:static/);
    expect(cssComparar).toMatch(/\.comparar-cartao-custo\{[^}]*display:grid/);
    expect(cssComparar).toMatch(/\.comparar-acao\{[^}]*min-height:44px/);
    expect(cssComparar).toMatch(
      /@media \(width<56\.25rem\)\{[^@]*\.comparar-slots\{grid-template-columns:minmax\(0,1fr\)\}/,
    );
    expect(cssComparar).not.toMatch(/\.comparar-aviso\{[^}]*#fffbeb/);

    // A matriz saiu (revisão de 2026-12-16): o painel de custo continua no
    // sistema de instrumento e os três dados fora da placa vivem no bloco
    // `.comparar-cartao-dados`, entre a placa e as ações do cartão.
    expect(cssComparar).not.toContain(".comparar-matriz");
    expect(cssComparar).not.toContain(".comparar-dica");
    conterDeclaracoes(cssComparar, ".comparar-painel-custo", [
      "border:1px solid var(--linha)",
      "border-radius:var(--raio-sm)",
      "background:var(--giz)",
    ]);
    conterDeclaracoes(cssComparar, ".comparar-painel-metodo", [
      "font-family:var(--fonte-mono)",
    ]);
    conterDeclaracoes(cssComparar, ".comparar-cartao-dados", ["display:grid"]);
    conterDeclaracoes(cssComparar, ".comparar-cartao-dados dd", [
      "font-variant-numeric:tabular-nums",
    ]);
    for (const seletor of [
      "comparar-cartao-dados",
      "comparar-painel-custo",
      "comparar-painel-intro",
      "comparar-painel-metodo",
      "comparar-nota",
    ]) {
      expect(cssComparar).not.toMatch(
        new RegExp(
          `\\.[^{}]*${seletor}\\{[^}]*(#fffbeb|#e0f2fe|\\.5rem|\\.75rem|\\.8rem|\\.85rem|\\.9rem)`,
        ),
      );
    }

    // O Pagefind saiu (ticket 30): nem o índice nem a página /busca/ são gerados,
    // e os links antigos são redirecionados para a tabela de Aparelhos.
    esperarSemBuscaAntiga();
    conferirPagina404();
    // As páginas base mais as 8 Análises da fixture e o índice `/analises/`.
    expect(contarHtml(distDir)).toBe(PAGINAS_BASE + 8 + 1);
  }, 600_000);

  it("pré-carrega só a navegação deliberada, nunca a tabela nem a Oferta (ticket 90)", () => {
    const home = lerHtml();

    // Header e rodapé: todo link de navegação carrega o atributo.
    const inicioMenu = home.indexOf('<nav class="site-nav"');
    const menu = home.slice(inicioMenu, home.indexOf("</nav>", inicioMenu));
    const linksDoMenu = [...menu.matchAll(/<a\b[^>]*>/g)];
    expect(linksDoMenu.length).toBeGreaterThan(0);
    for (const [link] of linksDoMenu) {
      expect(link).toContain("data-astro-prefetch");
    }
    const inicioRodape = home.indexOf('<footer class="site-footer"');
    const rodape = home.slice(
      inicioRodape,
      home.indexOf("</footer>", inicioRodape),
    );
    for (const pagina of Object.values(PAGINAS_INSTITUCIONAIS)) {
      expect(rodape).toContain(`href="${pagina.href}" data-astro-prefetch`);
    }

    // CTAs do hero (ilha React) e os três destinos do cartão de Aparelho em
    // destaque: a Análise, o "Ver todos" da capacidade e a ficha técnica.
    expect(home).toMatch(
      /class="botao botao-primario" href="\/assistente\/\?[^"]*" data-astro-prefetch=""/,
    );
    expect(home).toMatch(
      /class="botao botao-secundario" href="\/aparelhos\/\?btu=\d+" data-astro-prefetch=""/,
    );
    expect(home).toMatch(
      /<a class="home-destaques-ver-todos" href="\/aparelhos\/\?btu=\d+" data-astro-prefetch/,
    );
    expect(home).toMatch(
      /<a class="cartao-aparelho-acao" href="\/analises\/[^"]+"[^>]*data-astro-prefetch/,
    );
    expect(home).toMatch(
      /<a class="cartao-aparelho-acao" href="\/aparelhos\/ap-[^"]+"[^>]*data-astro-prefetch/,
    );
    // A Oferta é link comercial: prefetch desligado explicitamente nos dois
    // links da faixa (badge da loja e botão "Ver oferta").
    expect(home).toMatch(
      /<a class="cartao-aparelho-oferta-loja" href="https:\/\/[^"]+"[^>]*data-astro-prefetch="false"/,
    );
    expect(home).toMatch(
      /<a class="cartao-aparelho-oferta-cta" href="https:\/\/[^"]+"[^>]*data-astro-prefetch="false"/,
    );

    // Cartões do índice: título, "Ler análise" e "Ficha técnica" pré-carregam;
    // a imagem padrão é decorativa e não é link.
    const indice = lerHtml("analises");
    expect(indice).toMatch(
      /<h2 class="indice-cartao-titulo"><a href="\/analises\/[^"]+" data-astro-prefetch>/,
    );
    expect(indice).toMatch(
      /<a class="botao botao-primario indice-cartao-acao" href="\/analises\/[^"]+" data-astro-prefetch(?:="")?>/,
    );
    expect(indice).toMatch(
      /<a class="botao botao-secundario indice-cartao-acao" href="\/aparelhos\/[^"]+" data-astro-prefetch(?:="")?>/,
    );
    expect(indice).not.toMatch(
      /<a\b[^>]*>\s*<span class="indice-cartao-midia"/,
    );

    // Ficha: trilha, “Comparar este modelo”, “Leia a análise” e a marca.
    const ficha = lerHtml("aparelhos", aparelho.id);
    expect(ficha).toContain(
      '<a href="/aparelhos/" data-astro-prefetch>Aparelhos</a>',
    );
    expect(ficha).toContain(
      `href="/comparar/?ids=${aparelho.id}" data-astro-prefetch`,
    );
    expect(ficha).toMatch(
      /class="ficha-analise-link" href="[^"]+" data-astro-prefetch>/,
    );
    expect(ficha).toMatch(
      /<a href="\/aparelhos\/\?marca=[^"]+" data-astro-prefetch>/,
    );
    // A Oferta (ticket 154) vive no cartão do próprio Aparelho: são links
    // externos/comerciais, com prefetch desligado explicitamente.
    expect(ficha).toMatch(
      /<a class="cartao-aparelho-oferta-loja"[^>]*data-astro-prefetch="false"/,
    );
    expect(ficha).toMatch(
      /<a class="cartao-aparelho-oferta-cta"[^>]*data-astro-prefetch="false"/,
    );

    // Análise: “Ver ficha técnica” é navegação; a Oferta continua de fora.
    const analise = lerHtml("analises", valida.slug);
    expect(analise).toContain(
      `<a href="/aparelhos/${aparelho.id}/" data-astro-prefetch>`,
    );
    expect(analise).toMatch(
      /<a class="oferta-analise-loja" href="https:\/\/[^"]+"[^>]*data-astro-prefetch="false"/,
    );
    expect(analise).toMatch(
      /<a class="botao botao-primario oferta-analise-botao" href="https:\/\/[^"]+"[^>]*data-astro-prefetch="false"/,
    );
  }, 600_000);
});

describe("build com o cartão do hero (ticket 120)", () => {
  it("publica um cartão por capacidade monitorada, com 12.000 visível, troca e esmaecido", () => {
    const base = criarDiretorioTemporario();
    const capacidades = [9000, 12000, 18000, 24000, 30000, 36000];
    const aparelhos = capacidades.map((capacidadeBtu) =>
      capacidadeBtu === 12000
        ? aparelho
        : aparelhoUnicoNaCapacidade(capacidadeBtu),
    );
    const analises = aparelhos.map((item, indice) => ({
      aparelhoId: item.id,
      slug: `hero-fixture-${capacidades[indice]}`,
      titulo: `Cartão do hero em ${capacidades[indice]}`,
      descricao: `Leitura editorial do cartão de ${capacidades[indice]} BTU/h.`,
      data: `2026-11-${String(20 - indice).padStart(2, "0")}`,
      imagem: imagemPrincipal,
      imagemAlt: `Abertura do cartão de ${capacidades[indice]} BTU/h`,
    })) satisfies AnaliseFixture[];
    for (const analise of analises) {
      writeFileSync(
        join(base, `${analise.slug}.mdx`),
        mdx(analise, `Corpo editorial: ${analise.titulo}`),
      );
    }
    const ofertas = aparelhos.map((item) => ({
      aparelhoId: item.id,
      loja: "Amazon",
      url: `https://www.amazon.com.br/hero-fixture-${item.id}`,
    }));
    const ofertasJson = join(base, "ofertas-hero.json");
    writeFileSync(ofertasJson, JSON.stringify(ofertas, null, 2));
    const hero: Record<string, string | null> = {};
    capacidades.forEach((capacidadeBtu, indice) => {
      hero[String(capacidadeBtu)] = aparelhos[indice]!.id;
    });
    // Uma sétima chave monitorada, sem card: prova que `null` continua em
    // `data-capacidades`, mas não monta artigo.
    hero["60000"] = null;
    // A mesma seleção alimenta o catálogo: os três primeiros Aparelhos viram
    // cartões fixos no formato retangular compacto, sem foto (ticket 130).
    const catalogo = aparelhos.slice(0, 3).map((item) => item.id);
    const selecaoJson = join(base, "selecao-hero.json");
    writeFileSync(
      selecaoJson,
      `${JSON.stringify({ hero, destaques: {}, catalogo }, null, 2)}\n`,
    );

    buildarSite(base, ofertasJson, selecaoJson);

    const html = lerHtml("");
    const inicio = html.indexOf("data-hero-cartao");
    expect(inicio).toBeGreaterThan(-1);
    const cartaoHero = html.slice(inicio, html.indexOf("</section>", inicio));
    expect(cartaoHero).toContain(
      'data-capacidades="9000,12000,18000,24000,30000,36000,60000"',
    );
    const itens = [...cartaoHero.matchAll(/data-capacidade="(\d+)"/g)].map(
      (achado) => achado[1],
    );
    expect(itens).toEqual(capacidades.map(String));
    expect(itens).not.toContain("60000");
    expect(
      cartaoHero.match(
        /<article class="cartao-aparelho cartao-aparelho--compacto">/g,
      ) ?? [],
    ).toHaveLength(6);

    const tagDoItem = (capacidadeBtu: number): string => {
      const posicao = cartaoHero.indexOf(`data-capacidade="${capacidadeBtu}"`);
      expect(posicao).toBeGreaterThan(-1);
      const inicioTag = cartaoHero.lastIndexOf("<div", posicao);
      return cartaoHero.slice(inicioTag, cartaoHero.indexOf(">", posicao) + 1);
    };
    const trechoDoItem = (capacidadeBtu: number): string => {
      const posicao = cartaoHero.indexOf(`data-capacidade="${capacidadeBtu}"`);
      const proximo = cartaoHero.indexOf('data-capacidade="', posicao + 1);
      return cartaoHero.slice(
        posicao,
        proximo === -1 ? cartaoHero.length : proximo,
      );
    };

    for (const capacidadeBtu of capacidades) {
      const tag = tagDoItem(capacidadeBtu);
      // Sem JavaScript, só o cartão inicial aparece: os outros nascem `hidden`.
      if (capacidadeBtu === 12000) {
        expect(tag).not.toMatch(/\shidden(?:\s|>)/);
      } else {
        expect(tag).toMatch(/\shidden(?:\s|>)/);
      }
      const trecho = trechoDoItem(capacidadeBtu);
      expect(trecho).toContain(
        '<article class="cartao-aparelho cartao-aparelho--compacto">',
      );
      expect(trecho).toContain("Ver análise");
      expect(trecho).toContain("Ver ficha técnica");
      expect(trecho).toContain("Ver oferta");
      expect(trecho).toContain(
        `href="/analises/hero-fixture-${capacidadeBtu}/"`,
      );
      expect(trecho).toContain('rel="sponsored nofollow noopener"');
      expect(trecho).toContain('target="_blank"');
      expect(trecho).toContain("link de afiliado");
      // A foto do hero é desktop-only e usa a imagem padrão decorativa:
      // abaixo de 64 rem o `<img>` é o GIF transparente e a imagem real só
      // existe no `<source>`.
      expect(trecho).toContain('src="data:image/gif;base64,');
      expect(trecho).toContain('media="(min-width: 64rem)"');
      expect(trecho).toContain('type="image/webp"');
      expect(trecho).toContain('sizes="(min-width: 64rem) 20rem, 0px"');
      expect(trecho).toMatch(
        /srcset="[^"]*\/ar-condicionado-padrao\.[^"]*\.webp[^"]*"/,
      );
      expect(trecho).toMatch(
        /<img src="data:image\/gif;base64,[^"]*" alt="" aria-hidden="true"/,
      );
      expect(trecho).not.toContain("object-position");
      expect(trecho).not.toContain(
        `Abertura do cartão de ${capacidadeBtu} BTU/h`,
      );
    }

    const inicial = trechoDoItem(12000);
    expect(inicial).toContain('loading="eager"');
    expect(inicial).toContain('fetchpriority="low"');
    expect(inicial).toContain('decoding="async"');
    for (const capacidadeBtu of capacidades.filter((btu) => btu !== 12000)) {
      const trecho = trechoDoItem(capacidadeBtu);
      expect(trecho).toContain('loading="lazy"');
      expect(trecho).not.toContain("fetchpriority=");
    }

    // Cada foto do hero é desktop-only: abaixo de 64 rem o `<img>` é o GIF
    // transparente e a imagem real só existe no `<source>`.
    expect(
      cartaoHero.match(/src="data:image\/gif;base64,/g) ?? [],
    ).toHaveLength(6);

    // O script é o contrato do comportamento: reage só às chaves monitoradas e
    // esmaece fora delas e nas chaves sem card. O comportamento em si é
    // exercitado em `hero-cartao.test.ts`, executando este script no jsdom.
    expect(html).toContain('window.addEventListener("capacidade-hero"');
    expect(html).toContain("monitoradas.has(String(capacidadeBtu))");
    expect(html).toContain("home-hero-cartao--esmaecido");
    expect(html).toContain("home-hero-cartao-item--ativo");

    // Catálogo (tickets 121 e 130): a seleção curada entrega os três cartões
    // fixos no HTML do build, antes do `consulta.json` carregar, no formato
    // retangular compacto sem foto. A legenda está presente para o slot
    // reservado.
    const catalogoHtml = lerHtml("aparelhos");
    const inicioCatalogo = catalogoHtml.indexOf('class="catalogo-destaques"');
    expect(inicioCatalogo).toBeGreaterThan(-1);
    const secaoCatalogo = catalogoHtml.slice(
      inicioCatalogo,
      catalogoHtml.indexOf("</section>", inicioCatalogo),
    );
    expect(secaoCatalogo).toContain("Aparelhos em destaque");
    expect(
      secaoCatalogo.match(
        /<article class="cartao-aparelho cartao-aparelho--retangular">/g,
      ) ?? [],
    ).toHaveLength(3);
    expect(secaoCatalogo).not.toContain("cartao-aparelho-foto");
    expect(
      secaoCatalogo.match(/class="cartao-aparelho-placa"/g) ?? [],
    ).toHaveLength(3);
    expect(
      secaoCatalogo.match(/class="cartao-aparelho-cabeca"/g) ?? [],
    ).toHaveLength(3);
    expect(secaoCatalogo).not.toContain("cartao-aparelho-faixa");
    expect(secaoCatalogo).not.toContain("cartao-aparelho-tipo");
    for (const etiqueta of secaoCatalogo.matchAll(
      /<span class="etiqueta-classe" data-classe="([A-F])"/g,
    )) {
      expect(etiqueta[1]).toMatch(/^[A-F]$/);
    }
    expect(secaoCatalogo).toContain('class="etiqueta-classe"');
    for (const [tag = ""] of secaoCatalogo.matchAll(/<img[^>]*>/g)) {
      expect(tag).toMatch(/class="(?:marca-logo-imagem|loja-logo)"/);
    }
    expect(secaoCatalogo).toContain('class="catalogo-destaques-legenda"');
    expect(secaoCatalogo).toContain("Seleção editorial");
    expect(secaoCatalogo).toContain("Ver análise");
    expect(secaoCatalogo).toContain("Ver ficha técnica");
    expect(secaoCatalogo).toContain("Ver oferta");
    expect(secaoCatalogo).toContain('rel="sponsored nofollow noopener"');
  }, 600_000);
});

describe("build com Análise inválida", () => {
  it("falha o build com a mensagem do contrato", () => {
    const invalidoBase = criarDiretorioTemporario();
    writeFileSync(
      join(invalidoBase, "a.mdx"),
      mdx({ ...valida, slug: "slug-repetido" }, "Primeira."),
    );
    writeFileSync(
      join(invalidoBase, "b.mdx"),
      mdx(
        {
          ...valida,
          aparelhoId: "ap-bbbbbbbbbbbb",
          slug: "slug-repetido",
        },
        "Segunda.",
      ),
    );

    expect(() =>
      buildarSite(invalidoBase, undefined, selecaoVaziaJson),
    ).toThrow(/slug repetido/);
  }, 600_000);
});

describe("build com seleção inválida", () => {
  it("falha nomeando a posição, a capacidade e o Aparelho, sem publicar", () => {
    const base = criarDiretorioTemporario();
    writeFileSync(
      join(base, "selecao-fixture.mdx"),
      mdx({ ...valida, slug: "selecao-fixture" }, "Corpo."),
    );
    const ofertasJson = join(base, "ofertas-fixture.json");
    writeFileSync(ofertasJson, JSON.stringify([oferta], null, 2));
    const selecaoInvalida = join(base, "selecao-invalida.json");
    writeFileSync(
      selecaoInvalida,
      `${JSON.stringify(
        {
          hero: {},
          destaques: {},
          catalogo: [outroAparelho.id],
        },
        null,
        2,
      )}\n`,
    );

    expect(() => buildarSite(base, ofertasJson, selecaoInvalida)).toThrow(
      /catálogo, item 1[\s\S]*não tem Análise publicada com imagem/,
    );
  }, 600_000);
});

describe("build sem nenhuma Análise (estado zero)", () => {
  it("mantém as páginas base e omite seção, menu e analises.json", () => {
    // Diretório vazio explícito: o conteúdo publicado já pode ter Análises.
    buildarSite(criarDiretorioTemporario(), undefined, selecaoVaziaJson);

    conferirPaginasInstitucionais();
    conferirPagina404();
    expect(contarHtml(distDir)).toBe(PAGINAS_BASE);
    expect(existsSync(join(distDir, "analises"))).toBe(false);
    expect(existsSync(join(distDir, "analises.json"))).toBe(false);

    const htmlHome = lerHtml("");
    conferirCabecalho(htmlHome, {
      icones: 3,
      marcaAoTopo: true,
    });
    expect(htmlHome).not.toContain('href="/analises/"');
    expect(htmlHome).not.toContain("Análises em destaque");
    // Sem Análise, a vitrine inteira não renderiza: nem seção, nem painel, nem
    // cartão, nem link comercial. "Análises em destaque" também não volta.
    expect(htmlHome).not.toContain('class="home-destaques"');
    expect(htmlHome).not.toContain("Aparelhos em destaque");
    expect(htmlHome).not.toContain("home-destaques-painel");
    expect(htmlHome).not.toContain('class="home-destaque-cartao"');
    expect(htmlHome).not.toContain("analises-destaque");
    expect(htmlHome).not.toContain('rel="sponsored');

    // A home (ticket 46) continua o hub; a vitrine de Aparelhos em destaque é
    // a única seção que depende de Análise publicada.
    conferirHomeHub(htmlHome);
    expect(htmlHome).toContain(">Aparelhos</span></a>");
    expect(htmlHome).not.toContain(">Análises</span></a>");
    expect(htmlHome).not.toContain("Buscar no site");
    expect(htmlHome).not.toContain('class="tabela-aparelhos"');
    // A home usa a largura de capa (ticket 113): o campo do hero atravessa a
    // viewport e o conteúdo interno volta à shell.
    expect(htmlHome).toContain('<body data-largura="capa">');
    conferirShell(htmlHome, { ativo: null, largura: "capa" });
    const jsonLdHome = jsonLdDaPagina(htmlHome);
    expect(jsonLdHome["@type"]).toBe("WebSite");

    const sitemap = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");
    expect(sitemap).not.toContain("/analises/");
    expect(sitemap).toContain("/assistente/");
    expect(sitemap).toContain("/comparar/");

    // A Comparação (ticket 49) tem página própria e entra no menu entre
    // Aparelhos e Assistente. O canonical não leva `ids`: a seleção é estado de
    // interface, não uma página a indexar.
    const htmlComparar = lerHtml("comparar");
    conferirCabecalho(htmlComparar, { icones: 3 });
    expect(htmlComparar).toContain("<h1>Comparar aparelhos</h1>");
    const inicioMenu = htmlComparar.indexOf('<nav class="site-nav"');
    const menu = htmlComparar.slice(
      inicioMenu,
      htmlComparar.indexOf("</nav>", inicioMenu),
    );
    conferirShell(htmlComparar, { ativo: "Comparar", largura: "shell" });
    expect(menu.indexOf(">Aparelhos</span></a>")).toBeLessThan(
      menu.indexOf(">Comparar</span></a>"),
    );
    expect(menu.indexOf(">Comparar</span></a>")).toBeLessThan(
      menu.indexOf(">Assistente</span></a>"),
    );
    expect(
      htmlComparar.match(/<link rel="canonical" href="([^"]*)"/)?.[1],
    ).toBe("https://especialista-do-ar.pages.dev/comparar/");

    // O Assistente (ticket 41) tem página própria, entra no menu e publica o
    // JSON-LD de aplicação. A ilha renderiza no servidor antes de hidratar: os
    // três grupos numerados e o estado de espera já vêm no HTML, sem JS.
    const htmlAssistente = lerHtml("assistente");
    conferirShell(htmlAssistente, { ativo: "Assistente", largura: "shell" });
    expect(htmlAssistente).toContain(
      "<title>Calculadora de BTUs: quantos BTUs preciso? — Especialista do Ar</title>",
    );
    expect(htmlAssistente).toContain(
      "<h1>Descubra a capacidade ideal para o seu ambiente</h1>",
    );
    expect(htmlAssistente).toContain("Onde você vai usar o ar-condicionado?");
    expect(htmlAssistente).toContain("Qual é a incidência de sol?");
    // Ticket 140: a copy da página e do metadata continua falando em três etapas.
    expect(htmlAssistente).toContain("Responda em três etapas");
    expect(htmlAssistente).not.toContain("cinco perguntas");
    expect(htmlAssistente).toMatch(
      /<meta name="description" content="[^"]*três etapas/,
    );
    // O protótipo da Fase 15 fica fora do build.
    expect(existsSync(join(distDir, "prototipo-fase15"))).toBe(false);
    expect(existsSync(join(distDir, "prototipo-fase15.html"))).toBe(false);

    // Ticket 140: página única com três grupos numerados, resultado ao vivo no
    // painel lateral e estado de espera no HTML — sem progresso nem botões de
    // etapa.
    for (const [indice, nome, estado] of [
      ["01", "Ambiente e sol", "falta"],
      ["02", "Tamanho e pessoas", "falta"],
      ["03", "Equipamentos", "opcional"],
    ] as const) {
      expect(htmlAssistente).toContain(nome);
      expect(htmlAssistente).toMatch(
        new RegExp(
          `<p class="assistente-grupo-numero" data-grupo-estado="${estado}"><span class="assistente-grupo-indice" aria-hidden="true">${indice}</span>${nome}</p>`,
        ),
      );
    }
    // Ticket 146: o status de preenchimento aparece no HTML inicial, sem
    // depender de interação, e o 03 é opcional.
    expect(htmlAssistente).toContain("assistente-grupo-status");
    expect(htmlAssistente).toContain("Faltam");
    expect(htmlAssistente).toContain('data-estado="opcional">Opcional');
    for (const titulo of [
      "Onde este aparelho vai ficar e como bate o sol?",
      "Qual é o tamanho e quantas pessoas usam?",
      "O que mais gera calor no ambiente?",
      "Sua capacidade recomendada",
    ]) {
      expect(htmlAssistente).toContain(titulo);
    }
    expect(htmlAssistente).not.toContain('role="progressbar"');
    expect(htmlAssistente).not.toContain("assistente-progresso");
    expect(htmlAssistente).not.toContain("assistente-trilho");
    expect(htmlAssistente).not.toContain("Etapa 1 de 3");
    for (const botao of ["Continuar", "Ver resultado", "Voltar"]) {
      expect(htmlAssistente).not.toContain(`>${botao}`);
    }
    expect(htmlAssistente).toContain("assistente-resultado-lateral");
    expect(htmlAssistente).toContain("assistente-resultado-quadro");
    expect(htmlAssistente).toContain('role="status"');
    expect(htmlAssistente).toContain(
      "Complete as respostas para ver a recomendação.",
    );

    const cssAssistente = cssDaPagina(htmlAssistente);
    // Página única: duas colunas iguais com painel sticky a partir de 72 rem.
    conterDeclaracoes(cssAssistente, ".assistente-layout", [
      "grid-template-columns:minmax(0,1fr)",
      "align-items:start",
    ]);
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-layout\{gap:var\(--esp-7\);grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-resultado-lateral\{top:calc\(var\(--altura-cabecalho-total\) \+ var\(--esp-4\)\);position:sticky\}/,
    );
    conterDeclaracoes(cssAssistente, ".assistente-secao", [
      "padding-block:var(--esp-7)",
      "gap:var(--esp-5)",
      "border-top:1px solid var(--linha)",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-secao-cabecalho", [
      "display:flex",
      "justify-content:space-between",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-grupo-numero", [
      "font-family:var(--fonte-mono)",
      "text-transform:uppercase",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-grupo-indice", [
      "width:32px",
      "height:32px",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-grupo-status", [
      "font-family:var(--fonte-mono)",
      "text-transform:uppercase",
    ]);
    // Ticket 147: selecionado usa a família azul-gelo (fundo, borda de 2 px,
    // texto escuro), como os chips de filtro e de sol.
    conterDeclaracoes(cssAssistente, ".assistente-cartao[aria-pressed=true]", [
      "border:2px solid var(--selecao-borda)",
      "background:var(--selecao-fundo)",
      "color:var(--brisa-tinta)",
    ]);
    conterDeclaracoes(
      cssAssistente,
      ".assistente-segmento[aria-pressed=true]",
      [
        "border:2px solid var(--selecao-borda)",
        "background:var(--selecao-fundo)",
        "color:var(--brisa-tinta)",
      ],
    );
    conterDeclaracoes(cssAssistente, ".assistente-forma[aria-pressed=true]", [
      "border:2px solid var(--selecao-borda)",
      "background:var(--selecao-fundo)",
      "color:var(--brisa-tinta)",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-resultado-quadro", [
      "padding:var(--esp-5)",
      "border:1px solid var(--linha)",
      "background:var(--giz)",
    ]);
    // Detalhe do fator em 12 px e coluna do rótulo em 10 rem no painel lateral.
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-fatores li\{grid-template-columns:minmax\(8rem,10rem\) minmax\(0,1fr\) auto\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-fator-detalhe\{font-size:var\(--texto-rotulo\);line-height:var\(--entrelinha-rotulo\)\}/,
    );
    conterDeclaracoes(cssAssistente, ".assistente-extra-duas", [
      "display:grid",
      "gap:var(--esp-5)",
      "min-width:0",
    ]);
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-extra-duas\{gap:var\(--esp-7\);grid-template-columns:repeat\(2,minmax\(0,1fr\)\);align-items:start\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=72rem\)\{[^@]*\.assistente-aviso \.aviso-texto\{max-width:none\}/,
    );
    // Ticket 135: cartões compactos (ambiente 92 px, sol 84 px, ícone 28 px),
    // grade 3/2/1 de ambiente, 5/2 de sol e pessoas em controle segmentado.
    conterDeclaracoes(cssAssistente, ".assistente-cartao", [
      "min-height:92px",
      "border-radius:var(--raio-md)",
    ]);
    conterDeclaracoes(
      cssAssistente,
      ".assistente-cartoes-sol .assistente-cartao",
      ["min-height:84px"],
    );
    conterDeclaracoes(cssAssistente, ".assistente-cartao-icone", [
      "width:28px",
      "height:28px",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-cartoes", [
      "grid-template-columns:minmax(0,1fr)",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-cartoes-sol", [
      "grid-template-columns:repeat(2,minmax(0,1fr))",
    ]);
    expect(cssAssistente).toMatch(
      /@media \(width>=40rem\)\{[^@]*\.assistente-cartoes\{gap:var\(--esp-2\);grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=60rem\)\{[^@]*\.assistente-cartoes\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=60rem\)\{[^@]*\.assistente-cartoes-sol\{grid-template-columns:repeat\(5,minmax\(0,1fr\)\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width>=80rem\)\{[^@]*\.assistente-cartoes\{grid-template-columns:repeat\(6,minmax\(0,1fr\)\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(width<=40rem\)\{[^@]*\.assistente-cartao\{[^@]*flex-direction:row/,
    );
    conterDeclaracoes(cssAssistente, ".assistente-segmento", [
      "min-height:44px",
      "min-width:56px",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-contador-botao", [
      "width:44px",
      "height:44px",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-forma", ["min-height:44px"]);
    conterDeclaracoes(cssAssistente, ".assistente .campo-entrada", [
      "min-height:48px",
    ]);
    // A vitrine de Aparelhos fica fora do painel de resultado e mantém a grade
    // 1/2/4 com os mesmos cartões.
    conterDeclaracoes(cssAssistente, ".assistente-resultado-vitrine", [
      "display:grid",
      "gap:var(--esp-6)",
      "margin-top:var(--esp-8)",
    ]);
    conterDeclaracoes(cssAssistente, ".assistente-analisados-lista", [
      "grid-template-columns:minmax(0,1fr)",
    ]);
    expect(cssAssistente).toMatch(
      /@media \(width>=64rem\)\{[^@]*\.assistente-analisados-lista\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)\}/,
    );
    for (const icone of [
      "quarto",
      "sala",
      "escritorio",
      "cozinha",
      "comercio",
      "integrado",
      "sem-sol",
      "manha",
      "tarde",
      "sol",
      "ajuda",
    ] as const) {
      expect(htmlAssistente, icone).toContain(`d="${ICONES[icone][0]}"`);
    }
    // A página única renderiza os seis ambientes e as cinco opções de sol no SSR.
    expect(htmlAssistente.match(/assistente-cartao-icone/g) ?? []).toHaveLength(
      11,
    );
    expect(htmlAssistente).not.toContain("Onde você dorme");
    for (const seletor of [
      ".assistente-resultado-quadro",
      ".assistente-cartao",
      ".assistente-segmento",
      ".assistente-contador-botao",
    ]) {
      expect(regraCss(cssAssistente, seletor).join(";")).not.toMatch(
        /999px|box-shadow|#[0-9a-f]{3,8}/i,
      );
    }

    // Pós-revisão: a confiança é hairline; o hover e o press só com ponteiro
    // fino, e os passos de 1 px ficam sob prefers-reduced-motion: no-preference.
    conterDeclaracoes(cssAssistente, ".assistente-confianca", [
      "border-inline-start:1px solid var(--cor-confianca)",
    ]);
    for (const [confianca, token] of [
      ["alta", "--classe-a-forte"],
      ["media", "--classe-c-forte"],
      ["baixa", "--classe-f-forte"],
    ]) {
      expect(cssAssistente).toContain(
        `.assistente-confianca[data-confianca=${confianca}]{--cor-confianca:var(${token})`,
      );
    }
    expect(cssAssistente).toMatch(
      /@media \(hover:hover\) and \(pointer:fine\)\{[^@]*\.assistente-cartao:hover/,
    );
    expect(cssAssistente).toMatch(
      /@media \(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)\{[^@]*\.assistente-cartao:hover\{transform:translateY\(-1px\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)\{[^@]*\.assistente-contador-botao:hover\{transform:translateY\(-1px\)\}/,
    );
    expect(cssAssistente).toMatch(
      /@media \(prefers-reduced-motion:reduce\)\{[^@]*\.assistente-cartao,.assistente-contador-botao,.assistente-segmento\{transition-property:background-color,border-color\}/,
    );
    const jsonLdAssistente = jsonLdDaPagina(htmlAssistente);
    expect(jsonLdAssistente["@type"]).toBe("WebApplication");
    expect(jsonLdAssistente.name).toBe("Calculadora de BTUs");
    expect(htmlHome).toContain(">Assistente</span></a>");
    // Sem nenhuma Análise publicada, o Assistente não tem cards: o resultado
    // continua oferecendo só o caminho para a tabela.
    expect(htmlAssistente).not.toContain("/analises/");

    expect(
      existsSync(join(distDir, "aparelhos", aparelho.id, "index.html")),
    ).toBe(true);

    // O Pagefind e a página /busca/ saíram (ticket 30); o redirecionamento
    // publicado leva os links antigos para a tabela.
    esperarSemBuscaAntiga();

    // Ficha com Marca de catálogo (ADR-0016): o `<h1>`, o título e a URL seguem
    // com a Marca oficial; só a lista de resultados e o link de volta usam a
    // Marca de catálogo. Este é o build real do site — o mesmo seam das Análises.
    const springer = aparelhosDaBase().find(
      (item) => item.marca === "SPRINGER MIDEA",
    );
    expect(springer).toBeDefined();
    const htmlSpringer = lerHtml("aparelhos", springer?.id as string);
    expect(htmlSpringer).toContain("<h1>SPRINGER MIDEA — ");
    expect(htmlSpringer).toContain(
      `rel="canonical" href="https://especialista-do-ar.pages.dev/aparelhos/${springer?.id}/"`,
    );
    expect(htmlSpringer).toContain('href="/aparelhos/?marca=MIDEA"');
    expect(htmlSpringer).toContain("Ver outros aparelhos da marca MIDEA");
    expect(htmlSpringer).not.toContain(
      "Ver outros aparelhos da marca SPRINGER MIDEA",
    );

    // O `BreadcrumbList` da ficha (ticket 86) repete a trilha visível em URLs
    // absolutas e fecha na URL canônica do Aparelho — sem `og:image`, porque a
    // ficha não tem imagem real.
    const blocosSpringer = jsonLdsDaPagina(htmlSpringer);
    expect(blocosSpringer.map((bloco) => bloco["@type"])).toEqual([
      "BreadcrumbList",
    ]);
    const itensSpringer = (
      blocosSpringer[0] as {
        itemListElement: Array<{
          position: number;
          name: string;
          item: string;
        }>;
      }
    ).itemListElement;
    expect(itensSpringer.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(itensSpringer.map((item) => item.name)).toEqual([
      "Aparelhos",
      "MIDEA",
      springer?.modelo,
    ]);
    expect(itensSpringer.map((item) => item.item)).toEqual([
      "https://especialista-do-ar.pages.dev/aparelhos/",
      "https://especialista-do-ar.pages.dev/aparelhos/?marca=MIDEA",
      `https://especialista-do-ar.pages.dev/aparelhos/${springer?.id}/`,
    ]);
    // O mesmo caminho aparece na trilha visível, na mesma ordem.
    expect(htmlSpringer).toContain(
      '<a href="/aparelhos/" data-astro-prefetch>Aparelhos</a>',
    );
    expect(htmlSpringer).toContain(
      '<a href="/aparelhos/?marca=MIDEA" data-astro-prefetch>MIDEA</a>',
    );
    expect(htmlSpringer).toContain(
      `<span aria-current="page">${springer?.modelo}</span>`,
    );
    expect(htmlSpringer).not.toContain('property="og:image"');

    // A página /aparelhos/ (ticket 27) é a tabela: o HTML traz o título, o
    // seletor "Ordenar por", os filtros novos e os chips; o CSS ligado esconde
    // o cabeçalho e vira cada linha em cartão abaixo de 640 px.
    const htmlTabela = lerHtml("aparelhos");
    conferirCabecalho(htmlTabela, { icones: 3 });
    expect(htmlTabela).toContain("<h1>Aparelhos de ar-condicionado</h1>");
    expect(htmlTabela).toContain(
      '<span class="campo-ordenar-rotulo">Ordenar por</span>',
    );
    // A barra de ferramentas (ticket 73) junta busca, recorte e ordenação no
    // mesmo formulário sticky, e o painel sobreposto tem a saída "Ver N".
    expect(htmlTabela).toContain('class="filtros barra-ferramentas"');
    expect(htmlTabela).toContain('aria-controls="pesquisa-avancada"');
    expect(htmlTabela).toContain('class="botao aplicar-filtros"');
    // Os filtros do redesign (ticket 34): cada um é um fieldset com legenda.
    for (const filtro of ["Marca", "Capacidade", "Função", "Tipo", "Classe"]) {
      expect(htmlTabela).toContain(`<legend>${filtro}</legend>`);
    }
    expect(htmlTabela).not.toContain("<legend>Rotação</legend>");
    expect(htmlTabela).not.toContain("<legend>Situação</legend>");

    // Os metadados da nova página Aparelhos (ticket 29).
    expect(htmlTabela).toContain(
      "<title>Aparelhos de ar-condicionado — Especialista do Ar</title>",
    );
    // A página de Aparelhos usa a largura do shell como as demais rotas
    // (ticket 160; antes era a variante ampla do ticket 67).
    expect(htmlTabela).toContain('<body data-largura="shell">');
    conferirShell(htmlTabela, { ativo: "Aparelhos", largura: "shell" });
    expect(htmlTabela).toContain(
      'rel="canonical" href="https://especialista-do-ar.pages.dev/aparelhos/"',
    );
    const jsonLdTabela = jsonLdDaPagina(htmlTabela);
    expect(jsonLdTabela["@type"]).toBe("CollectionPage");
    expect(jsonLdTabela.name).toBe("Aparelhos de ar-condicionado");

    // As 10 marcas conhecidas são chips curados (ticket 22); desde o ticket 61,
    // o antigo `<select>` longo deu lugar ao campo de busca "Outras marcas". A
    // Capacidade, desde o ticket 126, é chip de **capacidade exata** (as seis
    // curadas de `filtros.json`) e o `<select>` do mesmo campo guarda todas as
    // capacidades da base, com "Todas as capacidades" como opção vazia.
    expect(htmlTabela).toContain(">Midea</button>");
    expect(htmlTabela).toContain(">Samsung</button>");
    for (const btu of [
      "9.000 BTU/h",
      "12.000 BTU/h",
      "18.000 BTU/h",
      "24.000 BTU/h",
      "30.000 BTU/h",
      "36.000 BTU/h",
    ]) {
      expect(htmlTabela).toContain(`>${btu}</button>`);
    }
    // As faixas de capacidade saíram: nenhum chip de intervalo no HTML.
    expect(htmlTabela).not.toContain(">Até 9.000 BTU/h</button>");
    expect(htmlTabela).not.toContain(">Acima de 30.000 BTU/h</button>");
    expect(htmlTabela).toContain(">Todas as capacidades</option>");
    expect(htmlTabela).toContain('aria-label="Capacidade exata"');
    expect(htmlTabela).toContain('<option value="36000">36.000</option>');
    expect(htmlTabela).toContain(">Outras marcas</span>");
    expect(htmlTabela).toContain('placeholder="Digite o nome da marca"');
    expect(htmlTabela).not.toContain('<option value="MIDEA">MIDEA</option>');
    expect(htmlTabela).not.toContain(
      '<option value="SPRINGER MIDEA">SPRINGER MIDEA</option>',
    );
    expect(htmlHome).not.toContain(">Midea</button>");
    expect(htmlHome).not.toContain(">9.000 BTU/h</button>");

    // Ticket 72: a tabela continua tabela em todas as larguras. Abaixo de
    // 900 px ela ganha largura mínima dentro do contêiner que rola; nenhuma
    // célula vira cartão e o cabeçalho não some.
    const cssDaTabela = cssDaPagina(htmlTabela);
    expect(cssDaTabela).toMatch(
      /@media \(width<56\.25rem\)\{[^@]*\.consulta \.tabela-aparelhos\{min-width:60rem/,
    );
    expect(cssDaTabela).toContain("overscroll-behavior-x:contain");
    // `overflow-y: clip` só se aplica onde o navegador suporta.
    expect(cssDaTabela).toMatch(
      /@supports\s*\(\s*overflow-y:\s*clip\s*\)[^}]*\.consulta\s*\.tabela-rolagem\s*\{[^}]*overflow-y:\s*clip/,
    );

    // Ficha nova (ticket 26): resumo no topo, grade 2×2 das condições de ensaio
    // e Variantes de dados idênticos fundidas num bloco com as tensões unidas.
    const gree = aparelhosDaBase().find(
      (item) => item.modelo === "GJC07BK-A3NRND2A",
    );
    expect(gree).toBeDefined();
    const htmlGree = lerHtml("aparelhos", gree?.id as string);
    conferirShell(htmlGree, { ativo: "Aparelhos", largura: "shell" });
    expect(htmlGree).toContain("<h2>Resumo</h2>");
    expect(htmlGree).toContain("7.500 BTU/h (2.197 W)");
    expect(htmlGree).toContain("2,97");
    expect(textoDaPagina(htmlGree)).toContain("15,5 kWh/ano");
    expect(htmlGree.match(/class="variante"/g) ?? []).toHaveLength(1);
    // O ticket 31 passou a descartar as Linhas da tabela com Model Status =
    // "Excluído": a Variante de 127 V saiu e só a de 220 V permanece.
    expect(htmlGree).toContain("Tensão: 220 V · monofásico, bifásico");
    expect(htmlGree).toContain('<th scope="col">Condição</th>');
    expect(htmlGree).toContain('<th scope="col">Carga total</th>');
    expect(htmlGree).not.toContain('<th scope="col">Carga parcial</th>');
    expect(htmlGree).toContain("2.200 / 740 W");
    // A fase acompanha a voltagem: 220 V aceita monofásico e bifásico — as fases
    // não são fundidas numa lista só.
    expect(htmlGree).toContain("Tensão: 220 V · monofásico, bifásico");
    // As 13 linhas repetidas por Variante saíram da ficha.
    expect(htmlGree).not.toContain("Potência — 35 °C total");
    expect(htmlGree).toContain(`Linhas da tabela: ${gree?.linhas.join(", ")}`);
    // `rotacao` saiu do contrato do Aparelho no ticket 31: a ficha não pode
    // renderizar uma linha de Rotação vazia.
    expect(htmlGree).not.toContain("Rotação");

    // A ficha precisa caber em 360 px sem rolagem horizontal: os pares do
    // resumo empilham e a tabela de ensaio rola dentro do próprio contêiner.
    const cssDaFicha = cssDaPagina(htmlGree);
    expect(cssDaFicha).toContain(
      ".ficha-resumo>div,.ficha-especificacoes>div{grid-template-columns:minmax(0,1fr)}",
    );
    expect(cssDaFicha).toContain("overflow-wrap:anywhere");

    // Corpo do datasheet (ticket 76): Resumo em `<dl>` com hairlines, sem cartão
    // decorativo; as cinco leituras oficiais continuam as mesmas.
    expect(htmlGree).toContain('<dl class="ficha-resumo">');
    const resumoHtml = htmlGree.slice(
      htmlGree.indexOf('<dl class="ficha-resumo">'),
      htmlGree.indexOf("</dl>", htmlGree.indexOf('<dl class="ficha-resumo">')),
    );
    expect(resumoHtml.match(/<dt>/g) ?? []).toHaveLength(5);
    for (const rotulo of [
      "Capacidade nominal",
      "IDRS",
      "Classe",
      "Consumo anual",
      "Potência em espera",
    ]) {
      expect(resumoHtml).toContain(`<dt>${rotulo}</dt>`);
    }
    expect(cssDaFicha).toContain(".ficha-resumo dt");
    expect(cssDaFicha).toMatch(/\.ficha-resumo>div[^{]*\{[^}]*border-bottom/);

    // Condições de ensaio: uma tabela por Variante, num contêiner focável que
    // rola na horizontal, com a unidade na legenda e as linhas da tabela em
    // mono no fim do bloco.
    expect(htmlGree).toContain('class="ficha-tabela"');
    expect(htmlGree).toContain(
      'aria-label="Condições de ensaio — Tensão: 220 V · monofásico, bifásico"',
    );
    expect(htmlGree).toContain(
      "<caption>Capacidade / potência elétrica, em W</caption>",
    );
    expect(htmlGree).toContain('<p class="ficha-nota">Linhas da tabela:');
    expect(cssDaFicha).toMatch(/\.ficha-tabela\{[^}]*overflow-x:auto/);
    expect(cssDaFicha).toMatch(
      /@media \(width<56\.25rem\)\{[^@]*\.ficha-tabela thead th:first-child,\.ficha-tabela tbody th\{[^}]*position:sticky/,
    );

    // Registros como datasheet: número em mono e situação como etiqueta.
    expect(htmlGree).toContain('<ul class="ficha-registros">');
    expect(htmlGree).toContain('class="ficha-status" data-situacao="Ativo"');
    expect(cssDaFicha).toMatch(
      /\.ficha-status\[data-situacao=Ativo\]\{[^}]*color:var\(--classe-a-forte\)/,
    );
    expect(htmlGree).toContain('class="ficha-especificacoes"');
    expect(htmlGree).toContain('class="ficha-nota">Linhas da tabela:');

    // Cada seção tem id e tabindex="-1", e os painéis das abas agrupam as
    // seções na ordem da variante 3 (ticket 155): Resumo (Resumo,
    // Especificações, Entenda os números), Consumo e custo, Condições e
    // registros (condições, registros, proveniência), e a Análise quando há.
    const ordemDasSecoes = [
      "resumo",
      "especificacoes",
      "entenda-os-numeros",
      "consumo-e-custo",
      "condicoes-de-ensaio",
      "registros",
      "proveniencia",
    ];
    const posicoesDasSecoes = ordemDasSecoes.map((id) => {
      const posicao = htmlGree.indexOf(`<section id="${id}" tabindex="-1"`);
      expect(posicao).toBeGreaterThan(-1);
      return posicao;
    });
    expect([...posicoesDasSecoes].sort((a, b) => a - b)).toEqual(
      posicoesDasSecoes,
    );
    const posicaoPainelResumo = htmlGree.indexOf('id="ficha-painel-resumo"');
    const posicaoEsp = htmlGree.indexOf('<section id="especificacoes"');
    const posicaoEntendaNaOrdem = htmlGree.indexOf(
      '<section id="entenda-os-numeros"',
    );
    const posicaoPainelConsumo = htmlGree.indexOf('id="ficha-painel-consumo"');
    const posicaoPainelCondicoes = htmlGree.indexOf(
      'id="ficha-painel-condicoes"',
    );
    const posicaoRegistros = htmlGree.indexOf('<section id="registros"');
    const posicaoProveniencia = htmlGree.indexOf('<section id="proveniencia"');
    expect(posicaoPainelResumo).toBeLessThan(posicaoEsp);
    expect(posicaoEsp).toBeLessThan(posicaoEntendaNaOrdem);
    expect(posicaoEntendaNaOrdem).toBeLessThan(posicaoPainelConsumo);
    expect(posicaoPainelConsumo).toBeLessThan(posicaoPainelCondicoes);
    expect(posicaoPainelCondicoes).toBeLessThan(posicaoRegistros);
    expect(posicaoRegistros).toBeLessThan(posicaoProveniencia);
    // O Gree não tem Análise publicada: a quarta aba não existe.
    expect(htmlGree).not.toContain('id="ficha-aba-analise"');
    expect(htmlGree).not.toContain('id="ficha-painel-analise"');

    // O topo da ficha (tickets 62 e 75): trilha, etiquetas de Classe, situação
    // e Registros logo abaixo do `<h1>`, antes de qualquer seção.
    const textoGree = textoDaPagina(htmlGree);
    const inicioTrilha = htmlGree.indexOf('<nav class="trilha"');
    expect(inicioTrilha).toBeGreaterThan(-1);
    const trilha = htmlGree.slice(
      inicioTrilha,
      htmlGree.indexOf("</nav>", inicioTrilha),
    );
    expect(trilha).toContain('aria-label="Trilha de navegação"');
    expect(trilha).toContain(
      '<a href="/aparelhos/" data-astro-prefetch>Aparelhos</a>',
    );
    expect(trilha).toContain('href="/aparelhos/?marca=');
    expect(trilha).toContain(
      `<span aria-current="page">${gree?.modelo as string}</span>`,
    );

    const posicaoH1 = htmlGree.indexOf("</h1>");
    const posicaoEtiquetas = htmlGree.indexOf("ficha-etiquetas");
    const posicaoResumo = htmlGree.indexOf("<h2>Resumo</h2>");
    expect(posicaoEtiquetas).toBeGreaterThan(posicaoH1);
    expect(posicaoEtiquetas).toBeLessThan(posicaoResumo);
    const visivelGree = textoVisivel(htmlGree);
    expect(visivelGree).toContain("Classe A");
    expect(htmlGree).toContain('data-classe="A"');
    expect(visivelGree).toContain("Situação Ativo");
    expect(visivelGree).toContain(
      `Registros ${gree?.registros.map((registro) => registro.numero).join(", ")}`,
    );

    // Três leituras (ticket 75) com o primitivo: número, unidade e legenda; a de
    // Consumo anual é um link para "Consumo e custo".
    expect(htmlGree).toContain('data-leitura="idrs"');
    expect(htmlGree).toContain('data-leitura="consumo"');
    expect(htmlGree).toContain('data-leitura="capacidade"');
    expect(htmlGree.match(/class="leitura"/g) ?? []).toHaveLength(3);
    expect(textoGree).toContain("2,97");
    expect(textoGree).toContain("15,5 kWh/ano");
    expect(textoGree).toContain("7.500 BTU/h");
    expect(htmlGree).toContain(
      '<a class="leitura-link" href="#consumo-e-custo">',
    );

    // As duas ações do topo, ambas com alvo de 44 px pelo primitivo: a
    // secundária abre a comparação e a de texto imprime a ficha.
    expect(htmlGree).toContain('class="botao botao-secundario"');
    expect(htmlGree).toContain(`href="/comparar/?ids=${gree?.id as string}"`);
    expect(textoGree).toContain("Comparar este modelo");
    expect(htmlGree).toContain("data-imprimir-ficha");
    expect(textoGree).toContain("Imprimir ficha");

    // Impressão do datasheet (ticket 78): o cabeçalho de papel identifica o
    // Aparelho, a Versão da tabela e a origem INMETRO; o CSS de impressão tira
    // a moldura do site, esconde botões e índice sticky, deixa as tabelas sem
    // rolagem e imprime a calculadora com os valores do visitante.
    expect(htmlGree).toContain('class="ficha-impressao"');
    const inicioImpressao = htmlGree.indexOf('class="ficha-impressao"');
    const impressaoHtml = htmlGree.slice(
      inicioImpressao,
      htmlGree.indexOf("</div>", inicioImpressao),
    );
    expect(impressaoHtml).toContain(
      `${gree?.marca} — ${gree?.modelo as string}`,
    );
    expect(impressaoHtml).toContain("Origem: INMETRO");
    expect(impressaoHtml).toContain("Versão da tabela:");

    expect(cssDaFicha).toContain("@page{size:A4 portrait;margin:16mm 14mm}");
    expect(cssDaFicha).toContain("@media print{");
    expect(cssDaFicha).toMatch(
      /\.skip-link,\.site-header,\.site-footer,[^{]*\.ficha-aba-lista,[^{]*\.ficha-destaques,[^{]*\{display:none!important\}/,
    );
    // A impressão ignora a aba ativa: painel escondido pelo script volta a
    // sair no papel, e o data-abas="js" não segura nenhum painel.
    expect(cssDaFicha).toContain(
      ".ficha-painel[hidden]{display:block!important}",
    );
    expect(cssDaFicha).toContain(
      "#condicoes-de-ensaio,#especificacoes{break-before:page}",
    );
    expect(cssDaFicha).toContain(
      ".ficha-fita .ficha-leituras{gap:12pt;margin-block:12pt}",
    );
    expect(cssDaFicha).toMatch(
      /\.ficha-tabela\{[^}]*overflow:visible!important/,
    );
    expect(cssDaFicha).toMatch(
      /\.ficha-tabela thead th:first-child,\.ficha-tabela tbody th\{position:static\}/,
    );
    expect(cssDaFicha).toMatch(/\.calculadora \.campo-entrada\{[^}]*border:0/);
    expect(cssDaFicha).toMatch(/\.ficha-impressao\{[^}]*display:block/);

    // A lista de abas nasce oculta no HTML (sem JavaScript todos os painéis
    // ficam visíveis); o Gree não tem Análise nem destaque, então tem três
    // abas e nenhuma âncora para "Aparelhos em destaque".
    expect(htmlGree).toContain(
      '<div class="ficha-aba-lista" role="tablist" aria-label="Seções da ficha" data-ficha-aba-lista hidden>',
    );
    expect(htmlGree.match(/class="ficha-aba"/g) ?? []).toHaveLength(3);
    expect(htmlGree.match(/role="tabpanel"/g) ?? []).toHaveLength(3);
    expect(htmlGree).toContain('id="ficha-aba-resumo"');
    expect(htmlGree).toContain('id="ficha-aba-consumo"');
    expect(htmlGree).toContain('id="ficha-aba-condicoes"');
    expect(htmlGree).not.toContain('id="ficha-aba-analise"');
    expect(htmlGree).not.toContain('<nav class="ficha-indice"');
    expect(htmlGree).not.toContain('aria-current="location"');
    expect(htmlGree).toContain('data-ficha-ancora="resumo"');
    expect(htmlGree).toContain('data-ficha-ancora="consumo-e-custo"');
    expect(htmlGree).toContain('data-ficha-ancora="condicoes-de-ensaio"');
    for (const ancora of [
      "resumo",
      "entenda-os-numeros",
      "consumo-e-custo",
      "condicoes-de-ensaio",
      "especificacoes",
      "registros",
      "proveniencia",
    ]) {
      expect(htmlGree).toContain(`id="${ancora}"`);
    }
    expect(htmlGree).not.toContain('href="#ofertas"');

    // "Entenda os números" (ticket 64): quatro explicadores recolhidos por
    // padrão, logo depois do Resumo, sem promessa de economia.
    const posicaoResumoFicha = htmlGree.indexOf('<section id="resumo"');
    const posicaoEntenda = htmlGree.indexOf('id="entenda-os-numeros"');
    const posicaoConsumo = htmlGree.indexOf('id="consumo-e-custo"');
    expect(posicaoEntenda).toBeGreaterThan(posicaoResumoFicha);
    expect(posicaoEntenda).toBeLessThan(posicaoConsumo);
    expect(htmlGree).toContain("<h2>Entenda os números</h2>");
    expect(htmlGree.match(/<details class="explicador"/g) ?? []).toHaveLength(
      4,
    );
    expect(htmlGree).not.toMatch(/<details[^>]*\bopen\b/);
    for (const titulo of [
      "IDRS",
      "Classe energética",
      "Consumo anual",
      "Status do Registro",
    ]) {
      expect(htmlGree).toContain(`<summary>${titulo}</summary>`);
    }
    const secaoEntenda = htmlGree.slice(posicaoEntenda, posicaoConsumo);
    expect(secaoEntenda).toContain("2.080");
    expect(secaoEntenda).toContain("5,7");
    expect(secaoEntenda).toContain("Cancelado");
    expect(secaoEntenda).toContain("Inativo");

    // Capacidades divergentes: mesmo com uma das capacidades tendo destaque, a
    // ficha não escolhe uma capacidade arbitrária e deixa a vitrine fora.
    const capacidades = capacidadesPorId();
    const divergenteId = [...capacidades.entries()].find(
      ([, lista]) => lista.length > 1 && lista.includes(12000),
    )?.[0];
    expect(divergenteId).toBeDefined();
    const htmlDivergente = lerHtml("aparelhos", divergenteId as string);
    expect(htmlDivergente).not.toContain('class="ficha-destaques"');
    expect(htmlDivergente).not.toContain('href="#ofertas"');
    expect(htmlDivergente).not.toContain("Aparelhos em destaque");

    // A ficha de duas Variantes repete o topo com os mesmos dados: a Classe vira
    // faixa e as três leituras continuam lá, com âncoras e seção atual.
    const vix = aparelhosDaBase().find((item) =>
      item.modelo.includes("AS-24TW2RBBDK03_IDU"),
    );
    expect(vix).toBeDefined();
    const htmlVix = lerHtml("aparelhos", vix?.id as string);
    expect(textoVisivel(htmlVix)).toContain("Classe A – C");
    expect(htmlVix).toContain('<nav class="trilha"');
    expect(htmlVix).toContain(
      `<span aria-current="page">${vix?.modelo as string}</span>`,
    );
    expect(htmlVix.match(/data-leitura=/g) ?? []).toHaveLength(3);
    expect(htmlVix).toContain('class="ficha-abas" data-ficha-abas');
    expect(htmlVix).toContain("data-ficha-aba-lista hidden");
    expect(htmlVix).toContain('data-ficha-ancora="resumo"');
    expect(htmlVix).toContain('id="resumo"');
    expect(htmlVix).toContain('id="proveniencia"');
    expect(htmlVix).not.toContain('<nav class="ficha-indice"');

    // Variante 3 (ticket 155): H1 maior, fita de leituras entre hairlines,
    // abas com foco visível e fade de 120 ms desligado em movimento reduzido;
    // as leituras empilham no celular.
    expect(cssDaFicha).toMatch(
      /\.ficha-identidade h1\{[^}]*font-size:clamp\(2\.1rem,4\.2vw,3\.4rem\)/,
    );
    expect(cssDaFicha).toMatch(
      /\.ficha-fita\{[^}]*border-block:1px solid var\(--linha\)/,
    );
    expect(cssDaFicha).toMatch(
      /\.ficha-leituras\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/,
    );
    expect(cssDaFicha).toContain(
      ".ficha-aba-lista[hidden],.ficha-painel[hidden]{display:none}",
    );
    expect(cssDaFicha).toMatch(/\.ficha-aba\{[^}]*min-height:44px/);
    expect(cssDaFicha).toContain(
      ".ficha-aba[aria-selected=true]{border-block-end-color:var(--brisa)",
    );
    expect(cssDaFicha).toContain(
      ".ficha-aba:focus-visible{outline:2px solid var(--foco);outline-offset:-2px}",
    );
    expect(cssDaFicha).toContain(
      "[data-abas=js] .ficha-painel:not([hidden]){animation:ficha-painel-entra var(--mov-hover) var(--curva) both}",
    );
    expect(cssDaFicha).toContain(
      "@media (prefers-reduced-motion:reduce){[data-abas=js] .ficha-painel:not([hidden]){animation:none}}",
    );
    expect(cssDaFicha).toMatch(
      /@media[^{]*\{[^@]*\.ficha-leituras\{[^}]*grid-template-columns:1fr/,
    );

    const consultaPublicada = JSON.parse(
      readFileSync(join(distDir, "consulta.json"), "utf8"),
    ) as Array<{ id: string; marca: string; marcaCatalogo: string }>;
    const itemSpringer = consultaPublicada.find(
      (item) => item.id === springer?.id,
    );
    expect(itemSpringer?.marca).toBe("SPRINGER MIDEA");
    expect(itemSpringer?.marcaCatalogo).toBe("MIDEA");
  }, 600_000);
});
