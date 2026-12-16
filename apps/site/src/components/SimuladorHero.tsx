import { useEffect, useState } from "react";
import {
  calcularAssistente,
  escreverEstadoAssistente,
  formatarBtu,
  formatarNumero,
  type IncidenciaSolar,
  type RespostasAssistente,
  SOL,
  TAXAS_SOL,
} from "../lib/assistente.ts";
import { caminhosDoIcone } from "../lib/icones.ts";

/**
 * Console do ambiente no hero (tickets 93, 104 e 113). É a promessa da home
 * executada na primeira tela: a pessoa move a área, escolhe a incidência de sol
 * e vê a capacidade comercial que o motor do Assistente calcula — com a conta
 * aberta e a quantidade real de Aparelhos naquela capacidade no catálogo.
 *
 * A ilha não calcula nada por conta própria: `calcularAssistente` é a mesma
 * função pura do Assistente (ADR-0020), e as contagens vêm do build. Sem
 * JavaScript, o HTML já traz o estado padrão (16 m², sol à tarde) com o
 * resultado e as ações; a ilha só acrescenta a interação.
 */
const AREA_MINIMA = 8;
const AREA_MAXIMA = 60;
const AREA_PADRAO = 16;
const SOL_PADRAO: IncidenciaSolar = "tarde";
const CAMINHOS_SOL = caminhosDoIcone("sol");
const CAMINHOS_SETA = caminhosDoIcone("seta-direita");
/** Marcas da régua a cada 4 m², de 8 a 60: 14 traços, sem inventar escala. */
const MARCAS_AREA = Array.from(
  { length: (AREA_MAXIMA - AREA_MINIMA) / 4 + 1 },
  (_, indice) => AREA_MINIMA + indice * 4,
);

/**
 * O polegar nativo tem 18 px de diâmetro e o centro dele percorre o trilho
 * entre as duas metades, nunca até a borda. Régua e preenchimento usam a mesma
 * posição para os traços caírem sob o centro do polegar em qualquer área.
 */
const POLEGAR = 18;

function posicaoNoTrilho(valor: number): string {
  const fracao = (valor - AREA_MINIMA) / (AREA_MAXIMA - AREA_MINIMA);
  return `calc(${POLEGAR / 2}px + (100% - ${POLEGAR}px) * ${fracao})`;
}

/** Rótulos curtos dos chips: o texto completo do Assistente não cabe aqui. */
const ROTULOS_SOL_CURTOS: Record<IncidenciaSolar, string> = {
  sem: "Sem sol",
  manha: "Manhã",
  tarde: "Tarde",
  "dia-todo": "Dia todo",
};

export interface ResumoDaCapacidade {
  /** Aparelhos com essa capacidade exata. */
  total: number;
  /** Quantos desses declararam Classe A em ao menos uma Variante. */
  classeA: number;
}

interface Props {
  /** Aparelhos e eficiência por capacidade comercial, calculados no build. */
  resumos: Record<string, ResumoDaCapacidade>;
}

function respostasPara(
  area: number,
  sol: IncidenciaSolar,
): RespostasAssistente {
  return {
    ambiente: "sala",
    area: { forma: "metros", area },
    sol,
    pessoas: "1",
    eletronicos: 0,
    lampadas: 0,
    janelas: 2,
  };
}

/** O Assistente lê o mesmo contrato `forma`/`area`/`sol` do resto do site. */
function hrefDoAssistente(area: number, sol: IncidenciaSolar): string {
  const busca = escreverEstadoAssistente({ forma: "metros", area, sol });
  return `/assistente/?${busca.toString()}`;
}

