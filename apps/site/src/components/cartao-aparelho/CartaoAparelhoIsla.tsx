import type { ReactNode } from "react";
import { FOCO_PADRAO } from "../../lib/analises.ts";
import {
  areaOpticaDoLogo,
  type CartaoDeAparelho,
  classesDoCartao,
  mostraFoto,
  mostraLogoDaMarca,
  tipoDoCartao,
} from "../../lib/cartao-aparelho.ts";
import { formatarFaixa } from "../../lib/ficha.ts";
import { formatarCapacidade } from "../../lib/home.ts";
import { nomeDaLojaParaLeitura } from "../../lib/lojas.ts";
import {
  ATRIBUTOS_OFERTA,
  MARCADOR_OFERTA,
  nomeAcessivelDoBadgeDaLoja,
} from "../../lib/ofertas.ts";
import { etiquetaDaClasse } from "../../lib/primitivos.ts";
import EtiquetaClasseIsla from "../primitivos/EtiquetaClasseIsla.tsx";
import LogoLojaIsla from "./LogoLojaIsla.tsx";
import LogoMarcaIsla from "./LogoMarcaIsla.tsx";

/**
 * O **Cartão de Aparelho** nas ilhas (ticket 119): a implementação fina em
 * React do contrato de `lib/cartao-aparelho.ts`, com a mesma folha de estilo da
 * versão Astro. A foto chega já otimizada no build (src, largura e altura) e só
 * é usada no formato `compacto`; `children` recebe o conteúdo próprio do
 * formato `slot` (custo, "Trocar" e "Remover" na Comparação). Nenhuma cor,
 * medida ou rótulo vive aqui.
 */
export interface Props {
  cartao: CartaoDeAparelho;
  /** A foto otimizada no build; só o formato `compacto` a usa. */
  imagem?: {
    src: string;
    srcSet?: string;
    sizes?: string;
    largura: number;
    altura: number;
  };
  /**
   * Bloco opcional entre a placa e as ações, usado só pelo formato `slot` da
   * Comparação para os dados que não cabem na placa 2×2 (Função, Tensão e
   * Consumo anual). Os formatos de vitrine não o passam.
   */
  dados?: ReactNode;
  /** Conteúdo do formato `slot`: custo e as ações da página hospedeira. */
  children?: ReactNode;
}

export default function CartaoAparelhoIsla({
  cartao,
  imagem,
  dados,
  children,
}: Props) {
  const analise = cartao.analise;
  const ofertas = cartao.ofertas ?? [];
  const temFoto =
    mostraFoto(cartao) && imagem !== undefined && analise !== undefined;
  const mostrarAnalise = analise !== undefined;
  const areaLogo = areaOpticaDoLogo(cartao);
  const tipo = tipoDoCartao(cartao.tipo);
  const etiqueta = etiquetaDaClasse(cartao.classes);

  return (
    <article className={classesDoCartao(cartao)}>
      {temFoto ? (
        <span className="cartao-aparelho-foto">
          <img
            src={imagem.src}
            srcSet={imagem.srcSet}
            sizes={imagem.sizes}
            alt={analise.imagemAlt ?? ""}
            width={imagem.largura}
            height={imagem.altura}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: analise.imagemFoco ?? FOCO_PADRAO }}
          />
        </span>
      ) : null}

      {cartao.formato === "compacto" ? (
        <div className="cartao-aparelho-ident">
          {mostraLogoDaMarca(cartao) ? (
            <LogoMarcaIsla marca={cartao.marca} area={areaLogo} />
          ) : (
            <span className="marca-logo-fallback">{cartao.marca.trim()}</span>
          )}
          <p className="cartao-aparelho-modelo">{cartao.modelo}</p>
        </div>
      ) : (
        <header className="cartao-aparelho-cabeca">
          {mostraLogoDaMarca(cartao) ? (
            <LogoMarcaIsla marca={cartao.marca} area={areaLogo} />
          ) : (
            <span className="marca-logo-fallback">{cartao.marca.trim()}</span>
          )}
          <p className="cartao-aparelho-modelo">{cartao.modelo}</p>
        </header>
      )}

      <dl className="cartao-aparelho-placa">
        <div className="cartao-aparelho-dado cartao-aparelho-dado--capacidade">
          <dt>Capacidade:</dt>
          <dd>{formatarCapacidade(cartao.capacidadeBtu)}</dd>
        </div>
        <div className="cartao-aparelho-dado cartao-aparelho-dado--idrs">
          <dt>IDRS:</dt>
          <dd>{formatarFaixa(cartao.idrs)}</dd>
        </div>
        <div className="cartao-aparelho-dado cartao-aparelho-dado--classe">
          <dt>Classe:</dt>
          <dd>
            {etiqueta ? <EtiquetaClasseIsla classes={cartao.classes} /> : "—"}
          </dd>
        </div>
        {tipo === "" ? null : (
          <div className="cartao-aparelho-dado cartao-aparelho-dado--tipo">
            <dt>Tipo:</dt>
            <dd>{tipo}</dd>
          </div>
        )}
      </dl>

      {dados}

      <div
        className={`cartao-aparelho-acoes${
          mostrarAnalise ? "" : " cartao-aparelho-acoes--unica"
        }`}
      >
        {analise === undefined ? null : (
          <a
            className="cartao-aparelho-acao"
            href={analise.url}
            data-astro-prefetch=""
          >
            Ver análise
          </a>
        )}
        <a
          className="cartao-aparelho-acao"
          href={`/aparelhos/${cartao.aparelhoId}/`}
          data-astro-prefetch=""
        >
          Ver ficha técnica
        </a>
      </div>

      {ofertas.length === 0 ? null : (
        <ul className="cartao-aparelho-ofertas">
          {ofertas.map((oferta) => (
            <li
              className="cartao-aparelho-oferta"
              key={`${oferta.loja}-${oferta.url}`}
            >
              <a
                className="cartao-aparelho-oferta-loja"
                href={oferta.url}
                {...ATRIBUTOS_OFERTA}
                data-astro-prefetch="false"
                aria-label={nomeAcessivelDoBadgeDaLoja(oferta.loja)}
              >
                <LogoLojaIsla loja={oferta.loja} />
              </a>
              <a
                className="cartao-aparelho-oferta-cta"
                href={oferta.url}
                {...ATRIBUTOS_OFERTA}
                data-astro-prefetch="false"
                aria-label={`${oferta.rotulo} — ${nomeDaLojaParaLeitura(oferta.loja)} — ${MARCADOR_OFERTA}`}
              >
                {oferta.rotulo}
                <svg
                  className="cartao-aparelho-oferta-icone"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      )}

      {children}
    </article>
  );
}
