/**
 * O contrato do **Cartão de Aparelho** compartilhado (ticket 119). O cartão é a
 * mesma leitura editorial em três formatos — `compacto` (home, hero e
 * Assistente, com foto), `retangular` (catálogo, sem foto) e `slot` (Comparação,
 * sem foto) —, com uma folha de estilo única e duas implementações finas: Astro
 * para o build e React para as ilhas.
 *
 * Recebe um Aparelho já resolvido. A Análise e as Ofertas são **opcionais**: as
 * vitrines curadas sempre passam as duas, mas o slot da Comparação aceita
 * qualquer Aparelho da base e degrada o que não existe. Este módulo é a parte
 * pura (sem Astro, sem React e sem I/O), para as duas implementações e os
 * testes falarem o mesmo contrato.
 */
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import { AREA_OPTICA_COM_FOTO, AREA_OPTICA_SEM_FOTO } from "./marcas.ts";
import type { OfertaExibida } from "./ofertas.ts";

/** Os três formatos do cartão. */
export type FormatoDoCartao = "compacto" | "retangular" | "slot";

/**
 * A Análise publicada que o cartão referencia: a URL de leitura e o título. A
 * imagem do cartão é a padrão decorativa (ticket 149), resolvida no build por
 * cada implementação (`ImageMetadata` no Astro, URL otimizada no React).
 * `imagemAlt` e `imagemFoco` ficam como compatibilidade do contrato antigo:
 * continuam aceitos, mas as implementações não os leem.
 */
export interface AnaliseDoCartao {
  url: string;
  titulo: string;
  /** @deprecated Compatibilidade com o contrato antigo; o cartão não lê. */
  imagemAlt?: string;
  /** @deprecated Compatibilidade com o contrato antigo; o cartão não lê. */
  imagemFoco?: string;
}

/**
 * Um Aparelho pronto para o cartão. `capacidadeBtu` é a capacidade exata do
 * bloco (não a lista de Variantes) e `classes`/`idrs` trazem todos os valores
 * declarados, para a placa mostrar faixa quando as Variantes divergem.
 */
export interface CartaoDeAparelho {
  aparelhoId: string;
  marca: string;
  modelo: string;
  /** O Tipo oficial do dataset; a exibição aplica `tipoDoCartao`. */
  tipo: string;
  capacidadeBtu: number;
  classes: readonly string[];
  idrs: readonly number[];
  /** A Análise publicada: sem ela, o cartão não mostra "Ver análise". */
  analise?: AnaliseDoCartao;
  /** As Ofertas exibidas: sem elas, a faixa da Oferta não existe. */
  ofertas?: readonly OfertaExibida[];
  formato: FormatoDoCartao;
}

/**
 * A imagem padrão já resolvida no build para o cartão nas ilhas: `getImage`
 * devolve o `src`, o `srcSet` responsivo e as dimensões reais, então o cliente
 * não baixa nada além da própria imagem otimizada.
 */
export interface ImagemDoCartao {
  src: string;
  srcSet?: string;
  sizes?: string;
  largura: number;
  altura: number;
}

/** O par cartão + foto que as ilhas recebem prontos do build. */
export interface CartaoComImagem {
  cartao: CartaoDeAparelho;
  imagem?: ImagemDoCartao;
}

/** O cartão usa a foto no formato `compacto` quando há imagem. */
export function mostraFoto(cartao: CartaoDeAparelho): boolean {
  return cartao.formato === "compacto";
}

/**
 * A marca em logotipo só aparece nos formatos de vitrine (`compacto` e
 * `retangular`). O `slot` da Comparação não baixa imagem nenhuma: o cabeçalho
 * escreve o nome da marca em texto, como o campo de busca já fazia.
 */
export function mostraLogoDaMarca(cartao: CartaoDeAparelho): boolean {
  return cartao.formato !== "slot";
}

/** A classe do cartão para o formato, junto da base. */
export function classesDoCartao(cartao: CartaoDeAparelho): string {
  return `cartao-aparelho cartao-aparelho--${cartao.formato}`;
}

/**
 * A área-alvo do logo da Marca no cartão (ticket 128): o cartão com foto usa
 * 1320 px² e o cartão sem foto, 900 px². O componente não escolhe tamanho à
 * mão: passa a área para `tamanhoOpticoDoLogo`.
 */
export function areaOpticaDoLogo(cartao: CartaoDeAparelho): number {
  return mostraFoto(cartao) ? AREA_OPTICA_COM_FOTO : AREA_OPTICA_SEM_FOTO;
}

/**
 * O Tipo como o cartão exibe (ticket 128): qualquer dado que comece com
 * "Split" vira só "Split"; o restante mantém o texto oficial. É regra de
 * exibição, não altera o dado bruto.
 */
export function tipoDoCartao(tipo: string | null | undefined): string {
  const bruto = typeof tipo === "string" ? tipo.trim() : "";
  if (bruto === "") {
    return "";
  }
  return bruto.toLowerCase().startsWith("split") ? "Split" : bruto;
}

/**
 * Monta o cartão a partir do Aparelho da consulta (ticket 121). A capacidade
 * exata é a primeira declarada no Aparelho: a vitrine do catálogo não tem uma
 * capacidade de bloco como a da home. Os três Aparelhos de duas capacidades da
 * base mostram a menor na placa; a ficha continua com todas as Variantes.
 */
export function cartaoDoItem(entrada: {
  item: Pick<
    ItemConsulta,
    "id" | "marca" | "modelo" | "tipo" | "capacidadesBtu" | "classes" | "idrs"
  >;
  /** Opcional: o slot da Comparação aceita Aparelho sem Análise publicada. */
  analise?: AnaliseDoCartao;
  /** Opcional: o slot da Comparação aceita Aparelho sem Oferta. */
  ofertas?: readonly OfertaExibida[];
  formato: FormatoDoCartao;
}): CartaoDeAparelho {
  return {
    aparelhoId: entrada.item.id,
    marca: entrada.item.marca,
    modelo: entrada.item.modelo,
    tipo: entrada.item.tipo ?? "",
    capacidadeBtu: entrada.item.capacidadesBtu[0] ?? 0,
    classes: entrada.item.classes,
    idrs: entrada.item.idrs,
    analise: entrada.analise,
    ofertas: entrada.ofertas,
    formato: entrada.formato,
  };
}
