import type { ReactNode } from "react";
import { FOCO_PADRAO } from "../../lib/analises.ts";
import {
  type CartaoDeAparelho,
  classesDoCartao,
  mostraFoto,
  mostraLogoDaMarca,
} from "../../lib/cartao-aparelho.ts";
import { formatarFaixa } from "../../lib/ficha.ts";
import { formatarCapacidade, formatarClasse } from "../../lib/home.ts";
import { nomeDaLojaParaLeitura } from "../../lib/lojas.ts";
import { ATRIBUTOS_OFERTA, MARCADOR_OFERTA } from "../../lib/ofertas.ts";
import LogoLojaIsla from "./LogoLojaIsla.tsx";
import LogoMarcaIsla from "./LogoMarcaIsla.tsx";

/**
 * O **Cartão de Aparelho** nas ilhas (ticket 119): a implementação fina em
 * React do contrato de `lib/cartao-aparelho.ts`, com a mesma folha de estilo da
 * versão Astro. A foto chega já otimizada no build (src, largura e altura) e só
 * é usada no formato `retrato`; `children` recebe o conteúdo próprio do
 * formato `slot` (custo, "Trocar" e "Remover" na Comparação). Nenhuma cor,
 * medida ou rótulo vive aqui.
 */
export interface Props {
  cartao: CartaoDeAparelho;
  /** A foto otimizada no build; só o formato `retrato` a usa. */
  imagem?: {
    src: string;
    srcSet?: string;
    sizes?: string;
    largura: number;
    altura: number;
  };
  /** Conteúdo do formato `slot`: custo e as ações da página hospedeira. */
  children?: ReactNode;
}

export default function CartaoAparelhoIsla({
  cartao,
  imagem,
  children,
}: Props) {
  const analise = cartao.analise;
  const ofertas = cartao.ofertas ?? [];
  const temFoto = mostraFoto(cartao) && imagem !== undefined && analise;
  const mostrarAnalise = analise !== undefined;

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

      <dl className="cartao-aparelho-placa">
        <div className="cartao-aparelho-dado cartao-aparelho-dado--marca">
          <dt>Marca:</dt>
          <dd>
            {mostraLogoDaMarca(cartao) ? (
              <LogoMarcaIsla marca={cartao.marca} />
            ) : (
              <span className="marca-logo-fallback">{cartao.marca.trim()}</span>
            )}
          </dd>
        </div>
        <div className="cartao-aparelho-dado cartao-aparelho-dado--modelo">
          <dt>Modelo:</dt>
          <dd>{cartao.modelo}</dd>
        </div>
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
          <dd>{formatarClasse(cartao.classes)}</dd>
        </div>
      </dl>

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
            <li key={`${oferta.loja}-${oferta.url}`}>
              <a
                className="cartao-aparelho-oferta"
                href={oferta.url}
                {...ATRIBUTOS_OFERTA}
                data-astro-prefetch="false"
                aria-label={`${oferta.rotulo} — ${nomeDaLojaParaLeitura(oferta.loja)} — ${MARCADOR_OFERTA}`}
              >
                <LogoLojaIsla loja={oferta.loja} />
                <span className="cartao-aparelho-oferta-cta">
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
                      d="M4 13L11 20L21 10V4H15L4 13Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="16.5" cy="8.5" r="1.3" fill="currentColor" />
                  </svg>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {children}
    </article>
  );
}
