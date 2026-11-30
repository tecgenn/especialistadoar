import type { ImageMetadata } from "astro";

/**
 * As imagens de abertura das Análises vivem em `src/assets`; o frontmatter
 * aponta o caminho relativo a essa pasta. O glob resolve o arquivo (e as
 * larguras) uma vez no build e serve as três leituras da mesma imagem real:
 * o índice, o destaque da home e o `og:image` da própria Análise (ticket 86).
 */
const IMAGENS = import.meta.glob<ImageMetadata>(
  "../assets/**/*.{avif,jpeg,jpg,png,webp}",
  { eager: true, import: "default" },
);

export function imagemDaAnalise(
  caminho: string | undefined,
): ImageMetadata | undefined {
  if (caminho === undefined) {
    return undefined;
  }
  return IMAGENS[`../assets/${caminho}`];
}
