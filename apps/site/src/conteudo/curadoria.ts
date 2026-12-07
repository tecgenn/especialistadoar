/**
 * Glue da curadoria no build do site: lê `curadoria.json` e devolve o insumo
 * ainda não validado — a validação fica no módulo puro de `src/lib/curadoria.ts`,
 * que recebe o contexto da base, das Análises e das Ofertas.
 *
 * `CURADORIA_JSON` é a seam que deixa o teste de build apontar para uma fixture
 * sem tocar no insumo publicado. Em produção o caminho é
 * `apps/site/curadoria.json` — a curadoria continua **site-only**.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** O caminho do insumo nesta execução (produção ou fixture de teste). */
export function caminhoDaCuradoria(): string {
  return process.env.CURADORIA_JSON ?? join(process.cwd(), "curadoria.json");
}

/** Lê o JSON cru; a validação de schema/contexto é do módulo puro. */
export function lerCuradoria(): unknown {
  const caminho = caminhoDaCuradoria();
  let conteudo: string;
  try {
    conteudo = readFileSync(caminho, "utf8");
  } catch (causa) {
    throw new Error(
      `Curadoria: não foi possível ler ${caminho}: ${
        causa instanceof Error ? causa.message : String(causa)
      }`,
    );
  }
  try {
    return JSON.parse(conteudo) as unknown;
  } catch (causa) {
    throw new Error(
      `Curadoria: ${caminho} não é um JSON válido: ${
        causa instanceof Error ? causa.message : String(causa)
      }`,
    );
  }
}
