import { dadosDoLogoDaMarca, tamanhoOpticoDoLogo } from "../../lib/marcas.ts";
import { URL_DOS_LOGOS_DAS_MARCAS } from "../urls-dos-logos-das-marcas.ts";

type Props = {
  marca: string;
  /** A área-alvo em px² (o cartão passa 1120 ou 760). */
  area?: number;
};

/**
 * Espelho React de `LogoMarca.astro` para o Cartão de Aparelho nas ilhas
 * (ticket 119): o mesmo SVG oficial, o mesmo `alt` com o nome da Marca e o
 * mesmo fallback em texto quando não há arquivo. Com `area`, a normalização
 * por área óptica (ticket 128) usa a mesma função pura do build.
 */
export default function LogoMarcaIsla({ marca, area }: Props) {
  const dados = dadosDoLogoDaMarca(marca);

  if (dados === undefined) {
    return <span className="marca-logo-fallback">{marca.trim()}</span>;
  }

  const medida =
    area === undefined ? undefined : tamanhoOpticoDoLogo(dados, area);

  return (
    <span className="marca-logo">
      <img
        className="marca-logo-imagem"
        src={URL_DOS_LOGOS_DAS_MARCAS[dados.chave]}
        width={dados.largura}
        height={dados.altura}
        style={
          medida === undefined
            ? undefined
            : { width: `${medida.largura}px`, height: `${medida.altura}px` }
        }
        alt={dados.nome}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