export default function SimuladorHero({ resumos }: Props) {
  const [area, setArea] = useState(AREA_PADRAO);
  const [sol, setSol] = useState<IncidenciaSolar>(SOL_PADRAO);

  const recomendacao = calcularAssistente(respostasPara(area, sol));
  const capacidade = recomendacao.capacidadeRecomendadaBtu ?? 60000;
  const resumo = resumos[String(capacidade)] ?? { total: 0, classeA: 0 };
  const hrefCatalogo = `/aparelhos/?btu=${capacidade}`;

  // O card do hero (ticket 120) escuta a capacidade no documento. O evento sai
  // no mount e a cada mudança — inclusive quando a capacidade não tem card,
  // caso em que o script do card só aplica o esmaecido. A ilha é a única região
  // viva do hero; o card não anuncia a troca para leitores de tela.
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("capacidade-hero", {
        detail: { capacidadeBtu: capacidade },
      }),
    );
  }, [capacidade]);

  return (
    <section className="hero-simulador" aria-labelledby="hero-simulador-titulo">
      <div className="hero-simulador-cabecalho">
        <h2 className="hero-simulador-titulo" id="hero-simulador-titulo">
          Descubra quantos BTUs o seu ambiente precisa
        </h2>
        <p className="hero-simulador-apoio">
          A área e o sol já bastam para uma primeira estimativa.
        </p>
      </div>

      <div className="hero-simulador-controles">
        <div className="hero-area">
          <div className="hero-area-topo">
            <label className="hero-area-rotulo" htmlFor="hero-area">
              Área
            </label>
            <span className="hero-area-valor">
              <span className="hero-area-valor-pilula">
                {formatarNumero(area)} m²
              </span>
            </span>
          </div>
          <div className="hero-area-trilho">
            <span
              className="hero-area-preenchimento"
              style={{ width: posicaoNoTrilho(area) }}
              aria-hidden="true"
            />
            <span className="hero-area-marcas" aria-hidden="true">
              {MARCAS_AREA.map((marca) => (
                <span key={marca} style={{ left: posicaoNoTrilho(marca) }} />
              ))}
            </span>
            <input
              id="hero-area"
              className="hero-area-campo"
              type="range"
              min={AREA_MINIMA}
              max={AREA_MAXIMA}
              step={1}
              value={area}
              aria-valuetext={`${formatarNumero(area)} metros quadrados`}
              onChange={(evento) => setArea(Number(evento.target.value))}
            />
          </div>
          <div className="hero-area-limites" aria-hidden="true">
            <span>{AREA_MINIMA} m²</span>
            <span>{AREA_MAXIMA} m²</span>
          </div>
        </div>

        <fieldset className="hero-sol">
          <legend className="hero-sol-rotulo">
            <svg
              className="icone"
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              {CAMINHOS_SOL.map((caminho) => (
                <path key={caminho} d={caminho} />
              ))}
            </svg>
            Incidência de sol
          </legend>
          <div className="hero-sol-opcoes">
            {SOL.map((opcao) => (
              <button
                key={opcao}
                className="hero-sol-opcao"
                type="button"
                aria-pressed={sol === opcao}
                onClick={() => setSol(opcao)}
              >
                {ROTULOS_SOL_CURTOS[opcao]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="hero-simulador-resultado">
        {/* A capacidade é o único dado que muda com o controle; a conta
            aberta fica fora da região viva para não ser relida a cada passo. */}
        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {`Capacidade recomendada: ${formatarBtu(capacidade)} BTU/h`}
        </p>
        <p className="hero-simulador-etiqueta">Capacidade recomendada</p>
        <p className="hero-simulador-leitura">
          <strong key={capacidade} className="hero-simulador-numero">
            {formatarBtu(capacidade)}
          </strong>
          <span className="hero-simulador-unidade">BTU/h</span>
        </p>
        <p className="hero-simulador-contagem">
          {`${formatarBtu(resumo.total)} ${
            resumo.total === 1 ? "aparelho" : "aparelhos"
          } de ${formatarBtu(capacidade)} BTU/h · ${formatarBtu(
            resumo.classeA,
          )} com Classe A`}
        </p>
        <dl className="hero-simulador-calculo">
          <div>
            <dt>Área × sol</dt>
            <dd>
              {formatarNumero(area)} m² × {formatarBtu(TAXAS_SOL[sol])} BTU/h/m²
            </dd>
          </div>
          <div>
            <dt>Capacidade calculada</dt>
            <dd>{formatarBtu(recomendacao.capacidadeCalculadaBtu)} BTU/h</dd>
          </div>
          <div>
            <dt>Faixa comercial</dt>
            <dd>{formatarBtu(capacidade)} BTU/h</dd>
          </div>
        </dl>
        <div className="hero-simulador-acoes">
          <a
            className="botao botao-primario"
            href={hrefDoAssistente(area, sol)}
            data-astro-prefetch=""
          >
            Continuar no Assistente
            <svg
              className="icone"
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              {CAMINHOS_SETA.map((caminho) => (
                <path key={caminho} d={caminho} />
              ))}
            </svg>
          </a>
          <a
            className="botao botao-secundario"
            href={hrefCatalogo}
            data-astro-prefetch=""
          >
            Ver aparelhos de {formatarBtu(capacidade)} BTU/h
          </a>
          <p className="hero-simulador-nota">
            Estimativa de mercado, não é cálculo de carga térmica.{" "}
            <a href="/assistente/" data-astro-prefetch="">
              Ajustar os outros fatores no Assistente
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
