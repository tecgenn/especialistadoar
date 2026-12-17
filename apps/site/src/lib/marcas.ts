/**
 * Marcas com logotipo SVG oficial (ticket 114). O cartão de Aparelho em
 * destaque e os CTAs de produto da Análise identificam a marca pelo desenho,
 * não pelo nome em texto; a tabela, a ficha e o índice de Análises continuam
 * com o nome. Este módulo é a parte pura: normaliza a Marca do dataset e
 * devolve as dimensões intrínsecas do arquivo, sem I/O e sem Astro.
 *
 * A lista é fechada de propósito. Uma Marca sem SVG (SPRINGER MIDEA, CARRIER,
 * PHILCO…) não inventa logotipo: o componente cai no nome em texto.
 */

export type ChaveMarca =
  | "daikin"
  | "elgin"
  | "gree"
  | "hisense"
  | "lg"
  | "midea"
  | "samsung"
  | "tcl";

export interface LogoDaMarca {
  /** O nome do arquivo, sem o sufixo `-codigo.svg`. */
  chave: ChaveMarca;
  /** O nome de exibição, usado no `alt` da imagem. */
  nome: string;
  /** A largura intrínseca do `viewBox` do SVG, em pixels. */
  largura: number;
  /** A altura intrínseca do `viewBox` do SVG, em pixels. */
  altura: number;
}

/**
 * A Marca oficial do dataset (sempre em maiúsculas) e o arquivo oficial em
 * `src/assets/marcas/`. As medidas são as do `viewBox`, não uma caixa comum:
 * cada logotipo mantém a própria proporção e a área óptica é aplicada pelo
 * cálculo de `tamanhoOpticoDoLogo`.
 */
const MARCAS: Readonly<Record<string, LogoDaMarca>> = {
  DAIKIN: { chave: "daikin", nome: "Daikin", largura: 900, altura: 180 },
  ELGIN: { chave: "elgin", nome: "Elgin", largura: 820, altura: 340 },
  GREE: { chave: "gree", nome: "Gree", largura: 1100, altura: 500 },
  HISENSE: { chave: "hisense", nome: "Hisense", largura: 820, altura: 150 },
  LG: { chave: "lg", nome: "LG", largura: 600, altura: 250 },
  MIDEA: { chave: "midea", nome: "Midea", largura: 920, altura: 340 },
  SAMSUNG: { chave: "samsung", nome: "Samsung", largura: 880, altura: 150 },
  TCL: { chave: "tcl", nome: "TCL", largura: 600, altura: 180 },
};

/** A área-alvo do logo no cartão com foto (`compacto`). */
export const AREA_OPTICA_COM_FOTO = 1320;

/** A área-alvo do logo no cartão sem foto (`retangular` e `slot`). */
export const AREA_OPTICA_SEM_FOTO = 900;

export interface TamanhoOptico {
  largura: number;
  altura: number;
}

/**
 * A área óptica do logo (ticket 128): o wordmark largo fica mais baixo e o
 * estreito mais alto, com a mesma área `largura × altura`. `r` é a proporção
 * do `viewBox` (`largura / altura`); os dois lados saem arredondados.
 */
export function tamanhoOpticoDoLogo(
  logo: Pick<LogoDaMarca, "largura" | "altura">,
  area: number,
): TamanhoOptico {
  const proporcao = logo.largura / logo.altura;
  return {
    largura: Math.round(Math.sqrt(area * proporcao)),
    altura: Math.round(Math.sqrt(area / proporcao)),
  };
}

/**
 * O logotipo da Marca, quando existe. O nome chega como o dataset o publica
 * (`GREE`, `Midea`, `Springer Midea`); o casamento ignora caixa e espaços nas
 * pontas, mas não aproxima marcas diferentes.
 */
export function dadosDoLogoDaMarca(
  marca: string | null | undefined,
): LogoDaMarca | undefined {
  if (typeof marca !== "string") {
    return undefined;
  }
  return MARCAS[marca.trim().toUpperCase()];
}
