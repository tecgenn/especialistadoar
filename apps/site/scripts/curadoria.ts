import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { CAPACIDADES_COMERCIAIS } from "../src/lib/assistente.ts";
import {
  CAPACIDADE_INICIAL_HERO,
  type ContextoCuradoria,
  CURADORIA_VAZIA,
  type Curadoria,
  capacidadesDoHero,
  criarContextoCuradoria,
  definirCatalogo,
  definirDestaques,
  definirHero,
  editarOferta,
  formatarCapacidadeCurada,
  heroDaCapacidade,
  LIMITE_CATALOGO,
  LIMITE_DESTAQUES,
  validarCuradoria,
} from "../src/lib/curadoria.ts";
import { type FiltrosCurados, validarFiltros } from "../src/lib/filtros.ts";
import { type Oferta, validarOfertas } from "../src/lib/ofertas.ts";
import {
  type BuscadorLink,
  renderizarRelatorioLinks,
  verificarOfertas,
} from "../src/lib/verificacao-links.ts";

/**
 * `pnpm curadoria` (ticket 118): o lugar único para ver links quebrados,
 * escolher os Aparelhos de cada vitrine e corrigir URL/loja de uma Oferta.
 * Todas as regras vivem no módulo puro `src/lib/curadoria.ts`; este arquivo só
 * lê/escreve os insumos site-only. O script não publica, não commita e não
 * altera Análises.
 *
 * Uso:
 *   pnpm curadoria                       # menu numerado
 *   pnpm curadoria listar
 *   pnpm curadoria verificar-links
 *   pnpm curadoria definir-hero 12000 ap-...|null
 *   pnpm curadoria definir-destaques 12000 ap-... ap-...|--auto
 *   pnpm curadoria definir-catalogo ap-... ap-...|--auto
 *   pnpm curadoria editar-oferta ap-... --url https://... [--loja "Amazon"] [--indice 1]
 */

const SITE_DIR = fileURLToPath(new URL("../", import.meta.url));
const REPO_DIR = fileURLToPath(new URL("../../../", import.meta.url));

export const CAMINHOS = {
  curadoria: join(SITE_DIR, "curadoria.json"),
  ofertas: join(SITE_DIR, "ofertas.json"),
  filtros: join(SITE_DIR, "filtros.json"),
  analises: join(SITE_DIR, "src/content/analises"),
  consulta: join(REPO_DIR, "data/build/consulta.json"),
} as const;

const LEMBRETE_DE_CHECKS =
  "Antes de publicar: pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test";

export interface AnaliseEmDisco {
  aparelhoId: string;
  imagem?: string;
  titulo?: string;
  slug?: string;
}

export interface AmbienteCuradoria {
  dataset: ItemConsulta[];
  filtros: FiltrosCurados;
  ofertas: Oferta[];
  analises: AnaliseEmDisco[];
  contexto: ContextoCuradoria;
  curadoria: Curadoria;
  /** Erro da validação do insumo atual; o menu ainda abre para corrigir. */
  pendencia?: string;
}

function lerJson(caminho: string): unknown {
  return JSON.parse(readFileSync(caminho, "utf8")) as unknown;
}

/**
 * Lê um frontmatter YAML simples (chave: valor) sem dependência nova. O script
 * só precisa de `aparelhoId`, `imagem`, `slug` e `titulo`; listas e objetos
 * aninhados ficam de fora de propósito.
 */
export function lerFrontmatter(texto: string): Record<string, string> {
  const bloco = /^---\r?\n([\s\S]*?)\r?\n---/.exec(texto);
  if (bloco === null) {
    return {};
  }
  const dados: Record<string, string> = {};
  for (const linha of (bloco[1] ?? "").split(/\r?\n/)) {
    const par = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(linha);
    if (par === null) {
      continue;
    }
    const chave = par[1] as string;
    let valor = (par[2] ?? "").trim();
    const aspas = valor[0];
    if (
      (aspas === '"' || aspas === "'") &&
      valor.endsWith(aspas) &&
      valor.length >= 2
    ) {
      valor = valor.slice(1, -1);
    }
    if (valor !== "" && !valor.startsWith("[") && !valor.startsWith("{")) {
      dados[chave] = valor;
    }
  }
  return dados;
}

