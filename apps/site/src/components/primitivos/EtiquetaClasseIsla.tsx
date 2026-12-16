import { etiquetaDaClasse } from "../../lib/primitivos.ts";

/**
 * Espelho React de `EtiquetaClasse.astro` (ticket 132): a letra em mono na
 * variante forte da Classe, sobre fundo lavado e com borda na mesma variante,
 * pela regra única de `[data-classe]`. Quando as Variantes divergem, mostra a
 * faixa (`A – C`) no tom da pior Classe e explica em texto o que a faixa quer
 * dizer — a cor nunca é o único sinal.
 */
interface Props {
  /** As Classes das Variantes; a ordem e as repetições não importam. */
  classes: readonly string[];
}

export default function EtiquetaClasseIsla({ classes }: Props) {
  const etiqueta = etiquetaDaClasse(classes);
  if (etiqueta === null) {
    return null;
  }
  return (
    <span
      className="etiqueta-classe"
      data-classe={etiqueta.pior}
      title={etiqueta.explicacao}
    >
      <span aria-hidden="true">{etiqueta.texto}</span>
      <span className="apenas-leitor">{etiqueta.explicacao}</span>
    </span>
  );
}
