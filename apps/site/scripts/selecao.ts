import { execFileSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve } from "node:path";
import { emitKeypressEvents } from "node:readline";
import { fileURLToPath } from "node:url";
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { nomeArquivoRaw, runBuild } from "@especialista-do-ar/pipeline";
import {
  type AnaliseFrontmatter,
  validarAnalises,
} from "../src/lib/analises.ts";
import { CAPACIDADES_COMERCIAIS } from "../src/lib/assistente.ts";
import {
  ARQUIVOS_CURADOS,
  type ContagensDaRevisao,
  extrairDataDoNome,
  filtrarArquivosDoStatusGit,
  linhaResumoDaRevisao,
  mensagemNomeInvalidoEmRaw,
  montarComandosGit,
  nomeInvalidoEmRaw,
  resolverCaminhoCsv,
  temExtensaoCsv,
  validarDataIso,
} from "../src/lib/atualizacao-base.ts";
import {
  ARQUIVO_BRIEFING,
  ARQUIVO_CORPO,
  ARQUIVO_DOSSIE,
  construirPacote,
  lojaPorUrl,
  montarBriefing,
  normalizarLoja,
  ofertasComNovaOferta,
  PASTA_TRABALHO_LOCAL,
  type PacoteAnalise,
  pastaDeImagensDaAnalise,
  reconhecerLinkDeAfiliado,
  resumirPacote,
  separarLinks,
  validarLink,
} from "../src/lib/criacao-analise.ts";
import { type FiltrosCurados, validarFiltros } from "../src/lib/filtros.ts";
import { type Oferta, validarOfertas } from "../src/lib/ofertas.ts";
import {
  CAPACIDADE_INICIAL_HERO,
  type ContextoSelecao,
  capacidadesDoHero,
  criarContextoSelecao,
  definirCatalogo,
  definirDestaques,
  definirHero,
  editarOferta,
  formatarCapacidade,
  heroDaCapacidade,
  LIMITE_CATALOGO,
  LIMITE_DESTAQUES,
  SELECAO_VAZIA,
  type Selecao,
  selecaoSemAparelho,
  validarSelecao,
} from "../src/lib/selecao.ts";
import {
  type BuscadorLink,
  renderizarRelatorioLinks,
  verificarOfertas,
} from "../src/lib/verificacao-links.ts";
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
} from "./criacao-analise.ts";

/**
 * `pnpm selecao` (tickets 118 e 124): o lugar único para ver links quebrados,
 * escolher os Aparelhos de cada vitrine, corrigir URL/loja de uma Oferta,
 * criar uma Nova Análise a partir de uma pasta de dossiê e guiar a atualização
 * da base de aparelhos (.csv do INMETRO). Todas as regras vivem nos módulos
 * puros (`src/lib/selecao.ts`, `src/lib/criacao-analise.ts` e
 * `src/lib/atualizacao-base.ts`); este arquivo só lê/escreve os insumos
 * site-only e conduz o wizard. O script não publica e não commita.
 *
/**
 * Uso:
 *   pnpm selecao                       # menu por teclas (setas + Enter)
 *   pnpm selecao listar
 *   pnpm selecao verificar-links
 *   pnpm selecao definir-hero 12000 ap-...|null
 *   pnpm selecao definir-destaques 12000 ap-... ap-...|--auto
 *   pnpm selecao definir-catalogo ap-... ap-...|--auto
 *   pnpm selecao editar-oferta ap-... --url https://... [--loja "Amazon"] [--indice 1]
 *   pnpm selecao nova-analise <pasta> --url https://... [--loja "Amazon"] [--sim]
 */

const SITE_DIR = fileURLToPath(new URL("../", import.meta.url));
const REPO_DIR = fileURLToPath(new URL("../../../", import.meta.url));