/** As Análises publicadas, lidas direto do MDX (sem `astro:content`). */
export function lerAnalisesDiretorio(diretorio: string): AnaliseEmDisco[] {
  const analises: AnaliseEmDisco[] = [];
  for (const arquivo of readdirSync(diretorio).filter((nome) =>
    nome.endsWith(".mdx"),
  )) {
    const frontmatter = lerFrontmatter(
      readFileSync(join(diretorio, arquivo), "utf8"),
    );
    const aparelhoId = frontmatter.aparelhoId ?? "";
    if (aparelhoId === "") {
      continue;
    }
    analises.push({
      aparelhoId,
      imagem: frontmatter.imagem,
      titulo: frontmatter.titulo,
      slug: frontmatter.slug,
    });
  }
  return analises;
}

function contextoDe(
  dataset: ItemConsulta[],
  filtros: FiltrosCurados,
  ofertas: Oferta[],
  analises: AnaliseEmDisco[],
): ContextoCuradoria {
  return criarContextoCuradoria({
    dataset,
    analises,
    ofertas,
    capacidadesDestaques: filtros.btus,
    capacidadesComerciais: CAPACIDADES_COMERCIAIS,
    capacidadeInicialHero: CAPACIDADE_INICIAL_HERO,
  });
}

/** Forma mínima do insumo para o script abrir mesmo com a curadoria inválida. */
function curadoriaCrua(valor: unknown): Curadoria {
  if (valor === null || typeof valor !== "object" || Array.isArray(valor)) {
    return CURADORIA_VAZIA;
  }
  const objeto = valor as Record<string, unknown>;
  const hero =
    objeto.hero !== null &&
    typeof objeto.hero === "object" &&
    !Array.isArray(objeto.hero)
      ? (objeto.hero as Record<string, string | null>)
      : {};
  const destaques =
    objeto.destaques !== null &&
    typeof objeto.destaques === "object" &&
    !Array.isArray(objeto.destaques)
      ? (objeto.destaques as Record<string, string[]>)
      : {};
  return {
    hero,
    destaques,
    catalogo: Array.isArray(objeto.catalogo)
      ? (objeto.catalogo as string[])
      : [],
  };
}

/** Lê e valida os insumos do site; uma curadoria inválida vira pendência. */
export function lerAmbiente(): AmbienteCuradoria {
  const dataset = lerJson(CAMINHOS.consulta) as ItemConsulta[];
  const filtros = validarFiltros(lerJson(CAMINHOS.filtros));
  const ofertas = lerJson(CAMINHOS.ofertas) as Oferta[];
  validarOfertas(ofertas, new Set(dataset.map((item) => item.id)));
  const analises = lerAnalisesDiretorio(CAMINHOS.analises);
  const contexto = contextoDe(dataset, filtros, ofertas, analises);
  const bruta = lerJson(CAMINHOS.curadoria);
  try {
    const { curadoria } = validarCuradoria(bruta, contexto);
    return { dataset, filtros, ofertas, analises, contexto, curadoria };
  } catch (causa) {
    return {
      dataset,
      filtros,
      ofertas,
      analises,
      contexto,
      curadoria: curadoriaCrua(bruta),
      pendencia: causa instanceof Error ? causa.message : String(causa),
    };
  }
}

/** O texto do menu numerado; o Assistente reusa a lista de destaques. */
export function renderizarMenuPrincipal(): string {
  return [
    "Curadoria de vitrines",
    "  1. Links quebrados",
    "  2. Hero (1 Aparelho por capacidade monitorada)",
    "  3. Aparelhos em destaque (home e Assistente)",
    "  4. Catálogo",
    "  5. Ofertas (corrigir URL e loja)",
    "  0. Sair",
  ].join("\n");
}

