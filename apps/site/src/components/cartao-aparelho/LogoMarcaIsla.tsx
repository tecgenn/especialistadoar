import { dadosDoLogoDaMarca } from "../../lib/marcas.ts";
import { URL_DOS_LOGOS_DAS_MARCAS } from "../urls-dos-logos-das-marcas.ts";

type Props = {
  marca: string;
};

/**
 * Espelho React de `LogoMarca.astro` para o Cartão de Aparelho nas ilhas
 * (ticket 119): o mesmo SVG oficial, o mesmo `alt` com o nome da Marca e o
 * mesmo fallback em texto quando não há arquivo.
 */
export default function LogoMarcaIsla({ marca }: Props) {
  const dados = dadosDoLogoDaMarca(marca);

  if (dados === undefined) {
    return <span className="marca-logo-fallback">{marca.trim()}</span>;
  }

  return (
    <span className="marca-logo">
      <img
        className="marca-logo-imagem"
        src={URL_DOS_LOGOS_DAS_MARCAS[dados.chave]}
        width={dados.largura}
        height={dados.altura}
        alt={dados.nome}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
