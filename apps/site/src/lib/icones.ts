/**
 * Conjunto de ícones de linha do site (ticket 68). Só geometria: cada ícone é
 * uma lista de `d` de `<path>` desenhada na grade de 24 × 24, com traço de
 * 1,5 px, extremidades redondas e `currentColor`. Nenhum pacote de ícones e
 * nenhum arquivo externo — o SVG é inline e decorativo (`aria-hidden`).
 */

export const ICONES = {
  /** Busca e campo de pesquisa. */
  lupa: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z", "m16.2 16.2 4.8 4.8"],
  /** Select, acordeão, direção descendente. */
  "seta-baixo": ["m6 9 6 6 6-6"],
  /** Link de avanço e “próximo”. */
  "seta-direita": ["M5 12h14", "m13 6 6 6-6 6"],
  /** Voltar uma etapa. */
  "seta-esquerda": ["M19 12H5", "m11 18-6-6 6-6"],
  /** Remover filtro, fechar painel. */
  x: ["M6 6l12 12", "M18 6 6 18"],
  /** Contador para cima. */
  mais: ["M12 5v14", "M5 12h14"],
  /** Contador para baixo. */
  menos: ["M5 12h14"],
  /** Erro de campo e aviso. */
  alerta: ["M12 3 2.5 20h19L12 3Z", "M12 9v5", "M12 17h.01"],
  /** Nota de transparência e ajuda. */
  info: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 11v5", "M12 8h.01"],
  /** Imprimir a ficha. */
  impressora: ["M7 9V3h10v6", "M4 18v-7h16v7h-3", "M7 14h10v7H7z"],
  /** Pesquisa avançada e recorte. */
  filtro: ["M3 5h18", "M6 12h12", "M10 19h4"],
  /** Confirmação de etapa e resultado. */
  check: ["m4 12 5 5L20 6"],
  /** Indicador discreto de procedência: escudo com check, ao lado de um texto. */
  "escudo-check": [
    "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    "m9 12 2 2 4-4",
  ],
  /** Fontes públicas oficiais no rodapé (ticket 156): cadeado de traço. */
  cadeado: [
    "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z",
    "M8 11V7a4 4 0 0 1 8 0v4",
  ],
  /** Aparelhos em destaque: identificação da seção de modelos. */
  "ar-condicionado": [
    "M4 6h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z",
    "M6 11h12",
    "M7 18c0 1.5 1 2 1 3",
    "M12 18c0 1.5 1 2 1 3",
    "M17 18c0 1.5 1 2 1 3",
  ],
  /** Análises em destaque: artigo editorial com linhas de texto. */
  analise: ["M6 3h9l4 4v14H6z", "M15 3v4h4", "M9 12h7", "M9 16h5"],
  /** Menu de navegação do celular (ticket 112). */
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  /** Comparação de Aparelhos: dois painéis lado a lado. */
  comparar: ["M3.5 5.5h7v13h-7z", "M13.5 5.5h7v13h-7z"],
  /** Assistente: bússola com a agulha. */
  bussola: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    "m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z",
  ],
  /** Perguntas frequentes: balão de fala com a interrogação. */
  perguntas: [
    "M4 5h16v11H9l-5 4z",
    "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4v.3",
    "M12 15h.01",
  ],
  /** Ajuda e dúvidas: interrogação em círculo, ponto mais abaixo dentro do círculo. */
  ajuda: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4v.3",
    "M12 17h.01",
  ],
  /** Metodologia: camadas de dados e de ensaio. */
  camadas: ["m12 3 9 5-9 5-9-5 9-5Z", "m3 12 9 5 9-5", "m3 16 9 5 9-5"],
  /** Ambiente do Assistente. */
  casa: ["m3 10 9-7 9 7", "M5 9v11h14V9", "M10 20v-6h4v6"],
  /** Ambientes do Assistente (ticket 135): cama, sofá, maleta, panela, loja e dois cômodos ligados. */
  quarto: [
    "M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6",
    "M3 18h18",
    "M5 20v-2",
    "M19 20v-2",
    "M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3",
    "M7 10V8h5v2",
  ],
  sala: [
    "M5 12V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3",
    "M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z",
    "M5 19v2",
    "M19 19v2",
  ],
  escritorio: [
    "M4 8h16v12H4z",
    "M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2",
    "M4 13h16",
  ],
  cozinha: [
    "M5 10h14v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z",
    "M3 10h18",
    "M2 13h3",
    "M19 13h3",
    "M9 7c0-1 1-1 1-2",
    "M14 7c0-1 1-1 1-2",
  ],
  comercio: [
    "M4 9l1-4h14l1 4",
    "M3 9h18",
    "M4 9v11h16V9",
    "M8 20v-5h3v5",
    "M14 13h3v3h-3z",
  ],
  integrado: ["M3 5h7v14H3z", "M14 5h7v14h-7z", "M10 12h4", "m12 10 2 2-2 2"],
  /** Incidências de sol do Assistente (ticket 135): sem sol, manhã e tarde. */
  "sem-sol": [
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    "M12 4v2",
    "M12 18v2",
    "M4 12h2",
    "M18 12h2",
    "M4 4l16 16",
  ],
  manha: [
    "M3 19h18",
    "M7 19a5 5 0 0 1 10 0",
    "M5 13l2 1.5",
    "M19 13l-2 1.5",
    "M12 4v5",
    "m9.5 6.5 2.5-2.5 2.5 2.5",
  ],
  tarde: [
    "M3 19h18",
    "M7 19a5 5 0 0 1 10 0",
    "M5 13l2 1.5",
    "M19 13l-2 1.5",
    "M12 4v5",
    "m9.5 6.5 2.5 2.5 2.5-2.5",
  ],
  /** Eletrônicos no Assistente: monitor/TV. */
  eletronicos: ["M3 5h18v11H3z", "M12 16v4", "M8 20h8"],
  /** Pessoas no ambiente, no Assistente. */
  pessoas: [
    "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M2 20c0-3.3 3.1-5 7-5s7 1.7 7 5",
    "M16 4.2a4 4 0 0 1 0 7.6",
    "M18 15c2.4.5 4 2 4 5",
  ],
  /** Lâmpadas no Assistente. */
  lampada: [
    "M9 18h6",
    "M10 21h4",
    "M8 14a6 6 0 1 1 8 0c-.8.7-1 1.2-1 2H9c0-.8-.2-1.3-1-2Z",
  ],
  /** Janelas no Assistente (ticket 135): moldura com caixilhos e peitoril. */
  janela: ["M4 4h16v15H4z", "M12 4v15", "M4 11.5h16", "M2 21h20"],
  /** Controle de incidência de sol do simulador. */
  sol: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    "M12 2v2",
    "M12 20v2",
    "M4.9 4.9l1.4 1.4",
    "M17.7 17.7l1.4 1.4",
    "M2 12h2",
    "M20 12h2",
    "M4.9 19.1l1.4-1.4",
    "M17.7 6.3l1.4-1.4",
  ],
} as const satisfies Record<string, readonly string[]>;

export type NomeDeIcone = keyof typeof ICONES;

/** Os `d` de um ícone pelo nome. Um nome desconhecido falha o build. */
export function caminhosDoIcone(nome: string): readonly string[] {
  if (!(nome in ICONES)) {
    throw new Error(
      `Ícone desconhecido: "${nome}". Nomes válidos: ${Object.keys(ICONES).join(", ")}.`,
    );
  }
  return ICONES[nome as NomeDeIcone];
}
