import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from "node:path";
import { PADRAO_NOME_RAW } from "@especialista-do-ar/pipeline";

/**
 * Regras puras da **Atualização da base de aparelhos** (tickets 158 e 159): o
 * que o wizard do `pnpm selecao` valida e mostra antes e depois de rodar o
 * pipeline. Nada aqui lê arquivo, executa build ou toca no git — isso fica no
 * script. O padrão canônico de nome vem do próprio pipeline
 * (`PADRAO_NOME_RAW`), que continua sendo quem grava o snapshot e recusa
 * sobrescrita.
 */

/** Os arquivos da camada curada que também podem mudar com a base. */
export const ARQUIVOS_CURADOS = [
  "data/excecoes-manuais.jsonl",
  "data/vinculos-confirmados.jsonl",
  "data/marcas-catalogo.jsonl",
] as const;

const PREFIXOS_DO_BUILD = ["data/raw/", "data/build/", "reports/"] as const;

function ehDataReal(ano: number, mes: number, dia: number): boolean {
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return false;
  }
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

function montarIso(
  ano: string | undefined,
  mes: string | undefined,
  dia: string | undefined,
): string | null {
  if (ano === undefined || mes === undefined || dia === undefined) {
    return null;
  }
  const numeroAno = Number(ano);
  const numeroMes = Number(mes);
  const numeroDia = Number(dia);
  if (!ehDataReal(numeroAno, numeroMes, numeroDia)) {
    return null;
  }
  return `${String(numeroAno).padStart(4, "0")}-${String(numeroMes).padStart(2, "0")}-${String(numeroDia).padStart(2, "0")}`;
}

/** `YYYY-MM-DD` válido (formato e data real), ou `null`. */
export function validarDataIso(valor: string): string | null {
  const encontrado = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());
  if (encontrado === null) {
    return null;
  }
  return montarIso(encontrado[1], encontrado[2], encontrado[3]);
}

/**
 * Data de obtenção sugerida a partir do nome do arquivo: primeiro
 * `YYYY-MM-DD`, depois `DD-MM-YYYY` (formato brasileiro). Só devolve data
 * real; sem data válida, `null`.
 */
export function extrairDataDoNome(nome: string): string | null {
  const arquivo = basename(nome);
  const iso = /(?:^|\D)(\d{4})-(\d{2})-(\d{2})(?:\D|$)/.exec(arquivo);
  if (iso !== null) {
    const data = montarIso(iso[1], iso[2], iso[3]);
    if (data !== null) {
      return data;
    }
  }
  const brasileira = /(?:^|\D)(\d{2})-(\d{2})-(\d{4})(?:\D|$)/.exec(arquivo);
  if (brasileira !== null) {
    return montarIso(brasileira[3], brasileira[2], brasileira[1]);
  }
  return null;
}

/** `true` quando o caminho termina em `.csv`, sem diferença de caixa. */
export function temExtensaoCsv(caminho: string): boolean {
  return caminho.toLowerCase().endsWith(".csv");
}

/** Expande `~` e `~/...` para o diretório pessoal; os demais caminhos ficam iguais. */
export function expandirCaminho(entrada: string, casa: string): string {
  const texto = entrada.trim();
  if (texto === "~") {
    return casa;
  }
  if (texto.startsWith("~/") || texto.startsWith("~\\")) {
    return join(casa, texto.slice(2));
  }
  return texto;
}

/**
 * Caminho resolvido a partir do que o usuário digitou: nome solto existente em
 * data/raw/ vira o arquivo da pasta; os demais caminhos são absolutos ou
 * relativos à raiz do repositório.
 */
export function resolverCaminhoCsv(
  entrada: string,
  rawDir: string,
  repoDir: string,
  casa: string,
  existe: (caminho: string) => boolean,
): string {
  const expandido = expandirCaminho(entrada, casa);
  const solto =
    !expandido.startsWith("/") &&
    !/^[a-zA-Z]:[\\/]/.test(expandido) &&
    !expandido.includes("/") &&
    !expandido.includes("\\");
  if (solto) {
    const emRaw = join(rawDir, expandido);
    if (existe(emRaw)) {
      return resolve(emRaw);
    }
  }
  const absoluto =
    expandido.startsWith("/") || /^[a-zA-Z]:[\\/]/.test(expandido);
  return absoluto ? resolve(expandido) : resolve(repoDir, expandido);
}