export const CAMINHOS = {
  selecao: join(SITE_DIR, "selecao.json"),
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

export interface AmbienteSelecao {
  dataset: ItemConsulta[];
  filtros: FiltrosCurados;
  ofertas: Oferta[];
  analises: AnaliseEmDisco[];
  contexto: ContextoSelecao;
  selecao: Selecao;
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
): ContextoSelecao {
  return criarContextoSelecao({
    dataset,
    analises,
    ofertas,
    capacidadesDestaques: filtros.btus,
    capacidadesComerciais: CAPACIDADES_COMERCIAIS,
    capacidadeInicialHero: CAPACIDADE_INICIAL_HERO,
  });
}

/** Forma mínima do insumo para o script abrir mesmo com a selecao inválida. */
function selecaoCrua(valor: unknown): Selecao {
  if (valor === null || typeof valor !== "object" || Array.isArray(valor)) {
    return SELECAO_VAZIA;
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

/** Lê e valida os insumos do site; uma selecao inválida vira pendência. */
export function lerAmbiente(): AmbienteSelecao {
  const dataset = lerJson(CAMINHOS.consulta) as ItemConsulta[];
  const filtros = validarFiltros(lerJson(CAMINHOS.filtros));
  const ofertas = lerJson(CAMINHOS.ofertas) as Oferta[];
  validarOfertas(ofertas, new Set(dataset.map((item) => item.id)));
  const analises = lerAnalisesDiretorio(CAMINHOS.analises);
  const contexto = contextoDe(dataset, filtros, ofertas, analises);
  const bruta = lerJson(CAMINHOS.selecao);
  try {
    const { selecao } = validarSelecao(bruta, contexto);
    return { dataset, filtros, ofertas, analises, contexto, selecao };
  } catch (causa) {
    return {
      dataset,
      filtros,
      ofertas,
      analises,
      contexto,
      selecao: selecaoCrua(bruta),
      pendencia: causa instanceof Error ? causa.message : String(causa),
    };
  }
}

/** Uma linha de menu: `ajuda` aparece ao lado do rótulo como explicação curta. */
export interface OpcaoMenu {
  id: string;
  rotulo: string;
  ajuda?: string;
}

/** As ferramentas do menu principal, na ordem em que aparecem. */
export const OPCOES_PRINCIPAIS: readonly OpcaoMenu[] = [
  {
    id: "1",
    rotulo: "Links quebrados",
    ajuda: "verifica as Ofertas e corrige um link quebrado",
  },
  {
    id: "2",
    rotulo: "Hero",
    ajuda: "1 Aparelho por capacidade monitorada",
  },
  {
    id: "3",
    rotulo: "Aparelhos em destaque",
    ajuda: "até 4 Aparelhos por capacidade (home e Assistente)",
  },
  {
    id: "4",
    rotulo: "Catálogo",
    ajuda: "até 4 Aparelhos",
  },
  {
    id: "5",
    rotulo: "Ofertas",
    ajuda: "corrige a URL e a loja de uma Oferta",
  },
  {
    id: "6",
    rotulo: "Nova Análise",
    ajuda: "cria a Análise e a Oferta em local/ com briefing e checklist",
  },
  {
    id: "7",
    rotulo: "Excluir Análise",
    ajuda: "remove a Análise e a Oferta; no fim pergunta se apaga as imagens",
  },
  {
    id: "8",
    rotulo: "Atualizar base de aparelhos (.csv)",
    ajuda: "guia a nova exportação do INMETRO: snapshot, build e relatório",
  },
  { id: "0", rotulo: "Sair" },
];

/** O texto do menu principal; é o mesmo conteúdo que o menu interativo mostra. */
export function renderizarMenuPrincipal(): string {
  return [
    "Seleção de vitrines — escolha a ferramenta",
    "↑/↓ navega · Enter escolhe · Esc/b sai",
    "",
    ...OPCOES_PRINCIPAIS.map(
      (opcao) =>
        `  ${opcao.rotulo}${opcao.ajuda === undefined ? "" : ` — ${opcao.ajuda}`}`,
    ),
  ].join("\n");
}

/** Rótulo de um Aparelho: marca, modelo e capacidades. */
export function rotuloDoAparelho(item: ItemConsulta): string {
  const capacidades = [...new Set(item.capacidadesBtu)]
    .sort((a, b) => a - b)
    .map((capacidade) => formatarCapacidade(capacidade))
    .join(" / ");
  return `${item.marca} ${item.modelo} — ${capacidades}`;
}

function itemPorId(
  ambiente: AmbienteSelecao,
  aparelhoId: string,
): ItemConsulta | undefined {
  return ambiente.dataset.find((item) => item.id === aparelhoId);
}

function rotuloPorId(ambiente: AmbienteSelecao, aparelhoId: string): string {
  const item = itemPorId(ambiente, aparelhoId);
  return item === undefined ? aparelhoId : rotuloDoAparelho(item);
}

/** Os Aparelhos elegíveis (Análise + Oferta), opcionalmente numa capacidade. */
export function aparelhosElegiveis(
  ambiente: AmbienteSelecao,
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
export function montarResumo(ambiente: AmbienteSelecao): string {
  const linhas: string[] = ["## Seleção atual"];
  if (ambiente.selecao.catalogo.length > 0) {
    linhas.push(`Catálogo: ${ambiente.selecao.catalogo.length} fixo(s).`);
  } else {
    linhas.push("Catálogo: regra automática.");
  }

  linhas.push("", "### Hero");
  const hero = capacidadesDoHero(ambiente.selecao);
  if (hero.length === 0) {
    linhas.push("Nenhuma capacidade monitorada.");
  }
  for (const capacidade of hero) {
    const estado = heroDaCapacidade(ambiente.selecao, capacidade);
    linhas.push(
      `- ${formatarCapacidade(capacidade)}: ${
        estado.aparelhoId === null
          ? "sem card"
          : rotuloPorId(ambiente, estado.aparelhoId)
      }`,
    );
  }

  linhas.push("", "### Aparelhos em destaque");
  if (Object.keys(ambiente.selecao.destaques).length === 0) {
    linhas.push("Todos por regra automática.");
  }
  for (const capacidade of ambiente.filtros.btus) {
    const lista = ambiente.selecao.destaques[String(capacidade)];
    if (lista === undefined) {
      continue;
    }
    linhas.push(
      `- ${formatarCapacidade(capacidade)}: ${
        lista.map((id) => rotuloPorId(ambiente, id)).join("; ") || "automática"
      }`,
    );
  }

  if (ambiente.pendencia !== undefined) {
    linhas.push("", "### Pendência da seleção", ambiente.pendencia);
  }

  if (ambiente.contexto.analisesSemOferta.size > 0) {
    linhas.push("", "### Estado inválido: Análise sem Oferta (fora de card)");
    for (const aparelhoId of ambiente.contexto.analisesSemOferta) {
      linhas.push(`- ${rotuloPorId(ambiente, aparelhoId)} (${aparelhoId})`);
    }
  }
  return linhas.join("\n");
}

interface Tecla {
  seq: string;
  nome: string | undefined;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
}

/** Liga o modo tecla a tecla (raw) e o parser de `keypress` do Node. */
function prepararTeclado(): void {
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
}

function restaurarTeclado(): void {
  if (process.stdin.isTTY === true && process.stdin.isRaw) {
    process.stdin.setRawMode(false);
  }
  process.stdin.pause();
}

function encerrarMenu(): never {
  process.stdout.write("\n");
  restaurarTeclado();
  process.exit(130);
}

/**
 * Espera exatamente uma tecla. O listener é removido antes de resolver, então
 * não sobra handler acumulado entre telas. `null` significa que a entrada
 * fechou (EOF), e o chamador volta para o menu anterior.
 */
function lerTecla(): Promise<Tecla | null> {
  return new Promise<Tecla | null>((resolve) => {
    const finalizar = (tecla: Tecla | null) => {
      process.stdin.off("keypress", aoTeclar);
      process.stdin.off("end", aoFechar);
      process.stdin.off("close", aoFechar);
      resolve(tecla);
    };
    const aoTeclar = (
      seq: string,
      tecla: {
        name?: string;
        ctrl?: boolean;
        meta?: boolean;
        shift?: boolean;
      },
    ) => {
      finalizar({
        seq,
        nome: tecla.name,
        ctrl: tecla.ctrl === true,
        meta: tecla.meta === true,
        shift: tecla.shift === true,
      });
    };
    const aoFechar = () => finalizar(null);
    process.stdin.on("keypress", aoTeclar);
    process.stdin.once("end", aoFechar);
    process.stdin.once("close", aoFechar);
  });
}

function ehEnter(tecla: Tecla): boolean {
  return (
    tecla.nome === "return" ||
    tecla.nome === "enter" ||
    tecla.seq === "\r" ||
    tecla.seq === "\n" ||
    tecla.seq === "\r\n"
  );
}

function ehVoltar(tecla: Tecla): boolean {
  return (
    tecla.nome === "escape" ||
    tecla.nome === "backspace" ||
    tecla.seq === "\x1b" ||
    (!tecla.ctrl && !tecla.meta && (tecla.seq === "b" || tecla.seq === "B"))
  );
}

function ehEspaco(tecla: Tecla): boolean {
  return tecla.nome === "space" || tecla.seq === " ";
}

function ehCtrlC(tecla: Tecla): boolean {
  return tecla.ctrl && tecla.nome === "c";
}

/**
 * Marca ou desmarca um item respeitando o limite da tela. Devolve o novo estado
 * e sinaliza quando o limite impediu a marcação (a tela mostra o aviso).
 */
export function alternarMarcado(
  marcados: readonly string[],
  itemId: string,
  limite: number,
): { marcados: string[]; limiteAtingido: boolean } {
  if (marcados.includes(itemId)) {
    return {
      marcados: marcados.filter((id) => id !== itemId),
      limiteAtingido: false,
    };
  }
  if (marcados.length >= limite) {
    return { marcados: [...marcados], limiteAtingido: true };
  }
  return { marcados: [...marcados, itemId], limiteAtingido: false };
}

interface OpcoesEscolha {
  /** O que a tela faz, em uma linha (o "enunciado" da tela). */
  titulo: string;
  /** O que pode ser feito e o limite, em uma linha. */
  instrucao: string;
  /** `true` permite marcar vários itens (respeitando `limite`). */
  multiplo: boolean;
  /** Máximo de itens marcados por vez; a tela avisa quando o limite chega. */
  limite?: number;
  /** Itens já marcados (a tela reabre com a seleção atual). */
  marcadosIniciais?: readonly string[];
  /** Verbo do Esc/b na legenda: "volta" (padrão) ou "sai". */
  rotuloVoltar?: string;
  /** Aviso fixo da tela (por exemplo, uma pendência da seleção atual). */
  observacao?: string;
}

/**
 * A tela de escolha por teclas: setas navegam, Enter escolhe (ou confirma a
 * marcação) e Esc/b volta. Em telas de múltipla escolha, Espaço marca e
 * desmarca, e o limite é barrado na hora — nada é truncado em silêncio.
 */
async function escolher(
  itens: readonly OpcaoMenu[],
  opcoes: OpcoesEscolha,
): Promise<{ ids: string[]; voltou: boolean }> {
  if (itens.length === 0) {
    return { ids: [], voltou: true };
  }
  const limite = opcoes.multiplo
    ? (opcoes.limite ?? Number.POSITIVE_INFINITY)
    : 1;
  let marcados = [...(opcoes.marcadosIniciais ?? [])].filter((id) =>
    itens.some((item) => item.id === id),
  );
  const inicial = itens.findIndex((item) => marcados.includes(item.id));
  let cursor = inicial >= 0 ? inicial : 0;
  let aviso: string | undefined;
  const rotuloVoltar = opcoes.rotuloVoltar ?? "volta";

  const desenhar = () => {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log(opcoes.titulo);
    console.log(opcoes.instrucao);
    console.log(
      opcoes.multiplo
        ? `↑/↓ navega · Espaço marca/desmarca · Enter confirma · Esc/b ${rotuloVoltar}`
        : `↑/↓ navega · Enter escolhe · Esc/b ${rotuloVoltar}`,
    );
    if (opcoes.observacao !== undefined) {
      process.stdout.write(`\nAtenção: ${opcoes.observacao}\n`);
    }
    console.log("");
    for (const [indice, item] of itens.entries()) {
      const seta = indice === cursor ? " ▶ " : "   ";
      const caixa = opcoes.multiplo
        ? marcados.includes(item.id)
          ? "[x] "
          : "[ ] "
        : "";
      const ajuda = item.ajuda === undefined ? "" : ` — ${item.ajuda}`;
      process.stdout.write(`${seta}${caixa}${item.rotulo}${ajuda}\n`);
    }
    if (opcoes.multiplo) {
      const total = limite === Number.POSITIVE_INFINITY ? "∞" : String(limite);
      process.stdout.write(`\nSelecionados: ${marcados.length}/${total}\n`);
    }
    if (aviso !== undefined) {
      process.stdout.write(`${aviso}\n`);
    }
  };

  for (;;) {
    desenhar();
    const tecla = await lerTecla();
    if (tecla === null) {
      return { ids: [], voltou: true };
    }
    if (ehCtrlC(tecla)) {
      encerrarMenu();
    }
    aviso = undefined;

    if (tecla.nome === "up") {
      cursor = (cursor - 1 + itens.length) % itens.length;
      continue;
    }
    if (tecla.nome === "down") {
      cursor = (cursor + 1) % itens.length;
      continue;
    }
    if (ehVoltar(tecla)) {
      return { ids: [], voltou: true };
    }
    if (opcoes.multiplo && ehEspaco(tecla)) {
      const item = itens[cursor];
      if (item === undefined) {
        continue;
      }
      const resultado = alternarMarcado(marcados, item.id, limite);
      marcados = resultado.marcados;
      if (resultado.limiteAtingido) {
        aviso = `Limite de ${limite} atingido em ${opcoes.titulo}: desmarque um item antes de marcar outro.`;
      }
      continue;
    }
    if (ehEnter(tecla)) {
      if (opcoes.multiplo) {
        return {
          ids: itens
            .filter((item) => marcados.includes(item.id))
            .map((item) => item.id),
          voltou: false,
        };
      }
      const item = itens[cursor];
      return item === undefined
        ? { ids: [], voltou: true }
        : { ids: [item.id], voltou: false };
    }
  }
}

/**
 * Lê uma linha de texto no mesmo modo tecla a tecla (sem `readline`, para não
 * disputar o stdin com as telas de setas). Enter devolve o texto digitado;
 * Enter vazio devolve `""` (o chamador mantém o valor atual); Esc cancela com
 * `null`. O valor atual aparece entre colchetes como referência. Uma colagem
 * chega inteira num bloco só e o parser emite todas as teclas de uma vez; a
 * fila local guarda as teclas restantes desta pergunta (os menus continuam
 * com uma tecla por vez).
 */
async function perguntar(
  mensagem: string,
  atual?: string,
): Promise<string | null> {
  const referencia = atual === undefined || atual === "" ? "" : ` [${atual}]`;
  process.stdout.write(`${mensagem}${referencia}\n> `);
  let texto = "";
  const fila: Tecla[] = [];
  let fechou = false;
  let esperando: ((tecla: Tecla | null) => void) | null = null;

  const receber = (tecla: Tecla | null) => {
    if (tecla === null) {
      fechou = true;
    }
    if (esperando !== null) {
      const resolver = esperando;
      esperando = null;
      resolver(tecla);
      return;
    }
    if (tecla !== null) {
      fila.push(tecla);
    }
  };
  const aoTeclar = (
    seq: string,
    tecla: {
      name?: string;
      ctrl?: boolean;
      meta?: boolean;
      shift?: boolean;
    },
  ) => {
    receber({
      seq,
      nome: tecla.name,
      ctrl: tecla.ctrl === true,
      meta: tecla.meta === true,
      shift: tecla.shift === true,
    });
  };
  const aoFechar = () => receber(null);
  process.stdin.on("keypress", aoTeclar);
  process.stdin.on("end", aoFechar);
  process.stdin.on("close", aoFechar);
  const proximaTecla = (): Promise<Tecla | null> => {
    const daFila = fila.shift();
    if (daFila !== undefined) {
      return Promise.resolve(daFila);
    }
    if (fechou) {
      return Promise.resolve(null);
    }
    return new Promise<Tecla | null>((resolve) => {
      esperando = resolve;
    });
  };

  try {
    for (;;) {
      const tecla = await proximaTecla();
      if (tecla === null) {
        process.stdout.write("\n");
        return null;
      }
      if (ehCtrlC(tecla)) {
        encerrarMenu();
      }
      if (tecla.nome === "escape") {
        process.stdout.write("\n");
        return null;
      }
      if (ehEnter(tecla)) {
        process.stdout.write("\n");
        return texto.trim();
      }
      if (tecla.nome === "backspace") {
        if (texto.length > 0) {
          texto = texto.slice(0, -1);
          process.stdout.write("\b \b");
        }
        continue;
      }
      if (
        tecla.ctrl ||
        tecla.meta ||
        tecla.nome === "tab" ||
        tecla.seq.startsWith("\x1b")
      ) {
        continue;
      }
      if (tecla.seq !== "") {
        texto += tecla.seq;
        process.stdout.write(tecla.seq);
      }
    }
  } finally {
    process.stdin.off("keypress", aoTeclar);
    process.stdin.off("end", aoFechar);
    process.stdin.off("close", aoFechar);
  }
}

/** Deixa a mensagem do resultado na tela antes de voltar ao menu. */
async function pausar(
  mensagem = "Pressione Enter para voltar ao menu.",
): Promise<void> {
  process.stdout.write(`\n${mensagem} `);
  for (;;) {
    const tecla = await lerTecla();
    if (tecla === null) {
      return;
    }
    if (ehCtrlC(tecla)) {
      encerrarMenu();
    }
    if (ehEnter(tecla) || ehVoltar(tecla)) {
      process.stdout.write("\n");
      return;
    }
  }
}

/**
 * Escreve o insumo no mesmo formato legível do arquivo versionado: chaves de
 * capacidade em ordem crescente e listas curtas numa linha só. Assim, uma
 * alteração de um Aparelho rende um diff pequeno, sem reformatar o resto.
 */
export function serializarSelecao(selecao: Selecao): string {
  const lista = (ids: readonly string[]) =>
    `[${ids.map((id) => JSON.stringify(id)).join(", ")}]`;
  const linhas: string[] = ["{"];

  const hero = Object.entries(selecao.hero).sort(
    ([a], [b]) => Number(a) - Number(b),
  );
  if (hero.length === 0) {
    linhas.push('  "hero": {},');
  } else {
    linhas.push('  "hero": {');
    hero.forEach(([chave, valor], indice) => {
      const virgula = indice === hero.length - 1 ? "" : ",";
      linhas.push(
        `    ${JSON.stringify(chave)}: ${valor === null ? "null" : JSON.stringify(valor)}${virgula}`,
      );
    });
    linhas.push("  },");
  }

  const destaques = Object.entries(selecao.destaques).sort(
    ([a], [b]) => Number(a) - Number(b),
  );
  if (destaques.length === 0) {
    linhas.push('  "destaques": {},');
  } else {
    linhas.push('  "destaques": {');
    destaques.forEach(([chave, ids], indice) => {
      const virgula = indice === destaques.length - 1 ? "" : ",";
      linhas.push(`    ${JSON.stringify(chave)}: ${lista(ids)}${virgula}`);
    });
    linhas.push("  },");
  }

  linhas.push(`  "catalogo": ${lista(selecao.catalogo)}`);
  linhas.push("}");
  return `${linhas.join("\n")}\n`;
}

function gravarSelecao(caminho: string, selecao: Selecao): void {
  writeFileSync(caminho, serializarSelecao(selecao));
}

function gravarOfertas(caminho: string, ofertas: Oferta[]): void {
  writeFileSync(caminho, `${JSON.stringify(ofertas, null, 2)}\n`);
}

function selecoesIguais(a: Selecao, b: Selecao): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function aplicarSelecao(ambiente: AmbienteSelecao, proxima: Selecao): void {
  // Confirmar a tela sem mudar nada não reescreve o arquivo (nem reformata).
  if (!selecoesIguais(ambiente.selecao, proxima)) {
    gravarSelecao(CAMINHOS.selecao, proxima);
  }
  ambiente.selecao = proxima;
  delete ambiente.pendencia;
}

/** Recalcula o contexto e mantém a pendência da seleção em dia. */
function recalcularContexto(ambiente: AmbienteSelecao): void {
  const contexto = contextoDe(
    ambiente.dataset,
    ambiente.filtros,
    ambiente.ofertas,
    ambiente.analises,
  );
  ambiente.contexto = contexto;
  try {
    ambiente.selecao = validarSelecao(ambiente.selecao, contexto).selecao;
    delete ambiente.pendencia;
  } catch (causa) {
    ambiente.pendencia = causa instanceof Error ? causa.message : String(causa);
  }
}

function parsearCapacidade(valor: string): number {
  const capacidadeBtu = Number(valor);
  if (!Number.isInteger(capacidadeBtu) || capacidadeBtu <= 0) {
    throw new Error(`Capacidade inválida: ${valor}.`);
  }
  return capacidadeBtu;
}

async function editarOfertaInterativa(
  ambiente: AmbienteSelecao,
  indice: number,
): Promise<void> {
  const oferta = ambiente.ofertas[indice];
  if (oferta === undefined) {
    return;
  }
  process.stdout.write("\x1b[2J\x1b[H");
  console.log("Corrigir Oferta");
  console.log(
    "Enter mantém o valor atual; Esc cancela sem gravar. A Oferta não é criada nem removida aqui.",
  );
  console.log("");
  console.log(`${rotuloPorId(ambiente, oferta.aparelhoId)} — ${oferta.loja}`);
  const url = await perguntar("Nova URL (Enter mantém)", oferta.url);
  if (url === null) {
    console.log("Nada foi gravado.");
    return;
  }
  const loja = await perguntar("Nova loja (Enter mantém)", oferta.loja);
  if (loja === null) {
    console.log("Nada foi gravado.");
    return;
  }
  const mudancas: { url?: string; loja?: string } = {};
  if (url !== "") {
    mudancas.url = url;
  }
  if (loja !== "") {
    mudancas.loja = loja;
  }
  if (Object.keys(mudancas).length === 0) {
    console.log("Nada mudou.");
    await pausar();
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
  await pausar();
}

const SEM_CARD = "__sem-card__";

async function menuLinks(ambiente: AmbienteSelecao): Promise<void> {
  process.stdout.write("\x1b[2J\x1b[H");
  console.log("Links quebrados");
  console.log("Verifica as Ofertas e permite corrigir a URL de uma quebrada.");
  console.log("\nVerificando links...");
  const relatorio = await verificarOfertas(ambiente.ofertas, buscarLinkReal);
  console.log(`\n${renderizarRelatorioLinks(relatorio)}`);
  if (relatorio.quebradas.length === 0) {
    await pausar();
    return;
  }
  const resultado = await escolher(
    relatorio.quebradas.map((quebrada, indice) => ({
      id: `link-${indice}`,
      rotulo: rotuloPorId(ambiente, quebrada.oferta.aparelhoId),
      ajuda: `${quebrada.oferta.loja} — ${quebrada.motivo}`,
    })),
    {
      titulo: "Links quebrados — escolha o link para corrigir",
      instrucao:
        "Enter abre a Oferta; a URL e a loja atuais aparecem como referência.",
      multiplo: false,
    },
  );
  if (resultado.voltou) {
    return;
  }
  const indiceEscolhido = Number((resultado.ids[0] ?? "").replace("link-", ""));
  const alvo = relatorio.quebradas[indiceEscolhido];
  if (alvo === undefined) {
    return;
  }
  const indice = ambiente.ofertas.findIndex(
    (oferta) =>
      oferta.aparelhoId === alvo.oferta.aparelhoId &&
      oferta.url === alvo.oferta.url,
  );
  await editarOfertaInterativa(ambiente, indice);
}

async function menuHero(ambiente: AmbienteSelecao): Promise<void> {
  const capacidades = capacidadesDoHero(ambiente.selecao);
  if (capacidades.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log("Hero — nenhuma capacidade monitorada.");
    console.log(
      "O hero só reage às capacidades presentes em selecao.json (chaves de `hero`).",
    );
    await pausar();
    return;
  }
  const resultadoCapacidade = await escolher(
    capacidades.map((capacidadeBtu) => {
      const estado = heroDaCapacidade(ambiente.selecao, capacidadeBtu);
      return {
        id: String(capacidadeBtu),
        rotulo: formatarCapacidade(capacidadeBtu),
        ajuda:
          estado.aparelhoId === null
            ? "sem card"
            : rotuloPorId(ambiente, estado.aparelhoId),
      };
    }),
    {
      titulo: "Hero — escolha a capacidade",
      instrucao:
        "Cada capacidade monitorada mostra no máximo 1 Aparelho no hero.",
      multiplo: false,
    },
  );
  if (resultadoCapacidade.voltou) {
    return;
  }
  const capacidade = Number(resultadoCapacidade.ids[0]);
  if (!Number.isInteger(capacidade)) {
    return;
  }
  const elegiveis = aparelhosElegiveis(ambiente, capacidade);
  if (elegiveis.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log(`Hero — ${formatarCapacidade(capacidade)}`);
    console.log(
      "Nenhum Aparelho elegível nesta capacidade (Análise com imagem + Oferta).",
    );
    await pausar();
    return;
  }
  const atual = heroDaCapacidade(ambiente.selecao, capacidade).aparelhoId;
  const resultado = await escolher(
    [
      {
        id: SEM_CARD,
        rotulo: "Sem card",
        ajuda: "mantém a capacidade monitorada, sem Aparelho",
      },
      ...elegiveis.map((item) => ({
        id: item.id,
        rotulo: rotuloDoAparelho(item),
      })),
    ],
    {
      titulo: `Hero — ${formatarCapacidade(capacidade)}`,
      instrucao:
        "Escolha 1 Aparelho para o card; a primeira opção deixa a capacidade monitorada sem card.",
      multiplo: false,
      marcadosIniciais: [atual ?? SEM_CARD],
    },
  );
  if (resultado.voltou) {
    return;
  }
  const escolhido = resultado.ids[0];
  const aparelhoId =
    escolhido === undefined || escolhido === SEM_CARD ? null : escolhido;
  aplicarSelecao(
    ambiente,
    definirHero(ambiente.selecao, capacidade, aparelhoId, ambiente.contexto),
  );
  console.log(
    aparelhoId === null
      ? `Hero: ${formatarCapacidade(capacidade)} monitorada sem card.`
      : `Hero: ${formatarCapacidade(capacidade)} → ${rotuloPorId(
          ambiente,
          aparelhoId,
        )}.`,
  );
  await pausar();
}

async function menuDestaques(ambiente: AmbienteSelecao): Promise<void> {
  if (ambiente.filtros.btus.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log("Aparelhos em destaque — nenhuma capacidade em filtros.json.");
    console.log(
      "As capacidades dos destaques são as mesmas dos chips da home (filtros.json).",
    );
    await pausar();
    return;
  }
  const resultadoCapacidade = await escolher(
    ambiente.filtros.btus.map((capacidadeBtu) => {
      const lista = ambiente.selecao.destaques[String(capacidadeBtu)];
      return {
        id: String(capacidadeBtu),
        rotulo: formatarCapacidade(capacidadeBtu),
        ajuda:
          lista === undefined || lista.length === 0
            ? "regra automática"
            : `${lista.length} de ${LIMITE_DESTAQUES} fixos`,
      };
    }),
    {
      titulo: "Aparelhos em destaque — escolha a capacidade",
      instrucao: `A home e o Assistente mostram até ${LIMITE_DESTAQUES} Aparelhos por capacidade.`,
      multiplo: false,
    },
  );
  if (resultadoCapacidade.voltou) {
    return;
  }
  const capacidade = Number(resultadoCapacidade.ids[0]);
  if (!Number.isInteger(capacidade)) {
    return;
  }
  const elegiveis = aparelhosElegiveis(ambiente, capacidade);
  if (elegiveis.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log(`Aparelhos em destaque — ${formatarCapacidade(capacidade)}`);
    console.log(
      "Nenhum Aparelho elegível nesta capacidade (Análise com imagem + Oferta).",
    );
    await pausar();
    return;
  }
  const marcadosIniciais = ambiente.selecao.destaques[String(capacidade)] ?? [];
  const resultado = await escolher(
    elegiveis.map((item) => ({
      id: item.id,
      rotulo: rotuloDoAparelho(item),
    })),
    {
      titulo: `Aparelhos em destaque — ${formatarCapacidade(capacidade)}`,
      instrucao: `Marque até ${LIMITE_DESTAQUES} Aparelhos. Confirmar sem nenhum marcado volta a posição para a regra automática.`,
      multiplo: true,
      limite: LIMITE_DESTAQUES,
      marcadosIniciais,
    },
  );
  if (resultado.voltou) {
    return;
  }
  const ids = resultado.ids;
  try {
    aplicarSelecao(
      ambiente,
      definirDestaques(ambiente.selecao, capacidade, ids, ambiente.contexto),
    );
    console.log(
      ids.length === 0
        ? `Destaques de ${formatarCapacidade(capacidade)}: regra automática.`
        : `Destaques de ${formatarCapacidade(capacidade)} atualizados (${ids.length}/${LIMITE_DESTAQUES}).`,
    );
  } catch (causa) {
    console.error(
      `Nada foi gravado: ${causa instanceof Error ? causa.message : String(causa)}`,
    );
  }
  await pausar();
}

async function menuCatalogo(ambiente: AmbienteSelecao): Promise<void> {
  const elegiveis = aparelhosElegiveis(ambiente);
  if (elegiveis.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log("Catálogo — nenhum Aparelho elegível.");
    console.log(
      "Só entra na lista quem tem Análise publicada com imagem e ao menos uma Oferta.",
    );
    await pausar();
    return;
  }
  const resultado = await escolher(
    elegiveis.map((item) => ({
      id: item.id,
      rotulo: rotuloDoAparelho(item),
    })),
    {
      titulo: "Catálogo",
      instrucao: `Marque até ${LIMITE_CATALOGO} Aparelhos. Confirmar sem nenhum marcado volta a posição para a regra automática.`,
      multiplo: true,
      limite: LIMITE_CATALOGO,
      marcadosIniciais: ambiente.selecao.catalogo,
    },
  );
  if (resultado.voltou) {
    return;
  }
  const ids = resultado.ids;
  try {
    aplicarSelecao(
      ambiente,
      definirCatalogo(ambiente.selecao, ids, ambiente.contexto),
    );
    console.log(
      ids.length === 0
        ? "Catálogo: regra automática."
        : `Catálogo atualizado (${ids.length}/${LIMITE_CATALOGO}).`,
    );
  } catch (causa) {
    console.error(
      `Nada foi gravado: ${causa instanceof Error ? causa.message : String(causa)}`,
    );
  }
  await pausar();
}

async function menuOfertas(ambiente: AmbienteSelecao): Promise<void> {
  if (ambiente.ofertas.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log("Ofertas — nenhuma Oferta cadastrada.");
    console.log(
      "A Oferta nasce junto com a Análise em ofertas.json; este menu corrige, não cria.",
    );
    await pausar();
    return;
  }
  const resultado = await escolher(
    ambiente.ofertas.map((oferta, indice) => ({
      id: String(indice),
      rotulo: rotuloPorId(ambiente, oferta.aparelhoId),
      ajuda: `${oferta.loja} — ${oferta.url}`,
    })),
    {
      titulo: "Ofertas — escolha a Oferta para corrigir",
      instrucao:
        "Enter abre a Oferta; URL e loja atuais aparecem como referência.",
      multiplo: false,
    },
  );
  if (resultado.voltou) {
    return;
  }
  const indice = Number(resultado.ids[0]);
  if (!Number.isInteger(indice) || indice < 0) {
    return;
  }
  await editarOfertaInterativa(ambiente, indice);
}

function mensagemDaCausa(causa: unknown): string {
  return causa instanceof Error ? causa.message : String(causa);
}

/**
 * Lê todos os frontmatters das Análises do diretório para a validação local
 * depois da gravação. Só os campos escalares do contrato — `aparelhosComparados`
 * (lista) fica de fora e continua sendo validado pelo build.
 */
function frontmattersDoDiretorio(diretorio: string): AnaliseFrontmatter[] {
  return readdirSync(diretorio)
    .filter((nome) => nome.endsWith(".mdx"))
    .map((nome) => {
      const dados = lerFrontmatter(readFileSync(join(diretorio, nome), "utf8"));
      const frontmatter: AnaliseFrontmatter = {
        aparelhoId: dados.aparelhoId ?? "",
        slug: dados.slug ?? "",
        titulo: dados.titulo ?? "",
        descricao: dados.descricao ?? "",
        data: dados.data ?? "",
      };
      if (dados.imagem !== undefined) {
        frontmatter.imagem = dados.imagem;
      }
      if (dados.imagemAlt !== undefined) {
        frontmatter.imagemAlt = dados.imagemAlt;
      }
      if (dados.imagemFoco !== undefined) {
        frontmatter.imagemFoco = dados.imagemFoco;
      }
      return frontmatter;
    });
}

/** Os campos que o wizard sabe corrigir depois de uma validação que falhou. */
const CAMPOS_CORRIGIVEIS = [
  ["slug", "Slug da URL (minúsculo, com hífens)"],
  ["titulo", "Título da Análise (H1)"],
  ["descricao", "Descrição (meta description)"],
  ["imagem", "Arquivo da imagem de abertura (ex.: abertura.webp)"],
  ["imagemAlt", "Texto alternativo da abertura"],
  ["data", "Data de publicação (YYYY-MM-DD)"],
] as const;

interface OpcoesNovaAnalise {
  /** A pasta do dossiê, quando vem por argumento (caminho explícito). */
  pasta?: string;
  /** Override da pasta padrão `local/` do repositório (usado nos testes). */
  pastaLocal?: string;
  /** O link de afiliado, quando vem por argumento. */
  url?: string;
  /** A loja informada por argumento. */
  loja?: string;
  /** `true` não pergunta nada: exige tudo preenchido e grava ao validar. */
  sim?: boolean;
}

/**
 * O que o wizard mostra e pergunta. Nos testes, as respostas entram por aqui —
 * nenhuma tecla é lida e nenhuma pasta do repositório é tocada.
 */
export interface DiarioWizard {
  /** Pergunta um valor; `null` é cancelamento (Esc). */
  perguntar(mensagem: string, atual?: string): Promise<string | null>;
  /** Pausa com Enter (briefing → agente → dossiê/corpo). */
  pausar(mensagem: string): Promise<void>;
  /** Mostra um erro de validação (a mensagem já diz o que fazer). */
  avisar(mensagem: string): void;
  /** Mostra o progresso: o Aparelho detectado e o campo que falta. */
  informar(mensagem: string): void;
}

/** O resultado de preparar o pacote, antes de qualquer escrita. */
export type PreparoDaAnalise =
  | {
      tipo: "pronto";
      /** A pasta do dossiê já resolvida (origem das imagens). */
      pasta: string;
      /** `true` quando a pasta de trabalho é a `local/` do repositório. */
      pastaLocal: boolean;
      pacote: PacoteAnalise;
      conflitos: string[];
      ofertas: Oferta[];
    }
  | { tipo: "cancelado" }
  | { tipo: "erro"; mensagem: string };

/** Cancela o wizard sem gravar (Esc ou Enter na pergunta de valor). */
class CanceladoWizard extends Error {
  constructor() {
    super("cancelado");
  }
}

/**
 * Nova Análise (ticket 124), a parte que só lê e valida: pasta do dossiê,
 * Aparelho detectado, link/loja/data, campos que faltam e montagem do pacote.
 * Não grava nada e não faz rede; qualquer erro volta como mensagem e qualquer
 * cancelamento é um resultado. A escrita fica com o wizard.
 */
export async function prepararNovaAnalise(
  ambiente: AmbienteSelecao,
  opcoes: OpcoesNovaAnalise,
  diario: DiarioWizard,
): Promise<PreparoDaAnalise> {
  try {
    return await conduzirNovaAnalise(ambiente, opcoes, diario);
  } catch (causa) {
    if (causa instanceof CanceladoWizard) {
      return { tipo: "cancelado" };
    }
    return { tipo: "erro", mensagem: mensagemDaCausa(causa) };
  }
}

async function conduzirNovaAnalise(
  ambiente: AmbienteSelecao,
  opcoes: OpcoesNovaAnalise,
  diario: DiarioWizard,
): Promise<PreparoDaAnalise> {
  /** Pergunta um valor; com `--sim` não pergunta — o valor tem de existir. */
  const pedir = async (pergunta: string, atual?: string): Promise<string> => {
    if (opcoes.sim === true) {
      if (atual === undefined || atual === "") {
        throw new Error(
          `--sim não pergunta nada: falta um valor para "${pergunta}" no dossiê ou nos argumentos.`,
        );
      }
      return atual;
    }
    const resposta = await diario.perguntar(pergunta, atual);
    if (resposta === null) {
      throw new CanceladoWizard();
    }
    return resposta;
  };

  const pastaPadrao = resolve(
    opcoes.pastaLocal ?? join(REPO_DIR, PASTA_TRABALHO_LOCAL),
  );
  const pasta =
    opcoes.pasta === undefined ? pastaPadrao : resolve(opcoes.pasta);
  const pastaLocal = pasta === pastaPadrao;
  garantirPastaTrabalho(pasta, { gitkeep: pastaLocal });

  let linkDetectado: { url: string; loja: string } | undefined;

  if (!temDossieECorpo(pasta)) {
    if (opcoes.sim === true) {
      throw new Error(
        `--sim não pergunta nada e o briefing ainda não foi gerado: crie ${ARQUIVO_DOSSIE} e ${ARQUIVO_CORPO} em ${pasta} antes de rodar com --sim.`,
      );
    }
    const respostaLinks = (
      await pedir(
        "Links do produto para a pesquisa (um ou mais, separados por vírgula ou ponto e vírgula; com ou sem https://)",
      )
    ).trim();
    if (respostaLinks === "") {
      throw new Error(
        "Informe ao menos um link do produto para o script gravar o briefing.",
      );
    }
    const links = separarLinks(respostaLinks);
    if (opcoes.url === undefined) {
      // O link de afiliado costuma ser diferente do link da loja do mesmo
      // produto (ticket 162): perguntado à parte. Enter reusa um link de
      // afiliado reconhecido entre os links do produto (o comportamento
      // antigo); sem nenhum reconhecido, avisa e pergunta de novo.
      const reconhecido = reconhecerLinkDeAfiliado(links);
      let respostaAfiliado = "";
      for (;;) {
        respostaAfiliado = (
          await pedir(
            "Link de afiliado (Mercado Livre ou Amazon; costuma ser diferente do link da loja; com ou sem https://; Enter usa um reconhecido nos links do produto)",
            reconhecido === undefined ? undefined : reconhecido.url,
          )
        ).trim();
        if (respostaAfiliado !== "" || reconhecido !== undefined) {
          break;
        }
        diario.avisar(
          "Nenhum link de afiliado do Mercado Livre ou da Amazon foi reconhecido nos links do produto; informe o link de afiliado.",
        );
      }
      if (respostaAfiliado === "") {
        const escolhido = reconhecido;
        if (escolhido === undefined) {
          throw new Error(
            "Informe o link de afiliado (Mercado Livre ou Amazon) para o script criar a Oferta.",
          );
        }
        linkDetectado = escolhido;
        diario.informar(
          `Link de afiliado reconhecido nos links do produto: ${escolhido.loja} — ${escolhido.url}`,
        );
      } else {
        const sugestao = lojaPorUrl(respostaAfiliado) ?? "";
        const respostaLoja = (
          await pedir(
            "Loja (Mercado Livre ou Amazon)",
            sugestao === "" ? undefined : sugestao,
          )
        ).trim();
        const loja = respostaLoja === "" ? sugestao : respostaLoja;
        linkDetectado = validarLink({ url: respostaAfiliado, loja });
      }
    }
    const caminhoBriefing = gravarBriefing(
      pasta,
      montarBriefing({
        links,
        data: hojeIso(),
        pasta,
        linkAfiliado: linkDetectado,
      }),
    );
    diario.informar(`Briefing gravado: ${caminhoBriefing}`);
    diario.informar(
      `Peça ao agente no chat para ler ${ARQUIVO_BRIEFING}, identificar o Aparelho e o \`aparelhoId\` (pnpm aparelho:buscar), buscar a ficha técnica e gerar ${ARQUIVO_DOSSIE} e ${ARQUIVO_CORPO} em ${pasta}. O script não chama LLM/API nem acessa a rede.`,
    );
    await diario.pausar(
      `Pressione Enter quando ${ARQUIVO_DOSSIE} e ${ARQUIVO_CORPO} estiverem prontos em ${pasta}.`,
    );
  }

  const lido = lerDossieDaPasta(pasta);
  const dossie: Record<string, unknown> =
    lido.dossie !== null &&
    typeof lido.dossie === "object" &&
    !Array.isArray(lido.dossie)
      ? { ...(lido.dossie as Record<string, unknown>) }
      : {};

  const aparelhoIdInicial =
    typeof dossie.aparelhoId === "string" ? dossie.aparelhoId.trim() : "";
  const aparelho = ambiente.dataset.find(
    (item) => item.id === aparelhoIdInicial,
  );
  if (aparelho === undefined) {
    throw new Error(
      aparelhoIdInicial === ""
        ? 'Dossiê: `aparelhoId` está vazio. Encontre o id com pnpm aparelho:buscar "<marca ou modelo>" e preencha o dossie.json.'
        : `Dossiê: o Aparelho ${aparelhoIdInicial} não existe na base publicada. Rode pnpm build ou confira o id com pnpm aparelho:buscar.`,
    );
  }
  diario.informar(`Aparelho: ${rotuloDoAparelho(aparelho)} (${aparelho.id})`);

  let url: string;
  let loja: string | undefined;
  if (opcoes.url !== undefined) {
    url = opcoes.url;
    const sugestaoDeLoja = normalizarLoja(opcoes.loja) ?? lojaPorUrl(url) ?? "";
    const respostaLoja = (
      await pedir("Loja (Mercado Livre ou Amazon)", sugestaoDeLoja)
    ).trim();
    loja = respostaLoja === "" ? sugestaoDeLoja : respostaLoja;
    const validado = validarLink({ url, loja });
    url = validado.url;
    loja = validado.loja;
  } else if (linkDetectado !== undefined) {
    const validado = validarLink(linkDetectado);
    url = validado.url;
    loja = validado.loja;
  } else {
    url = (
      await pedir(
        "Link de afiliado (Mercado Livre ou Amazon, com ou sem https://)",
      )
    ).trim();
    const sugestaoDeLoja = normalizarLoja(opcoes.loja) ?? lojaPorUrl(url) ?? "";
    const respostaLoja = (
      await pedir("Loja (Mercado Livre ou Amazon)", sugestaoDeLoja)
    ).trim();
    loja = respostaLoja === "" ? sugestaoDeLoja : respostaLoja;
    const validado = validarLink({ url, loja });
    url = validado.url;
    loja = validado.loja;
  }

  const dataNoDossie =
    typeof dossie.data === "string" ? dossie.data.trim() : "";
  const respostaData = (
    await pedir(
      "Data de publicação (YYYY-MM-DD)",
      dataNoDossie === "" ? hojeIso() : dataNoDossie,
    )
  ).trim();
  dossie.data = respostaData === "" ? dataNoDossie || hojeIso() : respostaData;

  // Os campos que faltam no dossiê são perguntados um a um, na ordem do
  // frontmatter. Esc cancela sem gravar nada.
  for (const [chave, rotulo] of CAMPOS_CORRIGIVEIS) {
    const atual =
      typeof dossie[chave] === "string" ? String(dossie[chave]).trim() : "";
    if (atual !== "") {
      continue;
    }
    diario.informar(`Falta \`${chave}\` no dossie.json.`);
    dossie[chave] = await pedir(rotulo);
  }

  const analisesPublicadas = lerAnalisesDiretorio(CAMINHOS.analises);
  const contexto = {
    aparelhos: ambiente.dataset,
    slugsExistentes: readdirSync(CAMINHOS.analises)
      .filter((nome) => nome.endsWith(".mdx"))
      .map((nome) => nome.replace(/\.mdx$/, "")),
    titulosExistentes: analisesPublicadas
      .filter((analise) => (analise.titulo ?? "").trim() !== "")
      .map((analise) => ({
        slug: analise.slug,
        titulo: analise.titulo ?? "",
      })),
    aparelhosComAnalise: new Set(
      ambiente.analises.map((analise) => analise.aparelhoId),
    ),
    aparelhosComOferta: new Set(
      ambiente.ofertas.map((oferta) => oferta.aparelhoId),
    ),
    arquivos: new Set(lido.arquivos),
  };

  // Em erro, nada é gravado e o wizard oferece corrigir um campo, mantendo as
  // respostas já lidas. `--sim` não pergunta: o erro volta como resultado.
  let pacotePrevio: PacoteAnalise | undefined;
  let tentativas = 0;
  while (pacotePrevio === undefined) {
    tentativas += 1;
    try {
      pacotePrevio = construirPacote(
        dossie,
        lido.corpo,
        { url, loja },
        contexto,
        { permitirAusentes: true },
      );
    } catch (causa) {
      diario.avisar(mensagemDaCausa(causa));
      if (opcoes.sim === true || tentativas >= 5) {
        return { tipo: "erro", mensagem: "" };
      }
      const campo = (
        await pedir(
          "Corrigir um campo? Digite slug, titulo, descricao, imagem, imagemAlt, data ou link — Enter cancela",
        )
      ).trim();
      if (campo === "") {
        return { tipo: "cancelado" };
      }
      if (campo === "link") {
        const valor = (
          await pedir(
            "Novo link de afiliado (Mercado Livre ou Amazon, com ou sem https://)",
            url,
          )
        ).trim();
        if (valor === "") {
          return { tipo: "cancelado" };
        }
        url = valor;
        continue;
      }
      const rotulo = CAMPOS_CORRIGIVEIS.find(([nome]) => nome === campo)?.[1];
      if (rotulo === undefined) {
        throw new Error(
          `Campo desconhecido: ${campo}. Corrija o dossiê e rode de novo.`,
        );
      }
      dossie[campo] = await pedir(`Novo valor de ${rotulo}`);
    }
  }

  // Checklist de imagens (ticket 152): uma por vez, abertura primeiro; se
  // presente segue, se ausente espera arquivo + Enter, `p` pula só figura do
  // corpo (a abertura é obrigatória).
  const aberturaArquivo = pacotePrevio.dossie.imagem;
  const ordenadas = [
    ...pacotePrevio.dossie.imagens.filter(
      (imagem) => imagem.arquivo === aberturaArquivo,
    ),
    ...pacotePrevio.dossie.imagens.filter(
      (imagem) => imagem.arquivo !== aberturaArquivo,
    ),
  ];
  const pular = new Set<string>();
  for (const [indice, imagem] of ordenadas.entries()) {
    const posicao = indice + 1;
    const total = ordenadas.length;
    const ehAbertura = imagem.arquivo === aberturaArquivo;
    const presente = existsSync(join(pasta, imagem.arquivo));
    diario.informar(
      [
        `Checklist de imagens — ${posicao}/${total}`,
        `  arquivo: ${imagem.arquivo}`,
        `  seção: ${imagem.secao}`,
        `  descrição: ${imagem.alt}`,
        ...(imagem.legenda === undefined
          ? []
          : [`  legenda: ${imagem.legenda}`]),
        `  prompt: ${imagem.prompt}`,
        presente ? "  presente na pasta — segue." : "  ausente na pasta.",
      ].join("\n"),
    );
    if (presente) {
      continue;
    }
    if (opcoes.sim === true) {
      throw new Error(
        ehAbertura
          ? `Checklist: falta a imagem de abertura ${imagem.arquivo} em ${pasta}. A abertura é obrigatória.`
          : `Checklist: falta a imagem ${imagem.arquivo} em ${pasta}. Coloque o arquivo na pasta e rode de novo.`,
      );
    }
    for (;;) {
      if (ehAbertura) {
        const resposta = await diario.perguntar(
          `Coloque ${imagem.arquivo} em ${pasta} e pressione Enter (a abertura é obrigatória e não pode ser pulada)`,
        );
        if (resposta === null) {
          throw new CanceladoWizard();
        }
        if (existsSync(join(pasta, imagem.arquivo))) {
          break;
        }
        diario.avisar(
          resposta.trim().toLowerCase() === "p"
            ? `A abertura ${imagem.arquivo} é obrigatória e não pode ser pulada.`
            : `Ainda falta ${imagem.arquivo} em ${pasta}. Coloque o arquivo e pressione Enter.`,
        );
      } else {
        const resposta = await diario.perguntar(
          `Coloque ${imagem.arquivo} em ${pasta} e pressione Enter, ou digite p para pular esta figura`,
        );
        if (resposta === null) {
          throw new CanceladoWizard();
        }
        if (resposta.trim().toLowerCase() === "p") {
          pular.add(imagem.arquivo);
          diario.informar(
            `Figura pulada: ${imagem.arquivo} sai do corpo (figura, marcador e import) e não é copiada.`,
          );
          break;
        }
        if (existsSync(join(pasta, imagem.arquivo))) {
          break;
        }
        diario.avisar(
          `Ainda falta ${imagem.arquivo} em ${pasta}. Coloque o arquivo e pressione Enter, ou digite p para pular esta figura.`,
        );
      }
    }
  }

  const contextoFinal = {
    ...contexto,
    arquivos: new Set(listarArquivosDaPasta(pasta)),
  };
  const pacote = construirPacote(
    dossie,
    lido.corpo,
    { url, loja },
    contextoFinal,
    { pular },
  );
  for (const aviso of pacote.avisos) {
    diario.avisar(aviso);
  }

  return {
    tipo: "pronto",
    pasta,
    pastaLocal,
    pacote,
    conflitos: conflitosDeImagens(pacote),
    ofertas: ofertasComNovaOferta(ambiente.ofertas, pacote.oferta),
  };
}

/**
 * Interpreta a confirmação de apagar os arquivos de `local/`: só `s`/`sim`
 * apaga; Enter, Esc (`null`) ou qualquer outra resposta mantêm (padrão não).
 */
export function respostaDeLimpeza(resposta: string | null): boolean {
  return resposta !== null && /^s(im)?$/i.test(resposta.trim());
}

/**
 * A pergunta final de limpeza da Nova Análise (ticket 152/161): só pergunta na
 * pasta padrão e só apaga com `s`/`sim`; Enter, `n` ou Esc mantêm os arquivos.
 * `s` remove o conteúdo de trabalho (inclusive imagens e subpastas) e preserva
 * o `.gitkeep`. Devolve o que foi removido para o chamador mostrar.
 */
export async function oferecerLimpezaDaPastaTrabalho(entrada: {
  pasta: string;
  pastaLocal: boolean;
  sim?: boolean;
  perguntar: (mensagem: string) => Promise<string | null>;
  informar?: (mensagem: string) => void;
}): Promise<{ perguntou: boolean; removidos: string[] }> {
  if (!entrada.pastaLocal || entrada.sim === true) {
    return { perguntou: false, removidos: [] };
  }
  const limpeza = await entrada.perguntar(
    "Apagar os arquivos de local/ agora? Digite s e Enter para apagar; Enter sem texto mantém (o .gitkeep fica)",
  );
  if (!respostaDeLimpeza(limpeza)) {
    entrada.informar?.("Arquivos de local/ mantidos.");
    return { perguntou: true, removidos: [] };
  }
  const removidos = limparPastaDeTrabalho(entrada.pasta);
  entrada.informar?.(
    removidos.length === 0
      ? "Nada para apagar em local/."
      : `Arquivos de local/ apagados: ${removidos.join(", ")} (.gitkeep mantido).`,
  );
  return { perguntou: true, removidos };
}

/**
 * O ramo pós-gravação do menu Nova Análise (ticket 161): oferece apagar os
 * arquivos de trabalho de `local/` (só na pasta padrão e fora do `--sim`) e,
 * quando o wizard está interativo, pergunta se o Aparelho entra numa vitrine
 * agora. Extraído do menu para o teste de regressão cobrir o ramo real, sem
 * terminal nem gravar no site.
 */
export async function finalizarNovaAnalise(entrada: {
  pasta: string;
  pastaLocal: boolean;
  sim?: boolean;
  perguntar: (mensagem: string) => Promise<string | null>;
  informar: (mensagem: string) => void;
  abrirVitrine?: (escolha: "h" | "d" | "c") => Promise<void>;
}): Promise<{
  limpeza: { perguntou: boolean; removidos: string[] };
  vitrine: "h" | "d" | "c" | null;
}> {
  const limpeza = await oferecerLimpezaDaPastaTrabalho({
    pasta: entrada.pasta,
    pastaLocal: entrada.pastaLocal,
    sim: entrada.sim,
    perguntar: entrada.perguntar,
    informar: entrada.informar,
  });
  if (entrada.sim === true) {
    entrada.informar(
      "Coloque numa vitrine depois com: pnpm selecao (Hero, Aparelhos em destaque ou Catálogo).",
    );
    return { limpeza, vitrine: null };
  }
  const resposta = await entrada.perguntar(
    "Colocar numa vitrine agora? h = hero · d = Aparelhos em destaque · c = catálogo · Enter pula",
  );
  const escolha = (resposta ?? "").trim().toLowerCase();
  if (escolha === "h" || escolha === "d" || escolha === "c") {
    await entrada.abrirVitrine?.(escolha);
    return { limpeza, vitrine: escolha };
  }
  entrada.informar("Vitrine não alterada.");
  return { limpeza, vitrine: null };
}

/** O que a resposta S/N do passo final do Excluir Análise faz. */
export type RespostaPastaImagens = "apagar" | "manter" | "invalida";

/**
 * Lê a resposta S/N do passo final do Excluir Análise: `s`/`sim` apaga a
 * pasta de imagens, `n`/`não`/Enter mantém e qualquer outra resposta é
 * inválida (o menu pergunta de novo).
 */
export function interpretarRespostaDePastaDeImagens(
  resposta: string,
): RespostaPastaImagens {
  const texto = resposta.trim().toLowerCase();
  if (texto === "" || /^n(ão|ao)?$/.test(texto)) {
    return "manter";
  }
  if (/^s(im)?$/.test(texto)) {
    return "apagar";
  }
  return "invalida";
}

/** O que o wizard lê do resultado do `runBuild`; o teste injeta só isto. */
export interface ResumoDoBuild {
  versao: { hash: string; contagemLinhas: number | null };
  anomalias: readonly unknown[];
  excecoes: readonly unknown[];
  vinculos: readonly unknown[];
  aparelhos: readonly unknown[];
  relatorio: string;
  revisao: ContagensDaRevisao;
}

export interface OpcoesAtualizacaoBase {
  /** Raiz do repositório; nos testes, um diretório temporário. */
  repoDir?: string;
  /** `runBuild` injetável para o teste não rodar o pipeline de verdade. */
  executarBuild?: (dados: {
    dataDir: string;
    source: string;
    obtidoEm: string;
  }) => ResumoDoBuild;
  /** Lê `git status --porcelain`; `null` faz cair na lista fixa. */
  lerStatusGit?: () => string | null;
  /** Data de hoje (YYYY-MM-DD) do default; injetável nos testes. */
  hoje?: () => string;
  /** Diretório pessoal usado em `~/`; injetável nos testes. */
  casa?: string;
}

export type ResultadoAtualizacaoBase =
  | {
      tipo: "concluido";
      arquivoRaw: string;
      relatorio: string;
      versaoHash: string;
      arquivos: string[];
    }
  | { tipo: "cancelado" }
  | { tipo: "erro"; mensagem: string };

function lerStatusGitPadrao(repoDir: string): string | null {
  try {
    return execFileSync("git", ["status", "--porcelain"], {
      cwd: repoDir,
      encoding: "utf8",
    });
  } catch {
    return null;
  }
}

function ehSim(resposta: string): boolean {
  return /^s(im)?$/i.test(resposta.trim());
}

/**
 * Atualização da base de aparelhos (ticket 158): o wizard que orienta a nova
 * exportação do INMETRO, sem substituir nenhum contrato. O pipeline grava o
 * snapshot em data/raw/, roda o build e gera o relatório; o wizard só pergunta,
 * valida, imprime os comandos git sugeridos e lembra do PR. Não faz rede, não
 * edita a camada curada e não executa git add/commit/push.
 */
export async function executarAtualizacaoBase(
  diario: DiarioWizard,
  opcoes: OpcoesAtualizacaoBase = {},
): Promise<ResultadoAtualizacaoBase> {
  try {
    return await conduzirAtualizacaoBase(diario, opcoes);
  } catch (causa) {
    if (causa instanceof CanceladoWizard) {
      return { tipo: "cancelado" };
    }
    return { tipo: "erro", mensagem: mensagemDaCausa(causa) };
  }
}

async function conduzirAtualizacaoBase(
  diario: DiarioWizard,
  opcoes: OpcoesAtualizacaoBase,
): Promise<ResultadoAtualizacaoBase> {
  const repoDir = opcoes.repoDir ?? REPO_DIR;
  const rawDir = join(repoDir, "data/raw");
  const casa = opcoes.casa ?? homedir();
  const hoje = opcoes.hoje ?? (() => new Date().toISOString().slice(0, 10));
  const executarBuild =
    opcoes.executarBuild ??
    ((dados: { dataDir: string; source: string; obtidoEm: string }) =>
      runBuild(dados));
  const lerStatusGit =
    opcoes.lerStatusGit ?? (() => lerStatusGitPadrao(repoDir));

  const pedirCsv = async (): Promise<string> => {
    for (;;) {
      const resposta = await diario.perguntar(
        "Caminho do CSV da nova exportação do INMETRO (absoluto, ~/… ou relativo à raiz do repositório; deixe em branco para listar data/raw/)",
      );
      if (resposta === null) {
        throw new CanceladoWizard();
      }
      let entrada = resposta.trim();
      if (entrada === "") {
        const existentes = existsSync(rawDir)
          ? readdirSync(rawDir)
              .filter((nome) => temExtensaoCsv(nome))
              .sort()
          : [];
        if (existentes.length === 0) {
          diario.avisar(
            "Nenhum CSV em data/raw/. Informe o caminho de um arquivo .csv.",
          );
          continue;
        }
        diario.informar(
          `CSVs em data/raw/:\n${existentes.map((nome) => `  - ${nome}`).join("\n")}`,
        );
        const escolha = await diario.perguntar(
          "Nome do CSV em data/raw/ ou outro caminho (deixe em branco para voltar)",
        );
        if (escolha === null) {
          throw new CanceladoWizard();
        }
        entrada = escolha.trim();
        if (entrada === "") {
          continue;
        }
      }
      if (!temExtensaoCsv(entrada)) {
        diario.avisar(`O arquivo precisa terminar em .csv: ${entrada}.`);
        continue;
      }
      const caminho = resolverCaminhoCsv(
        entrada,
        rawDir,
        repoDir,
        casa,
        existsSync,
      );
      if (!existsSync(caminho) || !statSync(caminho).isFile()) {
        diario.avisar(`Arquivo não encontrado: ${entrada}.`);
        continue;
      }
      const invalido = nomeInvalidoEmRaw(caminho, rawDir);
      if (invalido !== null) {
        diario.avisar(mensagemNomeInvalidoEmRaw(invalido));
        continue;
      }
      return caminho;
    }
  };

  const pedirData = async (caminhoCsv: string): Promise<string> => {
    const sugerida = extrairDataDoNome(caminhoCsv) ?? hoje();
    for (;;) {
      const resposta = await diario.perguntar(
        "Data de obtenção (YYYY-MM-DD)",
        sugerida,
      );
      if (resposta === null) {
        throw new CanceladoWizard();
      }
      const texto = resposta.trim() === "" ? sugerida : resposta;
      const data = validarDataIso(texto);
      if (data === null) {
        diario.avisar(
          `Data inválida: "${resposta.trim()}". Use o formato YYYY-MM-DD com uma data real.`,
        );
        continue;
      }
      return data;
    }
  };

  let escolhaDestino: { csv: string; obtidoEm: string } | undefined;
  while (escolhaDestino === undefined) {
    const csv = await pedirCsv();
    const obtidoEm = await pedirData(csv);
    const destinoRelativo = `data/raw/${nomeArquivoRaw(obtidoEm)}`;
    diario.informar(`Destino: ${destinoRelativo}`);
    let confirmado = false;
    for (;;) {
      const resposta = await diario.perguntar(
        "Confirmar destino? [s] Sim · [n] Voltar",
      );
      if (resposta === null) {
        throw new CanceladoWizard();
      }
      const texto = resposta.trim().toLowerCase();
      if (ehSim(texto)) {
        confirmado = true;
        break;
      }
      if (texto === "n" || texto === "nao" || texto === "não" || texto === "") {
        break;
      }
      diario.avisar(
        "Responda s para confirmar ou n para voltar ao caminho do CSV.",
      );
    }
    if (confirmado) {
      escolhaDestino = { csv, obtidoEm };
    }
  }
  const { csv, obtidoEm } = escolhaDestino;
  const destinoRelativo = `data/raw/${nomeArquivoRaw(obtidoEm)}`;

  let resultado: ResumoDoBuild;
  try {
    resultado = executarBuild({
      dataDir: join(repoDir, "data"),
      source: csv,
      obtidoEm,
    });
  } catch (causa) {
    return { tipo: "erro", mensagem: mensagemDaCausa(causa) };
  }

  diario.informar(
    [
      "Build concluído.",
      `Versão da tabela ${resultado.versao.hash.slice(0, 12)} — ${resultado.versao.contagemLinhas ?? 0} Linhas da tabela`,
      `${resultado.anomalias.length} Anomalias`,
      `${resultado.excecoes.length} Exceções manuais`,
      `${resultado.vinculos.length} Vínculos confirmados`,
      `${resultado.aparelhos.length} Aparelhos na base servida`,
    ].join("\n"),
  );

  const relatorio = relative(repoDir, resultado.relatorio).replaceAll(
    "\\",
    "/",
  );
  diario.informar(
    [
      `Relatório gerado em ${relatorio}`,
      linhaResumoDaRevisao(resultado.revisao),
    ].join("\n"),
  );
  for (;;) {
    const resposta = await diario.perguntar(
      "Já revisou o relatório? Digite s para continuar; Esc cancela",
    );
    if (resposta === null) {
      throw new CanceladoWizard();
    }
    if (ehSim(resposta)) {
      break;
    }
    diario.avisar(
      "Digite s para confirmar que revisou o relatório (Esc cancela).",
    );
  }

  diario.informar(
    [
      "Exceções manuais e Vínculos confirmados são opcionais (camada curada). Se precisar, edite à mão e rode a atualização de novo:",
      `  data/excecoes-manuais.jsonl — use a versão ${resultado.versao.hash}`,
      "  data/vinculos-confirmados.jsonl",
    ].join("\n"),
  );

  const status = lerStatusGit();
  const arquivos: string[] =
    status === null
      ? [destinoRelativo, "data/build/", "reports/", ...ARQUIVOS_CURADOS]
      : filtrarArquivosDoStatusGit(status);
  if (arquivos.length === 0) {
    diario.informar(
      "Nenhum arquivo relevante mudou desde o último commit. Nada a sugerir no git.",
    );
  } else {
    const comandos = montarComandosGit(arquivos, obtidoEm);
    diario.informar(
      [
        "Arquivos alterados:",
        ...arquivos.map((arquivo) => `  ${arquivo}`),
        "",
        "Comandos sugeridos (não executados):",
        `  ${comandos.add}`,
        `  ${comandos.commit}`,
      ].join("\n"),
    );
  }

  diario.informar(
    [
      "Próximos passos:",
      "  1. Abra um PR para main com os arquivos acima.",
      "  2. O CI detecta o CSV novo em data/raw/ e anexa o Relatório de revisão ao PR.",
      "  3. Após o merge, o publish.yml regenera o site e publica no Cloudflare Pages.",
    ].join("\n"),
  );

  return {
    tipo: "concluido",
    arquivoRaw: destinoRelativo,
    relatorio,
    versaoHash: resultado.versao.hash,
    arquivos,
  };
}

/**
 * Atualizar base de aparelhos (.csv): o wizard completo. Pergunta o CSV e a
 * data de obtenção, confirma o destino em data/raw/, roda o build pelo
 * pipeline, mostra o Relatório de revisão, exige a confirmação de revisão e
 * imprime os comandos git sugeridos sem executá-los. Termina com o lembrete
 * de PR e merge (ADR-0004).
 */
async function menuAtualizarBase(): Promise<void> {
  process.stdout.write("\x1b[2J\x1b[H");
  console.log("Atualizar base de aparelhos (.csv)");
  console.log(
    "Guia a atualização da base: CSV do INMETRO → snapshot em data/raw/ → build → Relatório de revisão. Nada é commitado nem publicado.",
  );
  console.log("");

  const resultado = await executarAtualizacaoBase({
    perguntar,
    pausar: (mensagem) => pausar(mensagem),
    avisar: (mensagem) => console.error(mensagem),
    informar: (mensagem) => console.log(mensagem),
  });

  if (resultado.tipo === "cancelado") {
    console.log(
      "Atualização interrompida. Nada foi commitado; se o build chegou a rodar, data/raw/, data/build/ e reports/ já foram gravados — desfaça com git restore/git clean se não quiser mantê-los.",
    );
    return;
  }
  if (resultado.tipo === "erro") {
    console.error(resultado.mensagem);
    await pausar();
    return;
  }
  await pausar();
}

/**
 * Nova Análise (tickets 124 e 152): o wizard completo. Usa `local/` por
 * padrão (ou a pasta explícita), grava o briefing, pausa para o agente gerar
 * `dossie.json` e `corpo.md`, valida, conduz a checklist de imagens, mostra o
 * resumo, grava com confirmação explícita, valida e pergunta se pode apagar os
 * arquivos de `local/`. O texto da prosa vem do dossiê: o script não chama
 * LLM/API, não faz rede e não inventa texto, preço, dado nem imagem.
 */
async function menuNovaAnalise(
  ambiente: AmbienteSelecao,
  opcoes: OpcoesNovaAnalise = {},
): Promise<void> {
  process.stdout.write("\x1b[2J\x1b[H");
  console.log("Nova Análise");
  console.log(
    `Cria a Análise em ${PASTA_TRABALHO_LOCAL}/ (ou na pasta explícita): briefing, dossiê, checklist de imagens, MDX, imagens e Oferta. Nada é gravado antes da confirmação.`,
  );
  console.log("");

  const resultado = await prepararNovaAnalise(ambiente, opcoes, {
    perguntar,
    pausar: (mensagem) => pausar(mensagem),
    avisar: (mensagem) => console.error(mensagem),
    informar: (mensagem) => console.log(mensagem),
  });

  if (resultado.tipo === "cancelado") {
    console.log("Nada foi gravado.");
    return;
  }
  if (resultado.tipo === "erro") {
    if (resultado.mensagem !== "") {
      console.error(resultado.mensagem);
    }
    console.log("Nada foi gravado.");
    await pausar();
    return;
  }

  const { pacote, conflitos, ofertas, pasta, pastaLocal } = resultado;
  console.log("");
  console.log(resumirPacote(pacote, conflitos));
  console.log("");

  if (opcoes.sim !== true) {
    const confirmacao = await perguntar(
      "Gravar agora? Digite s para gravar; Enter cancela",
    );
    if (confirmacao === null || !/^s(im)?$/i.test(confirmacao.trim())) {
      console.log("Nada foi gravado.");
      return;
    }
  }

  let gravacao: ReturnType<typeof gravarPacote>;
  try {
    gravacao = gravarPacote({
      pacote,
      pasta,
      sobrescrever: conflitos.length > 0,
    });
  } catch (causa) {
    console.error(`Nada foi gravado: ${mensagemDaCausa(causa)}`);
    await pausar();
    return;
  }
  gravarOfertas(CAMINHOS.ofertas, ofertas);

  // A porta final continua o build: a validação local só evita o erro óbvio.
  let validacao: string;
  try {
    const frontmatters = frontmattersDoDiretorio(CAMINHOS.analises);
    validarAnalises(frontmatters);
    validarOfertas(ofertas, new Set(ambiente.dataset.map((item) => item.id)));
    validacao = `${frontmatters.length} Análise(s) e ${ofertas.length} Oferta(s) passaram no contrato local.`;
  } catch (causa) {
    validacao = `ATENÇÃO: a validação local falhou depois da gravação: ${mensagemDaCausa(causa)}`;
  }

  ambiente.ofertas = ofertas;
  ambiente.analises.push({
    aparelhoId: pacote.frontmatter.aparelhoId,
    imagem: pacote.frontmatter.imagem,
    titulo: pacote.frontmatter.titulo,
    slug: pacote.frontmatter.slug,
  });
  recalcularContexto(ambiente);

  console.log("");
  console.log(`Análise criada: ${pacote.caminhoMdx}`);
  console.log(
    `Imagens copiadas (${gravacao.imagens.length}) para src/${pacote.caminhoImagens}/`,
  );
  console.log(
    `Oferta acrescentada em ofertas.json: ${pacote.oferta.loja} — ${pacote.oferta.url}`,
  );
  console.log(validacao);
  console.log(LEMBRETE_DE_CHECKS);

  await finalizarNovaAnalise({
    pasta,
    pastaLocal,
    sim: opcoes.sim,
    perguntar: (mensagem) => perguntar(mensagem),
    informar: (mensagem) => console.log(mensagem),
    abrirVitrine: async (escolha) => {
      if (escolha === "h") {
        await menuHero(ambiente);
      } else if (escolha === "d") {
        await menuDestaques(ambiente);
      } else {
        await menuCatalogo(ambiente);
      }
    },
  });
}

/** As posições de `selecao.json` que apontam para o Aparelho, para o aviso. */
function posicoesNaSelecao(selecao: Selecao, aparelhoId: string): string[] {
  const posicoes: string[] = [];
  for (const [chave, valor] of Object.entries(selecao.hero)) {
    if (valor === aparelhoId) {
      posicoes.push(`hero em ${formatarCapacidade(Number(chave))}`);
    }
  }
  for (const [chave, ids] of Object.entries(selecao.destaques)) {
    if (ids.includes(aparelhoId)) {
      posicoes.push(`destaques em ${formatarCapacidade(Number(chave))}`);
    }
  }
  if (selecao.catalogo.includes(aparelhoId)) {
    posicoes.push("catálogo");
  }
  return posicoes;
}

/**
 * `true` quando outra Análise importa imagens da mesma pasta. Nesse caso a
 * pasta fica no disco: apagá-la quebraria a outra Análise.
 */
function pastaCompartilhada(pasta: string, slug: string): boolean {
  const pastaDasImagens = pasta.replace(/^src\//, "");
  return readdirSync(CAMINHOS.analises)
    .filter((nome) => nome.endsWith(".mdx") && nome !== `${slug}.mdx`)
    .some((nome) =>
      readFileSync(join(CAMINHOS.analises, nome), "utf8").includes(
        `${pastaDasImagens}/`,
      ),
    );
}

/**
 * Excluir Análise: tira o MDX, a Oferta do Aparelho e as posições da seleção e,
 * no passo final, pergunta S/N se apaga a pasta de imagens (quando são só
 * dela). A confirmação exige o slug digitado — é a única operação do menu que
 * apaga conteúdo versionado.
 */
async function menuExcluirAnalise(ambiente: AmbienteSelecao): Promise<void> {
  if (ambiente.analises.length === 0) {
    process.stdout.write("\x1b[2J\x1b[H");
    console.log("Excluir Análise — nenhuma Análise publicada.");
    console.log("Nada para excluir: src/content/analises/ está vazio.");
    await pausar();
    return;
  }
  const resultado = await escolher(
    ambiente.analises.map((analise, indice) => ({
      id: String(indice),
      rotulo: analise.titulo ?? rotuloPorId(ambiente, analise.aparelhoId),
      ajuda: `${analise.slug ?? "sem slug"} — ${rotuloPorId(
        ambiente,
        analise.aparelhoId,
      )}`,
    })),
    {
      titulo: "Excluir Análise — escolha a Análise",
      instrucao:
        "Enter abre a confirmação; nada é apagado antes de digitar o slug.",
      multiplo: false,
    },
  );
  if (resultado.voltou) {
    return;
  }
  const indice = Number(resultado.ids[0]);
  const analise = ambiente.analises[indice];
  if (analise === undefined) {
    return;
  }
  const slug = analise.slug?.trim() ?? "";

  process.stdout.write("\x1b[2J\x1b[H");
  console.log("Excluir Análise");
  console.log(
    "Remove o MDX e a Oferta do Aparelho; no fim pergunta se apaga a pasta de imagens. Não commita e não publica.",
  );
  console.log("");
  if (slug === "") {
    console.error(
      "A Análise não tem `slug` no frontmatter: sem o nome do MDX, nada foi removido.",
    );
    await pausar();
    return;
  }
  const aparelhoId = analise.aparelhoId;
  const pasta = pastaDeImagensDaAnalise(analise.imagem);
  const compartilhada = pasta !== undefined && pastaCompartilhada(pasta, slug);
  const ofertas = ambiente.ofertas.filter(
    (oferta) => oferta.aparelhoId === aparelhoId,
  );
  const posicoes = posicoesNaSelecao(ambiente.selecao, aparelhoId);

  console.log(`Análise: ${analise.titulo ?? slug} (${slug})`);
  console.log(`  remove  src/content/analises/${slug}.mdx`);
  console.log(
    pasta === undefined
      ? "  mantém  nenhuma pasta de imagens no frontmatter"
      : compartilhada
        ? `  mantém  ${pasta}/ — outra Análise usa essas imagens`
        : `  pergunta no fim se apaga  ${pasta}/`,
  );
  console.log(
    ofertas.length === 0
      ? "  remove  nenhuma Oferta do Aparelho"
      : `  remove  ${ofertas.length} Oferta(s): ${ofertas
          .map((oferta) => oferta.loja)
          .join(", ")}`,
  );
  console.log(
    posicoes.length === 0
      ? "  limpa   selecao.json: nenhuma posição aponta para o Aparelho"
      : `  limpa   selecao.json: ${posicoes.join("; ")}`,
  );
  console.log(
    "\nA exclusão não tem desfazer no script: o git é a única recuperação.",
  );

  const confirmacao = await perguntar(
    `Digite o slug (${slug}) para confirmar; Enter cancela`,
  );
  if (confirmacao === null || confirmacao !== slug) {
    console.log("Nada foi removido.");
    await pausar();
    return;
  }

  let exclusao: ReturnType<typeof excluirArquivosDaAnalise>;
  try {
    exclusao = excluirArquivosDaAnalise({ slug });
  } catch (causa) {
    console.error(`Nada foi removido: ${mensagemDaCausa(causa)}`);
    await pausar();
    return;
  }

  const ofertasRestantes = ambiente.ofertas.filter(
    (oferta) => oferta.aparelhoId !== aparelhoId,
  );
  gravarOfertas(CAMINHOS.ofertas, ofertasRestantes);
  ambiente.ofertas = ofertasRestantes;
  ambiente.analises = ambiente.analises.filter((outra) => outra !== analise);
  const selecaoAnterior = ambiente.selecao;
  ambiente.selecao = selecaoSemAparelho(selecaoAnterior, aparelhoId);
  recalcularContexto(ambiente);
  if (!selecoesIguais(selecaoAnterior, ambiente.selecao)) {
    gravarSelecao(CAMINHOS.selecao, ambiente.selecao);
  }

  console.log("");
  console.log(`Análise removida: ${exclusao.mdx}`);
  console.log(
    ofertas.length === 0
      ? "ofertas.json: sem Oferta do Aparelho para remover."
      : `ofertas.json: ${ofertas.length} Oferta(s) removida(s).`,
  );

  // Passo final: a pasta de imagens só sai se a resposta for S.
  if (pasta === undefined) {
    console.log(
      "Pasta de imagens mantida: o frontmatter não aponta uma pasta no formato analises/<pasta>/<arquivo>.",
    );
  } else if (compartilhada) {
    console.log(
      `Pasta de imagens mantida: ${pasta}/ — outra Análise usa essas imagens.`,
    );
  } else {
    const total = listarArquivosDaPasta(resolve(SITE_DIR, pasta)).length;
    if (total === 0) {
      console.log(`Pasta de imagens não encontrada: ${pasta}/.`);
    } else {
      let decisao: "apagar" | "manter" | undefined;
      while (decisao === undefined) {
        const resposta = await perguntar(
          `Excluir a pasta de imagens ${pasta}/ (${total} arquivo(s))? Digite s (sim) ou n (não)`,
        );
        const lida =
          resposta === null
            ? "manter"
            : interpretarRespostaDePastaDeImagens(resposta);
        if (lida === "invalida") {
          console.log("Responda s para excluir a pasta ou n para mantê-la.");
          continue;
        }
        decisao = lida;
      }
      if (decisao === "apagar") {
        try {
          const removida = excluirPastaDeImagensDaAnalise({
            pastaDeImagens: pasta,
          });
          console.log(
            `Imagens removidas: ${removida.pastaDeImagens}/ (${removida.imagensRemovidas} arquivo(s)).`,
          );
        } catch (causa) {
          console.error(`Pasta de imagens mantida: ${mensagemDaCausa(causa)}`);
        }
      } else {
        console.log("Pasta de imagens mantida.");
      }
    }
  }
  if (ambiente.pendencia !== undefined) {
    console.log(`ATENÇÃO — seleção: ${ambiente.pendencia}`);
  }
  console.log(LEMBRETE_DE_CHECKS);
  await pausar();
}

async function menuInterativo(): Promise<void> {
  if (process.stdin.isTTY !== true) {
    console.log(
      "O menu interativo precisa de um terminal (TTY). Use um subcomando: pnpm selecao listar, verificar-links, definir-hero, definir-destaques, definir-catalogo, editar-oferta ou nova-analise.",
    );
    process.exitCode = 1;
    return;
  }
  let ambiente = lerAmbiente();
  prepararTeclado();
  try {
    for (;;) {
      const resultado = await escolher(OPCOES_PRINCIPAIS, {
        titulo: "Seleção de vitrines — escolha a ferramenta",
        instrucao:
          "O menu principal escolhe uma ferramenta por vez; as telas de seleção aceitam mais de um Aparelho.",
        multiplo: false,
        rotuloVoltar: "sai",
        observacao: ambiente.pendencia,
      });
      if (resultado.voltou) {
        break;
      }
      const opcao = resultado.ids[0];
      if (opcao === "0") {
        break;
      }
      if (opcao === "1") {
        await menuLinks(ambiente);
      } else if (opcao === "2") {
        await menuHero(ambiente);
      } else if (opcao === "3") {
        await menuDestaques(ambiente);
      } else if (opcao === "4") {
        await menuCatalogo(ambiente);
      } else if (opcao === "5") {
        await menuOfertas(ambiente);
      } else if (opcao === "6") {
        await menuNovaAnalise(ambiente);
      } else if (opcao === "7") {
        await menuExcluirAnalise(ambiente);
      } else if (opcao === "8") {
        await menuAtualizarBase();
        // O build pode ter trocado a Versão da tabela; as outras ferramentas
        // do menu precisam ler o dataset novo.
        ambiente = lerAmbiente();
      }
    }
  } finally {
    restaurarTeclado();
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
  ambiente: AmbienteSelecao,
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
      aplicarSelecao(
        ambiente,
        definirHero(
          ambiente.selecao,
          capacidade,
          aparelhoId,
          ambiente.contexto,
        ),
      );
      console.log(`Hero de ${formatarCapacidade(capacidade)} atualizado.`);
      break;
    }
    case "definir-destaques": {
      const capacidade = parsearCapacidade(resto[0] ?? "");
      const ids = resto.slice(1).filter((valor) => valor !== "--auto");
      aplicarSelecao(
        ambiente,
        definirDestaques(ambiente.selecao, capacidade, ids, ambiente.contexto),
      );
      console.log(
        `Destaques de ${formatarCapacidade(capacidade)}: ${
          ids.length === 0 ? "regra automática" : `${ids.length} fixo(s)`
        }.`,
      );
      break;
    }
    case "definir-catalogo": {
      const ids = resto.filter((valor) => valor !== "--auto");
      aplicarSelecao(
        ambiente,
        definirCatalogo(ambiente.selecao, ids, ambiente.contexto),
      );
      console.log(
        `Catálogo: ${ids.length === 0 ? "regra automática" : `${ids.length} fixo(s)`}.`,
      );
      break;
    }
    case "nova-analise": {
      const pasta = resto[0];
      if (pasta === undefined) {
        throw new Error("nova-analise: informe o caminho da pasta do dossiê.");
      }
      const sim = resto.includes("--sim");
      if (!sim && process.stdin.isTTY !== true) {
        throw new Error(
          "nova-analise: sem terminal o wizard não pergunta; acrescente --sim para confirmar e gravar o pacote já validado.",
        );
      }
      await menuNovaAnalise(ambiente, {
        pasta: resolve(pasta),
        url: lerFlag(resto, "--url"),
        loja: lerFlag(resto, "--loja"),
        sim,
      });
      return;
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
        `Comando desconhecido: ${comando ?? "(vazio)"}. Use listar, verificar-links, definir-hero, definir-destaques, definir-catalogo, editar-oferta ou nova-analise.`,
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
