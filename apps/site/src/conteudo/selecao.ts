/**
 * Glue da seleção no build do site: lê `selecao.json` e devolve o insumo
 * ainda não validado — a validação fica no módulo puro de `src/lib/selecao.ts`,
 * que recebe o contexto da base, das Análises e das Ofertas.
 *
 * `SELECAO_JSON` é a seam que deixa o teste de build apontar para uma fixture
 * sem tocar no insumo publicado. Em produção o caminho é
 * `apps/site/selecao.json` — a seleção continua **site-only**.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** O caminho do insumo nesta execução (produção ou fixture de teste). */
export function caminhoDaSelecao(): string {
  return process.env.SELECAO_JSON ?? join(process.cwd(), "selecao.json");
}

/** Lê o JSON cru; a validação de schema/contexto é do módulo puro. */
export function lerSelecao(): unknown {
  const caminho = caminhoDaSelecao();
  let conteudo: string;
  try {
    conteudo = readFileSync(caminho, "utf8");
  } catch (causa) {
    throw new Error(
      `Seleção: não foi possível ler ${caminho}: ${
        causa instanceof Error ? causa.message : String(causa)
      }`,
    );
  }
  try {
    return JSON.parse(conteudo) as unknown;
  } catch (causa) {
    throw new Error(
      `Seleção: ${caminho} não é um JSON válido: ${
        causa instanceof Error ? causa.message : String(causa)
      }`,
    );
  }
}
