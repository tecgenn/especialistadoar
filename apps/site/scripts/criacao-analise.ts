import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ARQUIVO_BRIEFING,
  ARQUIVO_CORPO,
  ARQUIVO_DOSSIE,
  type PacoteAnalise,
} from "../src/lib/criacao-analise.ts";

/**
 * O serviço da **Nova Análise** (ticket 124): o I/O do caminho dossiê → MDX +
 * imagens. As regras ficam no módulo puro `src/lib/criacao-analise.ts` e o
 * wizard em `scripts/selecao.ts`; aqui só se lê a pasta do dossiê (que pode
 * estar fora do repositório) e se grava o pacote numa raiz de site injetada —
 * `apps/site` em produção, um diretório temporário nos testes.
 */

/** A raiz de `apps/site`, relativa a este arquivo. */
export const SITE_DIR = fileURLToPath(new URL("../", import.meta.url));

export interface DossieLido {
  /** O `dossie.json` já parseado (ainda não validado). */
  dossie: unknown;
  /** O `corpo.md` cru, com os placeholders. */
  corpo: string;
  /** Os arquivos da pasta, com caminho relativo e separador `/`. */
  arquivos: string[];
}

/** Os arquivos de uma pasta, recursivamente, com caminho relativo em `/`. */
function listarArquivos(pasta: string): string[] {
  return readdirSync(pasta, { recursive: true, withFileTypes: true })
    .filter((entrada) => entrada.isFile())
    .map((entrada) =>
      relative(pasta, join(entrada.parentPath, entrada.name))
        .split(sep)
        .join("/"),
    )
    .sort();
}

function pastaExiste(pasta: string): boolean {
  return existsSync(pasta) && statSync(pasta).isDirectory();
}

/** Os arquivos da pasta do dossiê, com caminho relativo em `/`. */
export function listarArquivosDaPasta(pasta: string): string[] {
  return pastaExiste(pasta) ? listarArquivos(pasta) : [];
}

/**
 * Garante a pasta de trabalho do fluxo `local/` (ticket 152). Na pasta padrão
 * do repositório, mantém o `.gitkeep` versionado; numa pasta explícita, não
 * cria arquivo nenhum além da pasta.
 */
export function garantirPastaTrabalho(
  pasta: string,
  opcoes: { gitkeep?: boolean } = {},
): void {
  mkdirSync(pasta, { recursive: true });
  if (opcoes.gitkeep === true) {
    const gitkeep = join(pasta, ".gitkeep");
    if (!existsSync(gitkeep)) {
      writeFileSync(gitkeep, "");
    }
  }
}

/** `true` quando `dossie.json` e `corpo.md` já estão na pasta (pula briefing). */
export function temDossieECorpo(pasta: string): boolean {
  return (
    pastaExiste(pasta) &&
    existsSync(join(pasta, ARQUIVO_DOSSIE)) &&
    existsSync(join(pasta, ARQUIVO_CORPO))
  );
}

/** Grava o `briefing.md` na pasta de trabalho e devolve o caminho absoluto. */
export function gravarBriefing(pasta: string, conteudo: string): string {
  const caminho = join(pasta, ARQUIVO_BRIEFING);
  writeFileSync(caminho, conteudo, "utf8");
  return caminho;
}

/**
 * Apaga os arquivos de trabalho de `local/` (ticket 152), preservando o
 * `.gitkeep` versionado. Devolve o nome dos itens removidos do topo da pasta.
 */
export function limparPastaDeTrabalho(pasta: string): string[] {
  if (!pastaExiste(pasta)) {
    return [];
  }
  const removidos: string[] = [];
  for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
    if (entrada.name === ".gitkeep") {
      continue;
    }
    rmSync(join(pasta, entrada.name), { recursive: true, force: true });
    removidos.push(entrada.name);
  }
  return removidos.sort();
}

/**
 * Lê `dossie.json` e `corpo.md` da pasta e lista os arquivos disponíveis. A
 * pasta não precisa estar dentro do repositório e não é copiada para o site:
 * só o MDX, as imagens escolhidas e a Oferta são publicados.
 */