/**
 * Quando o arquivo está em qualquer ponto dentro de data/raw/ sem ser o
 * canônico `inmetro-export-YYYY-MM-DD.csv` direto na pasta, devolve o caminho
 * relativo a data/raw/; senão, `null`. O wizard recusa esse caso em vez de
 * apagar ou renomear o arquivo do usuário (ticket 159: vale para subpastas).
 */
export function nomeInvalidoEmRaw(
  caminho: string,
  rawDir: string,
): string | null {
  const resolvido = resolve(caminho);
  const base = resolve(rawDir);
  const relativo = relative(base, resolvido).replaceAll("\\", "/");
  if (relativo === "" || relativo.startsWith("..") || isAbsolute(relativo)) {
    return null;
  }
  if (
    dirname(resolvido) === base &&
    PADRAO_NOME_RAW.test(basename(resolvido))
  ) {
    return null;
  }
  return relativo;
}

export function mensagemNomeInvalidoEmRaw(nome: string): string {
  return `O pipeline grava o snapshot como data/raw/inmetro-export-YYYY-MM-DD.csv. Mova "${nome}" para fora de data/raw/ e rode de novo, ou renomeie-o para inmetro-export-YYYY-MM-DD.csv.`;
}

function caminhoDaEntradaPorcelain(linha: string): string | null {
  if (linha.length < 4) {
    return null;
  }
  let caminho = linha.slice(3);
  const seta = caminho.indexOf(" -> ");
  if (seta >= 0) {
    caminho = caminho.slice(seta + 4);
  }
  if (caminho.startsWith('"') && caminho.endsWith('"')) {
    caminho = caminho.slice(1, -1);
  }
  return caminho === "" ? null : caminho;
}

function arquivoRelevante(caminho: string): boolean {
  if ((ARQUIVOS_CURADOS as readonly string[]).includes(caminho)) {
    return true;
  }
  return PREFIXOS_DO_BUILD.some((prefixo) => caminho.startsWith(prefixo));
}

/**
 * Lê a saída de `git status --porcelain` e devolve só os caminhos que a
 * atualização da base pode mudar: `data/raw/`, `data/build/`, `reports/` e os
 * três arquivos curados. Caminhos comuns do resto do repositório ficam fora.
 */
export function filtrarArquivosDoStatusGit(status: string): string[] {
  const caminhos: string[] = [];
  for (const linha of status.split(/\r?\n/)) {
    if (linha.trim() === "") {
      continue;
    }
    const caminho = caminhoDaEntradaPorcelain(linha);
    if (caminho === null) {
      continue;
    }
    const normalizado = caminho.replace(/\\/g, "/");
    if (arquivoRelevante(normalizado) && !caminhos.includes(normalizado)) {
      caminhos.push(normalizado);
    }
  }
  return caminhos;
}

export interface ComandosGitSugeridos {
  mensagem: string;
  add: string;
  commit: string;
}

/** Monta os comandos que o usuário roda à mão; o wizard nunca os executa. */
export function montarComandosGit(
  arquivos: readonly string[],
  obtidoEm: string,
): ComandosGitSugeridos {
  const mensagem = `Update INMETRO base to ${obtidoEm} export`;
  return {
    mensagem,
    add: `git add ${arquivos.join(" ")}`,
    commit: `git commit -m "${mensagem}"`,
  };
}

export interface ContagensDaRevisao {
  novos: readonly unknown[];
  alterados: readonly unknown[];
  ausentes: readonly unknown[];
  anomaliasNovas: readonly unknown[];
  vinculosSugeridos: readonly unknown[];
}

/** Linha compacta com os mesmos números da tabela `## Resumo` do relatório. */
export function linhaResumoDaRevisao(revisao: ContagensDaRevisao): string {
  return `Novos: ${revisao.novos.length} · Alterados: ${revisao.alterados.length} · Ausentes: ${revisao.ausentes.length} · Anomalias novas: ${revisao.anomaliasNovas.length} · Vínculos sugeridos: ${revisao.vinculosSugeridos.length}`;
}