/** Rótulo de um Aparelho: marca, modelo e capacidades. */
export function rotuloDoAparelho(item: ItemConsulta): string {
  const capacidades = [...new Set(item.capacidadesBtu)]
    .sort((a, b) => a - b)
    .map((capacidade) => formatarCapacidadeCurada(capacidade))
    .join(" / ");
  return `${item.marca} ${item.modelo} — ${capacidades}`;
}

function itemPorId(
  ambiente: AmbienteCuradoria,
  aparelhoId: string,
): ItemConsulta | undefined {
  return ambiente.dataset.find((item) => item.id === aparelhoId);
}

function rotuloPorId(ambiente: AmbienteCuradoria, aparelhoId: string): string {
  const item = itemPorId(ambiente, aparelhoId);
  return item === undefined ? aparelhoId : rotuloDoAparelho(item);
}

/** Os Aparelhos elegíveis (Análise + Oferta), opcionalmente numa capacidade. */
export function aparelhosElegiveis(
  ambiente: AmbienteCuradoria,
  capacidadeBtu?: number,
): ItemConsulta[] {
  return ambiente.dataset.filter(
    (item) =>
      ambiente.contexto.idsElegiveis.has(item.id) &&
      (capacidadeBtu === undefined ||
        item.capacidadesBtu.includes(capacidadeBtu)),
  );
}

/** O resumo de estado que o menu e o subcomando `listar` imprimem. */
export function montarResumo(ambiente: AmbienteCuradoria): string {
  const linhas: string[] = ["## Curadoria atual"];
  if (ambiente.curadoria.catalogo.length > 0) {
    linhas.push(`Catálogo: ${ambiente.curadoria.catalogo.length} fixo(s).`);
  } else {
    linhas.push("Catálogo: regra automática.");
  }

  linhas.push("", "### Hero");
  const hero = capacidadesDoHero(ambiente.curadoria);
  if (hero.length === 0) {
    linhas.push("Nenhuma capacidade monitorada.");
  }
  for (const capacidade of hero) {
    const estado = heroDaCapacidade(ambiente.curadoria, capacidade);
    linhas.push(
      `- ${formatarCapacidadeCurada(capacidade)}: ${
        estado.aparelhoId === null
          ? "sem card"
          : rotuloPorId(ambiente, estado.aparelhoId)
      }`,
    );
  }

  linhas.push("", "### Aparelhos em destaque");
  if (Object.keys(ambiente.curadoria.destaques).length === 0) {
    linhas.push("Todos por regra automática.");
  }
  for (const capacidade of ambiente.filtros.btus) {
    const lista = ambiente.curadoria.destaques[String(capacidade)];
    if (lista === undefined) {
      continue;
    }
    linhas.push(
      `- ${formatarCapacidadeCurada(capacidade)}: ${
        lista.map((id) => rotuloPorId(ambiente, id)).join("; ") || "automática"
      }`,
    );
  }

  if (ambiente.pendencia !== undefined) {
    linhas.push("", "### Pendência da curadoria", ambiente.pendencia);
  }

  if (ambiente.contexto.analisesSemOferta.size > 0) {
    linhas.push("", "### Estado inválido: Análise sem Oferta (fora de card)");
    for (const aparelhoId of ambiente.contexto.analisesSemOferta) {
      linhas.push(`- ${rotuloPorId(ambiente, aparelhoId)} (${aparelhoId})`);
    }
  }
  return linhas.join("\n");
}

function gravarCuradoria(caminho: string, curadoria: Curadoria): void {
  writeFileSync(caminho, `${JSON.stringify(curadoria, null, 2)}\n`);
}

function gravarOfertas(caminho: string, ofertas: Oferta[]): void {
  writeFileSync(caminho, `${JSON.stringify(ofertas, null, 2)}\n`);
}

function aplicarCuradoria(
  ambiente: AmbienteCuradoria,
  proxima: Curadoria,
): void {
  gravarCuradoria(CAMINHOS.curadoria, proxima);
  ambiente.curadoria = proxima;
  delete ambiente.pendencia;
}

