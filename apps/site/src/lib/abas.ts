/**
 * Estado das abas da seção "Antes de decidir" (ticket 115). Módulo puro, sem
 * DOM: o componente traduz teclado em foco e seleção, e o teste cobre a
 * aritmética (próxima, anterior, Home, End) uma vez só.
 *
 * As setas circulam (a última leva à primeira e vice-versa), o padrão do
 * `tablist`; Home e End vão direto às pontas. O controle segmentado da home
 * ("Antes de decidir") usa ativação manual, com Enter/Espaço; as abas da ficha
 * (ticket 155) ativam ao mover o foco, como no protótipo aprovado.
 */
export type TeclaDeAba = "ArrowRight" | "ArrowLeft" | "Home" | "End";

/** As teclas do controle; qualquer outra não mexe no estado. */
export function teclaDeAba(tecla: string): TeclaDeAba | undefined {
  return tecla === "ArrowRight" ||
    tecla === "ArrowLeft" ||
    tecla === "Home" ||
    tecla === "End"
    ? tecla
    : undefined;
}

/**
 * O índice da aba de destino a partir da aba focada. `total` é o número de
 * abas do controle; um índice fora da faixa é preso à faixa antes do cálculo.
 */
export function indiceDaAba(
  indiceAtual: number,
  total: number,
  tecla: TeclaDeAba,
): number {
  if (total <= 0) {
    return 0;
  }
  const atual = Math.min(Math.max(indiceAtual, 0), total - 1);
  switch (tecla) {
    case "ArrowRight":
      return (atual + 1) % total;
    case "ArrowLeft":
      return (atual - 1 + total) % total;
    case "Home":
      return 0;
    case "End":
      return total - 1;
  }
}
