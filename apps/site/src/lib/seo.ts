/**
 * Metadados estruturados de navegação (ticket 86).
 *
 * O `BreadcrumbList` sai da mesma lista que o primitivo `Trilha` recebe, então
 * o JSON-LD não pode divergir do caminho visível: mesmos rótulos, mesma ordem e
 * as mesmas URLs. A página só passa a trilha e a própria URL canônica; o helper é
 * puro (sem Astro, sem `fs`) e por isso testável fora do seam de build.
 */
export interface ItemDaTrilha {
  rotulo: string;
  /** Ausente no último item: a página atual é a própria URL canônica. */
  href?: string;
}

/**
 * `BreadcrumbList` com `ListItem` posicionais. `urlDaPagina` é a URL canônica e
 * fecha a lista quando o último item da trilha não tem `href`; `site` resolve os
 * `href` relativos e, sem ele, a base vem da própria URL da página.
 */
export function jsonLdDaTrilha(
  itens: readonly ItemDaTrilha[],
  urlDaPagina: string,
  site?: URL,
): Record<string, unknown> {
  const base = site ?? new URL(urlDaPagina);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: itens.map((item, indice) => ({
      "@type": "ListItem",
      position: indice + 1,
      name: item.rotulo,
      item:
        item.href === undefined ? urlDaPagina : new URL(item.href, base).href,
    })),
  };
}