export function lerDossieDaPasta(pasta: string): DossieLido {
  if (!pastaExiste(pasta)) {
    throw new Error(
      `A pasta do dossiê não existe: ${pasta}. Informe o caminho da pasta que tem ${ARQUIVO_DOSSIE}, ${ARQUIVO_CORPO} e as imagens .webp.`,
    );
  }
  const caminhoDossie = join(pasta, ARQUIVO_DOSSIE);
  if (!existsSync(caminhoDossie)) {
    throw new Error(
      `Falta o ${ARQUIVO_DOSSIE} em ${pasta}. Ele guarda aparelhoId, slug, titulo, descricao, data, imagem e a lista \`imagens\` — veja docs/templates/dossie.json.template.`,
    );
  }
  let dossie: unknown;
  try {
    dossie = JSON.parse(readFileSync(caminhoDossie, "utf8")) as unknown;
  } catch (causa) {
    throw new Error(
      `${ARQUIVO_DOSSIE} não é um JSON válido: ${
        causa instanceof Error ? causa.message : String(causa)
      }. Corrija o arquivo (sem comentários e sem vírgula sobrando) e tente de novo.`,
    );
  }
  const caminhoCorpo = join(pasta, ARQUIVO_CORPO);
  if (!existsSync(caminhoCorpo)) {
    throw new Error(
      `Falta o ${ARQUIVO_CORPO} em ${pasta}. Ele guarda a prosa da Análise, com os placeholders {{imagem:arquivo.webp}}.`,
    );
  }
  return {
    dossie,
    corpo: readFileSync(caminhoCorpo, "utf8"),
    arquivos: listarArquivos(pasta),
  };
}

/** A pasta de destino das imagens do pacote, relativa a `apps/site`. */
export function pastaDasImagens(pacote: PacoteAnalise): string {
  return join("src", pacote.caminhoImagens);
}

/** Quais imagens do pacote já existem no destino (seriam sobrescritas). */
export function conflitosDeImagens(
  pacote: PacoteAnalise,
  raizSite: string = SITE_DIR,
): string[] {
  return pacote.copias
    .filter((copia) =>
      existsSync(join(raizSite, pastaDasImagens(pacote), copia.destino)),
    )
    .map((copia) => copia.destino);
}

export interface Gravacao {
  /** Caminho absoluto do MDX criado. */
  mdx: string;
  /** Caminhos absolutos das imagens copiadas, byte a byte. */
  imagens: string[];
}

/**
 * Grava o pacote: copia as imagens (sem alterar os bytes — já são WebP), cria o
 * MDX e nunca sobrescreve imagem existente sem `sobrescrever: true`. O MDX não
 * sobrescreve nada: o slug único já foi validado, e um arquivo teimoso ali é
 * erro, não permissão.
 */
export function gravarPacote(entrada: {
  pacote: PacoteAnalise;
  /** A pasta do dossiê, origem das imagens. */
  pasta: string;
  /** A raiz do site que recebe o pacote. */
  raizSite?: string;
  /** `true` permite sobrescrever imagens que já existem. */
  sobrescrever?: boolean;
}): Gravacao {
  const raizSite = entrada.raizSite ?? SITE_DIR;
  const { pacote } = entrada;

  const mdx = resolve(raizSite, pacote.caminhoMdx);
  if (existsSync(mdx)) {
    throw new Error(
      `Já existe um arquivo em ${pacote.caminhoMdx}. Nada foi gravado: apague-o ou escolha outro slug.`,
    );
  }

  const conflitos = conflitosDeImagens(pacote, raizSite);
  if (conflitos.length > 0 && entrada.sobrescrever !== true) {
    throw new Error(
      `Estas imagens já existem em ${pacote.caminhoImagens}/: ${conflitos.join(
        ", ",
      )}. Nada foi gravado: confirme a sobrescrita ou remova os arquivos.`,
    );
  }

  const dirImagens = resolve(raizSite, pastaDasImagens(pacote));
  mkdirSync(dirImagens, { recursive: true });
  const imagens = pacote.copias.map((copia) => {
    const destino = join(dirImagens, copia.destino);
    copyFileSync(join(entrada.pasta, copia.origem), destino);
    return destino;
  });

  mkdirSync(join(mdx, ".."), { recursive: true });
  writeFileSync(mdx, pacote.mdx, "utf8");
  return { mdx, imagens };
}