/** Recalcula o contexto e mantém a pendência da curadoria em dia. */
function recalcularContexto(ambiente: AmbienteCuradoria): void {
  const contexto = contextoDe(
    ambiente.dataset,
    ambiente.filtros,
    ambiente.ofertas,
    ambiente.analises,
  );
  ambiente.contexto = contexto;
  try {
    ambiente.curadoria = validarCuradoria(
      ambiente.curadoria,
      contexto,
    ).curadoria;
    delete ambiente.pendencia;
  } catch (causa) {
    ambiente.pendencia = causa instanceof Error ? causa.message : String(causa);
  }
}

function listaNumerada(itens: readonly string[]): string {
  return itens.map((item, indice) => `  ${indice + 1}. ${item}`).join("\n");
}

function parsearCapacidade(valor: string): number {
  const capacidadeBtu = Number(valor);
  if (!Number.isInteger(capacidadeBtu) || capacidadeBtu <= 0) {
    throw new Error(`Capacidade inválida: ${valor}.`);
  }
  return capacidadeBtu;
}

function parsearEscolha(
  resposta: string,
  total: number,
  rotulo: string,
): number[] {
  const numeros = resposta
    .split(/[\s,]+/)
    .map((parte) => parte.trim())
    .filter((parte) => parte !== "")
    .map(Number);
  for (const numero of numeros) {
    if (!Number.isInteger(numero) || numero < 1 || numero > total) {
      throw new Error(`${rotulo}: escolha fora da lista: ${numero}.`);
    }
  }
  return numeros;
}

async function editarOfertaInterativa(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
  indice: number,
): Promise<void> {
  const oferta = ambiente.ofertas[indice];
  if (oferta === undefined) {
    return;
  }
  console.log(
    `\nOferta de ${rotuloPorId(ambiente, oferta.aparelhoId)} (${oferta.loja}):\n  ${oferta.url}`,
  );
  const url = (await rl.question("Nova URL (Enter mantém): ")).trim();
  const loja = (await rl.question("Nova loja (Enter mantém): ")).trim();
  const mudancas: { url?: string; loja?: string } = {};
  if (url !== "") {
    mudancas.url = url;
  }
  if (loja !== "") {
    mudancas.loja = loja;
  }
  if (Object.keys(mudancas).length === 0) {
    console.log("Nada mudou.");
    return;
  }
  try {
    const ofertas = editarOferta(
      ambiente.ofertas,
      indice,
      mudancas,
      ambiente.contexto.idsConhecidos,
    );
    gravarOfertas(CAMINHOS.ofertas, ofertas);
    ambiente.ofertas = ofertas;
    recalcularContexto(ambiente);
    console.log("Oferta atualizada.");
  } catch (causa) {
    console.error(
      `Nada foi gravado: ${causa instanceof Error ? causa.message : String(causa)}`,
    );
  }
}

async function menuLinks(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
): Promise<void> {
  const relatorio = await verificarOfertas(ambiente.ofertas, buscarLinkReal);
  console.log(`\n${renderizarRelatorioLinks(relatorio)}`);
  if (relatorio.quebradas.length === 0) {
    return;
  }
  for (let indice = 0; indice < relatorio.quebradas.length; indice += 1) {
    const quebrada = relatorio.quebradas[indice];
    console.log(
      `  ${indice + 1}. ${quebrada?.oferta.aparelhoId} — ${quebrada?.oferta.loja} — ${quebrada?.motivo}`,
    );
  }
  const resposta = (
    await rl.question("Número do link para corrigir (Enter volta): ")
  ).trim();
  if (resposta === "") {
    return;
  }
  const numero = Number(resposta);
  const alvo = relatorio.quebradas[numero - 1];
  if (alvo === undefined) {
    console.log("Escolha fora da lista.");
    return;
  }
  const indice = ambiente.ofertas.findIndex(
    (oferta) =>
      oferta.aparelhoId === alvo.oferta.aparelhoId &&
      oferta.url === alvo.oferta.url,
  );
  await editarOfertaInterativa(ambiente, rl, indice);
}

