/**
 * Ofertas: links comerciais de afiliado para um Aparelho. Vivem **só no site**
 * (`apps/site/ofertas.json`), fora da base servida — nunca são um campo de
 * Aparelho e nunca entram em `data/build/` (ver CONTEXT.md e ADR-0010). Este
 * módulo é a parte pura: validação e indexação por Aparelho, sem I/O.
 */
import { nomeDaLojaParaLeitura, preposicaoDaLoja } from "./lojas.ts";

/**
 * Rótulo padrão do link de uma Oferta. Não promete preço — o site não exibe
 * preços —, apenas leva à loja. Uma Oferta pode sobrescrevê-lo com `titulo`.
 */
export const ROTULO_OFERTA_PADRAO = "Ver oferta";

/**
 * As frases do cartão de Oferta da Análise (ticket 151): topo e meio usam a
 * mesma frase; o cartão do fim mantém a orientação antes de comprar.
 */
export const FRASE_OFERTA_TOPO =
  "Onde encontrar este modelo — a compra acontece na loja.";
export const FRASE_OFERTA_FIM =
  "Confira a tensão e a instalação antes de comprar na loja.";

/**
 * O marcador discreto de divulgação que acompanha todo link de Oferta (ticket
 * 58). Fica numa constante para a ficha, a Análise e a Comparação falarem a
 * mesma língua.
 */
export const MARCADOR_OFERTA = "link de afiliado";

/**
 * Os atributos que o programa de afiliados exige no link (ADR-0010). Ficam
 * aqui, uma vez só, para o CTA em Astro e o da ilha React não divergirem.
 */
export const ATRIBUTOS_OFERTA = {
  rel: "sponsored nofollow noopener",
  target: "_blank",
} as const;

export interface Oferta {
  /** O `id` do Aparelho (`ap-<12 hex>`) ao qual a Oferta pertence. */
  aparelhoId: string;
  /** A loja (ou programa de afiliados) do link. */
  loja: string;
  /** Rótulo do link; ausente, vale `ROTULO_OFERTA_PADRAO`. */
  titulo?: string;
  /** O endereço comercial (http/https). */
  url: string;
}

/** O rótulo exibido da Oferta: o próprio, quando informado, ou o padrão. */
export function rotuloDaOferta(oferta: Pick<Oferta, "titulo">): string {
  const titulo = oferta.titulo?.trim();
  return titulo === undefined || titulo === "" ? ROTULO_OFERTA_PADRAO : titulo;
}

/**
 * A forma já resolvida que o cartão consume: `url`, `loja` e `rotulo`. É o
 * contrato entre a camada pura (home, ficha, Análise, Comparação) e o mesmo
 * cartão em Astro e React, sem deixar cada chamador reformatar o rótulo.
 */
export interface OfertaExibida {
  url: string;
  loja: string;
  rotulo: string;
}

/** Resolve o rótulo de uma Oferta para a forma exibida pelo cartão. */
export function ofertaExibida(
  oferta: Pick<Oferta, "url" | "loja" | "titulo">,
): OfertaExibida {
  return {
    url: oferta.url,
    loja: oferta.loja,
    rotulo: rotuloDaOferta(oferta),
  };
}

/**
 * O nome acessível do badge da loja na faixa do cartão (ticket 128): o badge é
 * um link para o mesmo destino do botão, mas com nome próprio. A preposição
 * vive no registro de lojas, ao lado do nome canônico.
 */
export function nomeAcessivelDoBadgeDaLoja(loja: string): string {
  const nome = nomeDaLojaParaLeitura(loja);
  return `${ROTULO_OFERTA_PADRAO} ${preposicaoDaLoja(loja)} ${nome} — ${MARCADOR_OFERTA}`;
}

/**
 * O nome acessível do botão de Oferta: o rótulo visível, a loja legível e o
 * marcador de afiliado. O rótulo padrão é o canônico; os cartões fora da
 * Análise passam o rótulo já resolvido da Oferta (ADR-0023).
 */
export function nomeAcessivelDoBotaoDaLoja(
  loja: string,
  rotulo: string = ROTULO_OFERTA_PADRAO,
): string {
  return `${rotulo} — ${nomeDaLojaParaLeitura(loja)} — ${MARCADOR_OFERTA}`;
}

function campoEmBranco(valor: unknown): boolean {
  return typeof valor !== "string" || valor.trim() === "";
}

function ehHttp(url: string): boolean {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Valida o contrato das Ofertas. Recusa campo obrigatório em branco, URL que não
 * seja http/https e — quando `idsConhecidos` é informado — Oferta apontando para
 * um Aparelho inexistente (a guarda de build evita Oferta órfã). Também recusa
 * a mesma URL repetida para o mesmo Aparelho (Oferta duplicada).
 */
export function validarOfertas(
  ofertas: readonly Oferta[],
  idsConhecidos?: ReadonlySet<string>,
): void {
  if (!Array.isArray(ofertas)) {
    throw new Error("Ofertas precisa ser uma lista.");
  }

  const vistas = new Set<string>();
  ofertas.forEach((oferta, indice) => {
    const onde = `Oferta #${indice}`;
    if (campoEmBranco(oferta?.aparelhoId)) {
      throw new Error(`${onde}: \`aparelhoId\` é obrigatório.`);
    }
    if (campoEmBranco(oferta?.loja)) {
      throw new Error(`${onde}: \`loja\` é obrigatório.`);
    }
    if (oferta?.titulo !== undefined && campoEmBranco(oferta.titulo)) {
      throw new Error(`${onde}: \`titulo\` não pode ficar em branco.`);
    }
    if (campoEmBranco(oferta?.url)) {
      throw new Error(`${onde}: \`url\` é obrigatório.`);
    }
    if (!ehHttp(oferta.url)) {
      throw new Error(`${onde}: \`url\` precisa ser http(s): ${oferta.url}`);
    }
    if (idsConhecidos !== undefined && !idsConhecidos.has(oferta.aparelhoId)) {
      throw new Error(
        `${onde}: Aparelho inexistente na base servida: ${oferta.aparelhoId}`,
      );
    }
    const chave = `${oferta.aparelhoId}\u0000${oferta.url}`;
    if (vistas.has(chave)) {
      throw new Error(
        `${onde}: Oferta duplicada para o Aparelho ${oferta.aparelhoId}.`,
      );
    }
    vistas.add(chave);
  });
}

/** Agrupa as Ofertas por Aparelho, preservando a ordem do arquivo. */
export function indexarOfertas(
  ofertas: readonly Oferta[],
): Map<string, Oferta[]> {
  const porAparelho = new Map<string, Oferta[]>();
  for (const oferta of ofertas) {
    const lista = porAparelho.get(oferta.aparelhoId);
    if (lista === undefined) {
      porAparelho.set(oferta.aparelhoId, [oferta]);
    } else {
      lista.push(oferta);
    }
  }
  return porAparelho;
}
