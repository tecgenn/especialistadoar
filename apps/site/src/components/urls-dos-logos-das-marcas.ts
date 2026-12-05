/**
 * URLs dos SVGs oficiais das marcas, resolvidas pelo Vite uma vez só (ticket
 * 114). Mesmo padrão de `urls-dos-logos.ts` (lojas): o componente lê o mapa e
 * não repete a lista de arquivos.
 */
import type { ChaveMarca } from "../lib/marcas.ts";

const ARQUIVOS = import.meta.glob<string>("../assets/marcas/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

function urlDaMarca(chave: ChaveMarca): string {
  const caminho = `../assets/marcas/${chave}-codigo.svg`;
  const url = ARQUIVOS[caminho];
  if (url === undefined) {
    throw new Error(`SVG da marca ausente: ${caminho}`);
  }
  return url;
}

export const URL_DOS_LOGOS_DAS_MARCAS: Record<ChaveMarca, string> = {
  daikin: urlDaMarca("daikin"),
  elgin: urlDaMarca("elgin"),
  gree: urlDaMarca("gree"),
  hisense: urlDaMarca("hisense"),
  lg: urlDaMarca("lg"),
  midea: urlDaMarca("midea"),
  samsung: urlDaMarca("samsung"),
  tcl: urlDaMarca("tcl"),
};