async function menuHero(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
): Promise<void> {
  const capacidades = capacidadesDoHero(ambiente.curadoria);
  if (capacidades.length === 0) {
    console.log("Nenhuma capacidade monitorada no hero.");
    return;
  }
  console.log("\nHero — escolha a capacidade:");
  for (let indice = 0; indice < capacidades.length; indice += 1) {
    const capacidade = capacidades[indice] as number;
    const estado = heroDaCapacidade(ambiente.curadoria, capacidade);
    console.log(
      `  ${indice + 1}. ${formatarCapacidadeCurada(capacidade)} — ${
        estado.aparelhoId === null
          ? "sem card"
          : rotuloPorId(ambiente, estado.aparelhoId)
      }`,
    );
  }
  const escolha = Number(
    (await rl.question("Capacidade (Enter volta): ")).trim(),
  );
  const capacidade = capacidades[escolha - 1];
  if (capacidade === undefined) {
    return;
  }
  const elegiveis = aparelhosElegiveis(ambiente, capacidade);
  if (elegiveis.length === 0) {
    console.log(
      `Nenhum Aparelho elegível em ${formatarCapacidadeCurada(capacidade)}.`,
    );
    return;
  }
  console.log("\nAparelhos elegíveis:");
  console.log(listaNumerada(elegiveis.map(rotuloDoAparelho)));
  const resposta = (
    await rl.question("Número do Aparelho (0 = sem card, Enter volta): ")
  ).trim();
  if (resposta === "") {
    return;
  }
  const numero = Number(resposta);
  if (numero === 0) {
    aplicarCuradoria(
      ambiente,
      definirHero(ambiente.curadoria, capacidade, null, ambiente.contexto),
    );
    console.log("Hero: capacidade monitorada sem card.");
    return;
  }
  const item = elegiveis[numero - 1];
  if (item === undefined) {
    console.log("Escolha fora da lista.");
    return;
  }
  aplicarCuradoria(
    ambiente,
    definirHero(ambiente.curadoria, capacidade, item.id, ambiente.contexto),
  );
  console.log(`Hero: ${formatarCapacidadeCurada(capacidade)} → ${item.id}.`);
}

async function menuDestaques(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
): Promise<void> {
  console.log("\nAparelhos em destaque — escolha a capacidade:");
  for (let indice = 0; indice < ambiente.filtros.btus.length; indice += 1) {
    const capacidade = ambiente.filtros.btus[indice] as number;
    const lista = ambiente.curadoria.destaques[String(capacidade)];
    console.log(
      `  ${indice + 1}. ${formatarCapacidadeCurada(capacidade)} — ${
        lista === undefined ? "automática" : `${lista.length} curado(s)`
      }`,
    );
  }
  const escolha = Number(
    (await rl.question("Capacidade (Enter volta): ")).trim(),
  );
  const capacidade = ambiente.filtros.btus[escolha - 1];
  if (capacidade === undefined) {
    return;
  }
  const elegiveis = aparelhosElegiveis(ambiente, capacidade);
  if (elegiveis.length === 0) {
    console.log(
      `Nenhum Aparelho elegível em ${formatarCapacidadeCurada(capacidade)}.`,
    );
    return;
  }
  console.log("\nAparelhos elegíveis:");
  console.log(listaNumerada(elegiveis.map(rotuloDoAparelho)));
  const resposta = (
    await rl.question(
      `Números separados por espaço (até ${LIMITE_DESTAQUES}; vazio ou 0 = automático): `,
    )
  ).trim();
  if (resposta === "" || resposta === "0") {
    aplicarCuradoria(
      ambiente,
      definirDestaques(ambiente.curadoria, capacidade, [], ambiente.contexto),
    );
    console.log("Destaques: regra automática.");
    return;
  }
  const numeros = parsearEscolha(resposta, elegiveis.length, "Destaques");
  const ids = numeros.map(
    (numero) => (elegiveis[numero - 1] as ItemConsulta).id,
  );
  try {
    aplicarCuradoria(
      ambiente,
      definirDestaques(ambiente.curadoria, capacidade, ids, ambiente.contexto),
    );
    console.log(
      `Destaques de ${formatarCapacidadeCurada(capacidade)} atualizados.`,
    );
  } catch (causa) {
    console.error(
      `Nada foi gravado: ${causa instanceof Error ? causa.message : String(causa)}`,
    );
  }
}

