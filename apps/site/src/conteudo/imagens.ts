import type { ImageMetadata } from "astro";
import arquivoImagemPadraoDoCartao from "../assets/cartoes/ar-condicionado-padrao.webp";

/**
 * As imagens de abertura das Análises vivem em `src/assets`; o frontmatter
 * aponta o caminho relativo a essa pasta. O glob resolve o arquivo (e as
 * larguras) uma vez no build. A foto real continua sendo a abertura da própria
 * Análise e o `og:image` (ticket 86); todos os cartões usam a imagem padrão de
 * `imagemPadraoDoCartao` (tickets 148 e 149).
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

/**
 * A imagem padrão dos cartões (ticket 148): um split branco genérico, frontal,
 * decorativo e compartilhado por todos os cartões — índice de Análises, home,
 * hero, Assistente e Cartão de Aparelho (ticket 149). Fica separada das fotos
 * de abertura para a imagem do produto dentro da Análise não competir com o
 * título no cartão nem se repetir fora do artigo.
 */
export function imagemPadraoDoCartao(): ImageMetadata {
  return arquivoImagemPadraoDoCartao;
}
