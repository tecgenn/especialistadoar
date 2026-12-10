import { dadosDoLogoDaLoja, nomeDaLojaParaLeitura } from "../../lib/lojas.ts";
import { MARCADOR_OFERTA } from "../../lib/ofertas.ts";
import { URL_DOS_LOGOS_OFICIAIS } from "../urls-dos-logos.ts";

type Props = {
  loja: string;
};

/**
 * Espelho React de `LogoLoja.astro` para o Cartão de Aparelho nas ilhas
 * (tickets 106, 108 e 119): os mesmos SVGs oficiais, nos mesmos cartões de
 * marca, com o aviso de afiliado no `title`.
 */
export default function LogoLojaIsla({ loja }: Props) {
  const dados = dadosDoLogoDaLoja(loja);
  const nome = nomeDaLojaParaLeitura(loja);

  if (dados === null) {
    return <span className="loja-logo-fallback">{nome}</span>;
  }

  return (
    <span className={`loja-marca loja-marca--${dados.chave}`}>
      <img
        className="loja-logo"
        src={URL_DOS_LOGOS_OFICIAIS[dados.chave]}
        width={dados.largura}
        height={dados.altura}
        alt={dados.nome}
        title={MARCADOR_OFERTA}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