async function menuCatalogo(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
): Promise<void> {
  const elegiveis = aparelhosElegiveis(ambiente);
  if (elegiveis.length === 0) {
    console.log("Nenhum Aparelho elegível para o catálogo.");
    return;
  }
  console.log("\nCatálogo — Aparelhos elegíveis:");
  console.log(listaNumerada(elegiveis.map(rotuloDoAparelho)));
  const resposta = (
    await rl.question(
      `Números separados por espaço (até ${LIMITE_CATALOGO}; vazio ou 0 = automático): `,
    )
  ).trim();
  if (resposta === "" || resposta === "0") {
    aplicarCuradoria(
      ambiente,
      definirCatalogo(ambiente.curadoria, [], ambiente.contexto),
    );
    console.log("Catálogo: regra automática.");
    return;
  }
  const numeros = parsearEscolha(resposta, elegiveis.length, "Catálogo");
  const ids = numeros.map(
    (numero) => (elegiveis[numero - 1] as ItemConsulta).id,
  );
  try {
    aplicarCuradoria(
      ambiente,
      definirCatalogo(ambiente.curadoria, ids, ambiente.contexto),
    );
    console.log("Catálogo atualizado.");
  } catch (causa) {
    console.error(
      `Nada foi gravado: ${causa instanceof Error ? causa.message : String(causa)}`,
    );
  }
}

async function menuOfertas(
  ambiente: AmbienteCuradoria,
  rl: ReturnType<typeof createInterface>,
): Promise<void> {
  if (ambiente.ofertas.length === 0) {
    console.log("Nenhuma Oferta cadastrada.");
    return;
  }
  console.log("\nOfertas:");
  for (let indice = 0; indice < ambiente.ofertas.length; indice += 1) {
    const oferta = ambiente.ofertas[indice] as Oferta;
    console.log(
      `  ${indice + 1}. ${rotuloPorId(ambiente, oferta.aparelhoId)} — ${oferta.loja} — ${oferta.url}`,
    );
  }
  const resposta = (
    await rl.question("Número da Oferta (Enter volta): ")
  ).trim();
  if (resposta === "") {
    return;
  }
  await editarOfertaInterativa(ambiente, rl, Number(resposta) - 1);
}

async function menuInterativo(): Promise<void> {
  const ambiente = lerAmbiente();
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    for (;;) {
      console.log(`\n${renderizarMenuPrincipal()}`);
      const opcao = (await rl.question("Escolha uma opção: ")).trim();
      if (opcao === "0") {
        break;
      }
      if (opcao === "1") {
        await menuLinks(ambiente, rl);
      } else if (opcao === "2") {
        await menuHero(ambiente, rl);
      } else if (opcao === "3") {
        await menuDestaques(ambiente, rl);
      } else if (opcao === "4") {
        await menuCatalogo(ambiente, rl);
      } else if (opcao === "5") {
        await menuOfertas(ambiente, rl);
      } else {
        console.log("Opção inválida.");
      }
    }
  } finally {
    rl.close();
  }
  console.log(`\n${montarResumo(ambiente)}\n\n${LEMBRETE_DE_CHECKS}`);
}

const TIMEOUT_MS = 10_000;