/** O que a exclusão de uma Análise removeu do disco. */
export interface ExclusaoAnalise {
  /** O MDX removido, relativo à raiz do site. */
  mdx: string;
  /** A pasta de imagens removida, relativa à raiz do site. */
  pastaDeImagens?: string;
  /** Quantos arquivos havia na pasta de imagens. */
  imagensRemovidas: number;
}

/** Confere o caminho da pasta de imagens contra a raiz permitida. */
function conferirPastaDeImagens(pastaDeImagens: string): string {
  const pasta = pastaDeImagens.replaceAll("\\", "/");
  const prefixo = "src/assets/analises/";
  if (
    !pasta.startsWith(prefixo) ||
    pasta.slice(prefixo.length) === "" ||
    pasta.includes("..")
  ) {
    throw new Error(
      `Pasta de imagens fora de src/assets/analises/: ${pastaDeImagens}. Nada foi removido.`,
    );
  }
  return pasta;
}

/** O que a remoção só da pasta de imagens fez no disco. */
export interface ExclusaoPastaImagens {
  /** A pasta removida, relativa à raiz do site; ausente se não existia. */
  pastaDeImagens?: string;
  /** Quantos arquivos havia na pasta de imagens. */
  imagensRemovidas: number;
}

/**
 * Remove só a pasta de imagens de uma Análise, para o passo final do menu
 * perguntar antes de apagar. O caminho é conferido contra a raiz das imagens
 * de Análise para a exclusão não alcançar nada fora dela; uma pasta inexistente
 * não é erro (nada foi removido).
 */
export function excluirPastaDeImagensDaAnalise(entrada: {
  /** Pasta de imagens relativa a `apps/site` (ex.: `src/assets/analises/<pasta>`). */
  pastaDeImagens: string;
  /** A raiz do site; nos testes, um diretório temporário. */
  raizSite?: string;
}): ExclusaoPastaImagens {
  const raizSite = entrada.raizSite ?? SITE_DIR;
  const pasta = conferirPastaDeImagens(entrada.pastaDeImagens);
  const absoluta = resolve(raizSite, pasta);
  if (!existsSync(absoluta)) {
    return { imagensRemovidas: 0 };
  }
  const imagensRemovidas = listarArquivos(absoluta).length;
  rmSync(absoluta, { recursive: true, force: true });
  return { pastaDeImagens: pasta, imagensRemovidas };
}

/**
 * Remove os arquivos de uma Análise: o MDX e, quando informada, a pasta de
 * imagens dela. A pasta só é apagada quando o chamador a informa (derivada do
 * frontmatter e livre de referência em outra Análise); o caminho é conferido
 * contra a raiz das imagens de Análise para a exclusão não alcançar nada fora
 * dela. Devolve o que foi removido; um MDX ausente é erro, para a exclusão não
 * passar em silêncio.
 */
export function excluirArquivosDaAnalise(entrada: {
  slug: string;
  /** Pasta de imagens relativa a `apps/site` (ex.: `src/assets/analises/<pasta>`). */
  pastaDeImagens?: string;
  /** A raiz do site; nos testes, um diretório temporário. */
  raizSite?: string;
}): ExclusaoAnalise {
  const raizSite = entrada.raizSite ?? SITE_DIR;
  const mdx = `src/content/analises/${entrada.slug}.mdx`;
  if (!existsSync(resolve(raizSite, mdx))) {
    throw new Error(
      `A Análise ${entrada.slug} não existe em ${mdx}. Nada foi removido.`,
    );
  }

  const resultado: ExclusaoAnalise = { mdx, imagensRemovidas: 0 };
  const pasta =
    entrada.pastaDeImagens === undefined
      ? undefined
      : conferirPastaDeImagens(entrada.pastaDeImagens);

  // O MDX sai primeiro: se a pasta de imagens falhar, sobra lixo recuperável em
  // vez de um MDX apontando para imagens que já não existem.
  unlinkSync(resolve(raizSite, mdx));
  if (pasta !== undefined) {
    const removida = excluirPastaDeImagensDaAnalise({
      pastaDeImagens: pasta,
      raizSite,
    });
    resultado.pastaDeImagens = removida.pastaDeImagens;
    resultado.imagensRemovidas = removida.imagensRemovidas;
  }
  return resultado;
}

/** A data de hoje no fuso local, no formato `YYYY-MM-DD`. */
export function hojeIso(agora: Date = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