const buscarLinkReal: BuscadorLink = async (url) => {
  const resposta = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: {
      "user-agent":
        "EspecialistaDoAr-link-check/1.0 (+https://especialista-do-ar.pages.dev)",
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return { ok: resposta.ok, status: resposta.status };
};

function lerFlag(args: string[], nome: string): string | undefined {
  const indice = args.indexOf(nome);
  return indice >= 0 ? args[indice + 1] : undefined;
}

async function executarComando(
  ambiente: AmbienteCuradoria,
  args: string[],
): Promise<void> {
  const [comando, ...resto] = args;
  switch (comando) {
    case "listar":
      console.log(montarResumo(ambiente));
      return;
    case "verificar-links": {
      const relatorio = await verificarOfertas(
        ambiente.ofertas,
        buscarLinkReal,
      );
      console.log(renderizarRelatorioLinks(relatorio));
      return;
    }
    case "definir-hero": {
      const capacidade = parsearCapacidade(resto[0] ?? "");
      const valor = resto[1];
      if (valor === undefined) {
        throw new Error("definir-hero: informe o id ou `null`.");
      }
      const aparelhoId = valor === "null" ? null : valor;
      aplicarCuradoria(
        ambiente,
        definirHero(
          ambiente.curadoria,
          capacidade,
          aparelhoId,
          ambiente.contexto,
        ),
      );
      console.log(
        `Hero de ${formatarCapacidadeCurada(capacidade)} atualizado.`,
      );
      break;
    }
    case "definir-destaques": {
      const capacidade = parsearCapacidade(resto[0] ?? "");
      const ids = resto.slice(1).filter((valor) => valor !== "--auto");
      aplicarCuradoria(
        ambiente,
        definirDestaques(
          ambiente.curadoria,
          capacidade,
          ids,
          ambiente.contexto,
        ),
      );
      console.log(
        `Destaques de ${formatarCapacidadeCurada(capacidade)}: ${
          ids.length === 0 ? "regra automática" : `${ids.length} fixo(s)`
        }.`,
      );
      break;
    }
    case "definir-catalogo": {
      const ids = resto.filter((valor) => valor !== "--auto");
      aplicarCuradoria(
        ambiente,
        definirCatalogo(ambiente.curadoria, ids, ambiente.contexto),
      );
      console.log(
        `Catálogo: ${ids.length === 0 ? "regra automática" : `${ids.length} fixo(s)`}.`,
      );
      break;
    }
    case "editar-oferta": {
      const aparelhoId = resto[0];
      if (aparelhoId === undefined) {
        throw new Error("editar-oferta: informe o aparelhoId.");
      }
      const doAparelho = ambiente.ofertas
        .map((oferta, indice) => ({ oferta, indice }))
        .filter(({ oferta }) => oferta.aparelhoId === aparelhoId);
      const indiceFlag = lerFlag(resto, "--indice");
      const posicao = indiceFlag === undefined ? 0 : Number(indiceFlag) - 1;
      const alvo = doAparelho[posicao];
      if (alvo === undefined) {
        throw new Error(
          `editar-oferta: Oferta não encontrada para ${aparelhoId}.`,
        );
      }
      const url = lerFlag(resto, "--url");
      const loja = lerFlag(resto, "--loja");
      if (url === undefined && loja === undefined) {
        throw new Error("editar-oferta: informe --url e/ou --loja.");
      }
      const mudancas: { url?: string; loja?: string } = {};
      if (url !== undefined) {
        mudancas.url = url;
      }
      if (loja !== undefined) {
        mudancas.loja = loja;
      }
      const ofertas = editarOferta(
        ambiente.ofertas,
        alvo.indice,
        mudancas,
        ambiente.contexto.idsConhecidos,
      );
      gravarOfertas(CAMINHOS.ofertas, ofertas);
      ambiente.ofertas = ofertas;
      recalcularContexto(ambiente);
      console.log(`Oferta de ${aparelhoId} atualizada.`);
      break;
    }
    default:
      throw new Error(
        `Comando desconhecido: ${comando ?? "(vazio)"}. Use listar, verificar-links, definir-hero, definir-destaques, definir-catalogo ou editar-oferta.`,
      );
  }
  console.log(LEMBRETE_DE_CHECKS);
}

export async function executar(args: string[]): Promise<void> {
  if (args.length === 0) {
    await menuInterativo();
    return;
  }
  await executarComando(lerAmbiente(), args);
}

const executadoDiretamente =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (executadoDiretamente) {
  try {
    await executar(process.argv.slice(2));
  } catch (causa) {
    console.error(causa instanceof Error ? causa.message : String(causa));
    process.exitCode = 1;
  }
}
