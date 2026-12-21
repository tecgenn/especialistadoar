import { useEffect, useState } from "react";
import {
  AMBIENTES,
  AREA_POR_REFERENCIA,
  calcularAssistente,
  type EstadoAssistente,
  escreverEstadoAssistente,
  FAIXAS_PESSOAS,
  type FaixaPessoas,
  FORMAS_AREA,
  type FormaAreaNome,
  formatarBtu,
  formatarNumero,
  lerEstadoAssistente,
  REFERENCIAS,
  type RecomendacaoAssistente,
  type ReferenciaArea,
  ROTULOS_AMBIENTE,
  ROTULOS_CONFIANCA,
  ROTULOS_PESSOAS,
  ROTULOS_REFERENCIA,
  ROTULOS_SOL,
  respostasDe,
  SOL_RESPOSTAS,
  type SolResposta,
} from "../lib/assistente.ts";
import type { CartaoComImagem } from "../lib/cartao-aparelho.ts";
import { caminhosDoIcone, type NomeDeIcone } from "../lib/icones.ts";
import CartaoAparelhoIsla from "./cartao-aparelho/CartaoAparelhoIsla.tsx";

/**
 * PROTÓTIPO — Fase 16, extensão do Assistente (descartável).
 *
 * Duas variantes da separação das etapas e do status de preenchimento,
 * trocáveis por `?variant=A|B`:
 *   A — cabeçalho de etapa forte (número em tile + nome + status) e status
 *       sempre visível desde o início;
 *   B — mesmo cabeçalho, mas o destaque e o texto de status só aparecem depois
 *       da primeira resposta; antes disso as etapas ficam neutras.
 *
 * Usa o motor real e os mesmos componentes do Assistente. Nada aqui vai para
 * produção.
 */

type Variante = "A" | "B";

const NOMES_VARIANTE: Record<Variante, string> = {
  A: "Cabeçalho forte + status sempre visível",
  B: "Destaque só depois do primeiro clique",
};

/** Ícones distintos de cada incidência de sol (ticket 135). */
const ICONES_SOL: Record<SolResposta, NomeDeIcone> = {
  sem: "sem-sol",
  manha: "manha",
  tarde: "tarde",
  "dia-todo": "sol",
  "nao-sei": "ajuda",
};

/** Rótulos curtos do controle segmentado de pessoas (ticket 135). */
const ROTULOS_SEGMENTO: Record<FaixaPessoas, string> = {
  "1": "1",
  "2": "2",
  "3-4": "3–4",
  "5-6": "5–6",
  "7+": "7+",
};

const TITULOS: Record<number, string> = {
  0: "Onde este aparelho vai ficar e como bate o sol?",
  1: "Qual é o tamanho e quantas pessoas usam?",
  2: "O que mais gera calor no ambiente?",
  3: "Sua capacidade recomendada",
};

/** Os três grupos numerados da página única; o resultado é o painel lateral. */
const GRUPOS = [
  { indice: "01", nome: "Ambiente e sol", titulo: 0 },
  { indice: "02", nome: "Tamanho e pessoas", titulo: 1 },
  { indice: "03", nome: "Equipamentos", titulo: 2 },
] as const;

/** Ícone de linha decorativo: a geometria vem do conjunto do ticket 68. */
function Icone({ nome }: { nome: NomeDeIcone }) {
  return (
    <svg
      className="icone"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {caminhosDoIcone(nome).map((caminho) => (
        <path key={caminho} d={caminho} />
      ))}
    </svg>
  );
}

const MENOS = caminhosDoIcone("menos");
const MAIS = caminhosDoIcone("mais");

function Seta({
  caminhos,
  nome,
}: {
  caminhos: readonly string[];
  nome: string;
}) {
  return (
    <svg
      className="icone"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-seta={nome}
    >
      {caminhos.map((caminho) => (
        <path key={caminho} d={caminho} />
      ))}
    </svg>
  );
}

function CartaoEscolha({
  titulo,
  descricao,
  icone,
  ativo,
  aoEscolher,
  variante = "compacto",
}: {
  titulo: string;
  descricao?: string;
  icone: NomeDeIcone;
  ativo: boolean;
  aoEscolher: () => void;
  variante?: "compacto" | "descritivo";
}) {
  const compacto = variante === "compacto";
  return (
    <button
      type="button"
      className={
        compacto
          ? "assistente-cartao"
          : "assistente-cartao assistente-cartao-referencia"
      }
      aria-pressed={ativo}
      onClick={aoEscolher}
    >
      <span className="assistente-cartao-icone">
        <Icone nome={icone} />
      </span>
      {compacto ? (
        <span className="assistente-cartao-titulo">{titulo}</span>
      ) : (
        <span className="assistente-cartao-corpo">
          <span className="assistente-cartao-titulo">{titulo}</span>
          {descricao === undefined ? null : (
            <span className="assistente-cartao-descricao">{descricao}</span>
          )}
        </span>
      )}
    </button>
  );
}

function Contador({
  rotulo,
  icone,
  valor,
  aoMenos,
  aoMais,
}: {
  rotulo: string;
  icone: NomeDeIcone;
  valor: number;
  aoMenos: () => void;
  aoMais: () => void;
}) {
  return (
    <div className="assistente-contador">
      <span className="assistente-contador-rotulo">
        <Icone nome={icone} />
        {rotulo}
      </span>
      <div className="assistente-contador-botoes">
        <button
          type="button"
          className="assistente-contador-botao"
          aria-label={`Menos ${rotulo.toLowerCase()}`}
          onClick={aoMenos}
        >
          <Seta caminhos={MENOS} nome="menos" />
        </button>
        <span className="assistente-contador-valor" aria-live="polite">
          {valor}
        </span>
        <button
          type="button"
          className="assistente-contador-botao"
          aria-label={`Mais ${rotulo.toLowerCase()}`}
          onClick={aoMais}
        >
          <Seta caminhos={MAIS} nome="mais" />
        </button>
      </div>
    </div>
  );
}

/**
 * Os CTAs do resultado (tickets 42 e 122): os Aparelhos em destaque da mesma
 * lista da home — até quatro, no Cartão de Aparelho `compacto` com foto — e o
 * caminho para a tabela já filtrada por `?btu=X`, que desliga os filtros padrão
 * (ADR-0019). A lista é montada no build; sem Análise + Oferta na capacidade, o
 * bloco fica só com o botão da tabela, nunca vazio.
 */
function CartoesDestaques({
  capacidadeBtu,
  cartoes,
  alternativa = false,
}: {
  capacidadeBtu: number;
  cartoes: readonly CartaoComImagem[];
  alternativa?: boolean;
}) {
  const capacidade = formatarBtu(capacidadeBtu);

  return (
    <section
      className={`assistente-analisados${alternativa ? " assistente-alternativa" : ""}`}
    >
      {alternativa || cartoes.length > 0 ? (
        <h3 className="assistente-analisados-titulo">
          {alternativa
            ? `Duas unidades de ${capacidade} BTU/h`
            : `Aparelhos em destaque de ${capacidade} BTU/h`}
        </h3>
      ) : null}
      {alternativa ? (
        <p className="assistente-analisados-texto">
          Alternativa prática: dividir o ambiente em duas unidades de{" "}
          {capacidade} BTU/h.
        </p>
      ) : null}
      {cartoes.length === 0 ? null : (
        <ul className="assistente-analisados-lista">
          {cartoes.map(({ cartao, imagem }) => (
            <li key={cartao.aparelhoId}>
              <CartaoAparelhoIsla cartao={cartao} imagem={imagem} />
            </li>
          ))}
        </ul>
      )}
      <a
        className="botao assistente-analisados-tabela"
        href={`/aparelhos/?btu=${capacidadeBtu}`}
        data-astro-prefetch=""
      >
        Ver todos os aparelhos de {capacidade} BTU/h
      </a>
    </section>
  );
}

/** A leitura do resultado (ticket 140): a mesma de hoje, agora no painel. */
function LeituraPrincipal({
  recomendacao,
}: {
  recomendacao: RecomendacaoAssistente;
}) {
  return (
    <>
      <p className="assistente-capacidade">
        {recomendacao.capacidadeRecomendadaBtu === null
          ? "Mais de uma unidade (acima de 60.000 BTU/h)"
          : `${formatarBtu(recomendacao.capacidadeRecomendadaBtu)} BTU/h`}
      </p>
      <p className="assistente-capacidade-rotulo">
        Capacidade comercial estimada
      </p>

      <p
        className="assistente-confianca"
        data-confianca={recomendacao.confianca}
      >
        {ROTULOS_CONFIANCA[recomendacao.confianca]}
      </p>

      <p className="assistente-explicacao">{recomendacao.explicacao}</p>

      <div className="assistente-fatores-bloco">
        <h3>Fatores usados</h3>
        <ul className="assistente-fatores">
          {recomendacao.fatores.map((fator) => (
            <li key={fator.chave}>
              <span className="assistente-fator-rotulo">{fator.rotulo}</span>
              <span className="assistente-fator-detalhe">{fator.detalhe}</span>
              <span className="assistente-fator-btu">
                {fator.btu > 0 ? `+${formatarBtu(fator.btu)} BTU/h` : "—"}
              </span>
            </li>
          ))}
        </ul>
        <p className="assistente-soma">
          Soma dos fatores:{" "}
          <strong>
            {formatarBtu(recomendacao.capacidadeCalculadaBtu)} BTU/h
          </strong>
          . Área considerada: {formatarNumero(recomendacao.areaM2)} m².
        </p>
      </div>
    </>
  );
}

/** Suposições, orientações, nota de tipo e aviso, abaixo das duas colunas. */
function ExtrasResultado({
  recomendacao,
}: {
  recomendacao: RecomendacaoAssistente;
}) {
  return (
    <>
      <div className="assistente-extra-duas">
        {recomendacao.suposicoes.length === 0 ? null : (
          <div className="assistente-suposicoes">
            <h3>O que assumimos</h3>
            <ul>
              {recomendacao.suposicoes.map((suposicao) => (
                <li key={suposicao}>{suposicao}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="assistente-orientacoes">
          <h3>Como escolher e instalar</h3>
          <dl>
            <dt>Tipo indicado</dt>
            <dd>{recomendacao.orientacoes.tipo}</dd>
            <dt>Inverter</dt>
            <dd>{recomendacao.orientacoes.inverter}</dd>
            <dt>Instalação</dt>
            <dd>{recomendacao.orientacoes.instalacao}</dd>
            <dt>Vedação</dt>
            <dd>{recomendacao.orientacoes.vedacao}</dd>
            <dt>Limpeza</dt>
            <dd>{recomendacao.orientacoes.limpeza}</dd>
          </dl>
        </div>
      </div>

      <p className="assistente-nota-tipo">
        Janela e portátil não são recomendados como primeira escolha.
      </p>

      <div className="aviso assistente-aviso">
        <p className="aviso-texto">
          Esta é uma estimativa calculada por uma heurística de mercado, não um
          dado oficial do INMETRO nem um cálculo de carga térmica.
          {recomendacao.avaliacaoTecnica
            ? " Pelas características do ambiente, procure uma avaliação técnica antes de comprar."
            : ""}
        </p>
      </div>
    </>
  );
}

function numeroDoTexto(texto: string): number | undefined {
  const limpo = texto.trim().replace(",", ".");
  if (limpo === "") {
    return undefined;
  }
  const valor = Number(limpo);
  return Number.isFinite(valor) ? valor : undefined;
}

/** Mapa build-time de cartões por capacidade, vindo da página Astro. */
interface AssistenteProps {
  cartoes?: ReadonlyMap<number, readonly CartaoComImagem[]>;
}

export default function Assistente({
  cartoes = new Map<number, readonly CartaoComImagem[]>(),
}: AssistenteProps) {
  const [variante, setVariante] = useState<Variante>("A");
  const [estado, setEstado] = useState<EstadoAssistente>({});
  const [formArea, setFormArea] = useState<FormaAreaNome>("metros");
  const [areaTexto, setAreaTexto] = useState("");
  const [larguraTexto, setLarguraTexto] = useState("");
  const [comprimentoTexto, setComprimentoTexto] = useState("");

  useEffect(() => {
    const lerDaUrl = () => {
      const parametros = new URLSearchParams(window.location.search);
      const lido = lerEstadoAssistente(parametros);
      setVariante(parametros.get("variant") === "B" ? "B" : "A");
      setEstado(lido);
      setFormArea(lido.forma ?? "metros");
      setAreaTexto(lido.area === undefined ? "" : String(lido.area));
      setLarguraTexto(lido.largura === undefined ? "" : String(lido.largura));
      setComprimentoTexto(
        lido.comprimento === undefined ? "" : String(lido.comprimento),
      );
    };
    lerDaUrl();
    window.addEventListener("popstate", lerDaUrl);
    return () => window.removeEventListener("popstate", lerDaUrl);
  }, []);

  function trocarVariante(nova: Variante) {
    const params = new URLSearchParams(window.location.search);
    params.set("variant", nova);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${params.toString()}`,
    );
    setVariante(nova);
  }

  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      const alvo = evento.target as HTMLElement | null;
      if (
        alvo !== null &&
        (alvo.tagName === "INPUT" ||
          alvo.tagName === "TEXTAREA" ||
          alvo.isContentEditable)
      ) {
        return;
      }
      if (evento.key === "ArrowLeft") {
        trocarVariante(variante === "A" ? "B" : "A");
      } else if (evento.key === "ArrowRight") {
        trocarVariante(variante === "A" ? "B" : "A");
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [variante]);

  function atualizar(parcial: Partial<EstadoAssistente>) {
    setEstado((anterior) => {
      const proximo = { ...anterior, ...parcial };
      const parametros = escreverEstadoAssistente(proximo);
      const varianteAtual = new URLSearchParams(window.location.search).get(
        "variant",
      );
      if (varianteAtual !== null) {
        parametros.set("variant", varianteAtual);
      }
      const busca = parametros.toString();
      const url = `${window.location.pathname}${busca === "" ? "" : `?${busca}`}`;
      window.history.replaceState(null, "", url);
      return proximo;
    });
  }

  function escolherAmbiente(ambiente: (typeof AMBIENTES)[number]) {
    atualizar({ ambiente });
  }

  function escolherSol(sol: SolResposta) {
    atualizar({ sol });
  }

  function escolherForma(forma: FormaAreaNome) {
    setFormArea(forma);
    if (forma === "metros") {
      const area = numeroDoTexto(areaTexto);
      atualizar({
        forma: "metros",
        area: area !== undefined && area > 0 ? area : undefined,
        largura: undefined,
        comprimento: undefined,
        referencia: undefined,
      });
    } else if (forma === "dimensoes") {
      const largura = numeroDoTexto(larguraTexto);
      const comprimento = numeroDoTexto(comprimentoTexto);
      atualizar({
        forma: "dimensoes",
        largura: largura !== undefined && largura > 0 ? largura : undefined,
        comprimento:
          comprimento !== undefined && comprimento > 0
            ? comprimento
            : undefined,
        area: undefined,
        referencia: undefined,
      });
    } else {
      atualizar({
        forma: "referencia",
        referencia: undefined,
        area: undefined,
        largura: undefined,
        comprimento: undefined,
      });
    }
  }

  function mudarAreaTexto(valor: string) {
    setAreaTexto(valor);
    const area = numeroDoTexto(valor);
    if (area !== undefined && area > 0) {
      atualizar({
        forma: "metros",
        area,
        largura: undefined,
        comprimento: undefined,
        referencia: undefined,
      });
    } else {
      atualizar({ area: undefined });
    }
  }

  function mudarLarguraTexto(valor: string) {
    setLarguraTexto(valor);
    const largura = numeroDoTexto(valor);
    const comprimento = numeroDoTexto(comprimentoTexto);
    if (
      largura !== undefined &&
      largura > 0 &&
      comprimento !== undefined &&
      comprimento > 0
    ) {
      atualizar({
        forma: "dimensoes",
        largura,
        comprimento,
        area: undefined,
        referencia: undefined,
      });
    } else {
      atualizar({ largura: undefined });
    }
  }

  function mudarComprimentoTexto(valor: string) {
    setComprimentoTexto(valor);
    const comprimento = numeroDoTexto(valor);
    const largura = numeroDoTexto(larguraTexto);
    if (
      largura !== undefined &&
      largura > 0 &&
      comprimento !== undefined &&
      comprimento > 0
    ) {
      atualizar({
        forma: "dimensoes",
        largura,
        comprimento,
        area: undefined,
        referencia: undefined,
      });
    } else {
      atualizar({ comprimento: undefined });
    }
  }

  function escolherReferencia(referencia: ReferenciaArea) {
    atualizar({
      forma: "referencia",
      referencia,
      area: undefined,
      largura: undefined,
      comprimento: undefined,
    });
  }

  function escolherPessoas(pessoas: FaixaPessoas) {
    atualizar({ pessoas });
  }

  function ajustarContagem(
    campo: "eletronicos" | "lampadas" | "janelas",
    delta: number,
  ) {
    const valor = Math.max(0, (estado[campo] ?? 0) + delta);
    if (campo === "eletronicos") {
      atualizar({ eletronicos: valor });
    } else if (campo === "lampadas") {
      atualizar({ lampadas: valor });
    } else {
      atualizar({ janelas: valor });
    }
  }

  function recomecar() {
    setEstado({});
    setFormArea("metros");
    setAreaTexto("");
    setLarguraTexto("");
    setComprimentoTexto("");
    const params = new URLSearchParams(window.location.search);
    params.delete("ambiente");
    params.delete("forma");
    params.delete("area");
    params.delete("largura");
    params.delete("comprimento");
    params.delete("referencia");
    params.delete("sol");
    params.delete("pessoas");
    params.delete("eletronicos");
    params.delete("lampadas");
    params.delete("janelas");
    const busca = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${busca === "" ? "" : `?${busca}`}`,
    );
  }

  const estadoComContadores: EstadoAssistente = {
    ...estado,
    eletronicos: estado.eletronicos ?? 0,
    lampadas: estado.lampadas ?? 0,
    janelas: estado.janelas ?? 0,
  };
  const respostas = respostasDe(estadoComContadores);
  const recomendacao =
    respostas === null ? null : calcularAssistente(respostas);
  const completo = recomendacao !== null;

  const areaInformada =
    (estado.area ?? 0) > 0 ||
    estado.referencia !== undefined ||
    ((estado.largura ?? 0) > 0 && (estado.comprimento ?? 0) > 0);
  const faltasPor = [
    (estado.ambiente === undefined ? 1 : 0) +
      (estado.sol === undefined ? 1 : 0),
    (areaInformada ? 0 : 1) + (estado.pessoas === undefined ? 1 : 0),
    0,
  ];
  const iniciou = Object.values(estado).some((valor) => valor !== undefined);

  function statusDoGrupo(indice: number) {
    if (indice === 2) {
      return (
        <span className="assistente-grupo-status" data-estado="opcional">
          Opcional
        </span>
      );
    }
    const faltam = faltasPor[indice] ?? 0;
    if (faltam === 0) {
      return (
        <span className="assistente-grupo-status" data-estado="completo">
          <Icone nome="check" />
          Completo
        </span>
      );
    }
    return (
      <span className="assistente-grupo-status" data-estado="falta">
        Faltam {faltam} {faltam === 1 ? "resposta" : "respostas"}
      </span>
    );
  }

  function cabecalhoGrupo(indice: number) {
    const grupo = GRUPOS[indice];
    if (grupo === undefined) {
      return null;
    }
    const mostrarStatus = variante === "A" || iniciou;
    const faltam = faltasPor[indice] ?? 0;
    const estadoGrupo =
      indice === 2 ? "opcional" : faltam === 0 ? "completo" : "falta";
    return (
      <div className="assistente-grupo-cabecalho">
        <p className="assistente-grupo-numero" data-grupo-estado={estadoGrupo}>
          <span className="assistente-grupo-indice" aria-hidden="true">
            {grupo.indice}
          </span>
          {grupo.nome}
        </p>
        {mostrarStatus ? statusDoGrupo(indice) : null}
      </div>
    );
  }

  return (
    <section className={`assistente proto-fase16 proto-variante-${variante.toLowerCase()}`}>
      <div className="assistente-layout">
        <div className="assistente-perguntas">
          <section
            className="assistente-secao"
            aria-labelledby="assistente-titulo-1"
          >
            {cabecalhoGrupo(0)}
            <h2
              id="assistente-titulo-1"
              className="assistente-titulo assistente-secao-titulo"
            >
              {TITULOS[0]}
            </h2>

            <fieldset className="assistente-grupo">
              <legend className="assistente-legenda">
                Onde você vai usar o ar-condicionado?
              </legend>
              <div className="assistente-cartoes assistente-cartoes-ambiente">
                {AMBIENTES.map((ambiente) => (
                  <CartaoEscolha
                    key={ambiente}
                    titulo={ROTULOS_AMBIENTE[ambiente]}
                    icone={ambiente}
                    ativo={estado.ambiente === ambiente}
                    aoEscolher={() => escolherAmbiente(ambiente)}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="assistente-grupo">
              <legend className="assistente-legenda">
                Qual é a incidência de sol?
              </legend>
              <div className="assistente-cartoes assistente-cartoes-sol">
                {SOL_RESPOSTAS.map((sol) => (
                  <CartaoEscolha
                    key={sol}
                    titulo={ROTULOS_SOL[sol]}
                    icone={ICONES_SOL[sol]}
                    ativo={estado.sol === sol}
                    aoEscolher={() => escolherSol(sol)}
                  />
                ))}
              </div>
              <p className="assistente-nota-sol">
                Não sei: assumimos sol à tarde, a opção conservadora.
              </p>
            </fieldset>
          </section>

          <section
            className="assistente-secao"
            aria-labelledby="assistente-titulo-2"
          >
            {cabecalhoGrupo(1)}
            <h2
              id="assistente-titulo-2"
              className="assistente-titulo assistente-secao-titulo"
            >
              {TITULOS[1]}
            </h2>

            <fieldset className="assistente-grupo">
              <legend className="assistente-legenda">
                Qual é o tamanho do ambiente?
              </legend>
              {/* biome-ignore lint/a11y/useSemanticElements: grupo de botões de forma dentro do fieldset da área, que já tem legenda própria */}
              <div
                className="assistente-formas"
                role="group"
                aria-label="Como informar a área"
              >
                {FORMAS_AREA.map((forma) => (
                  <button
                    key={forma}
                    type="button"
                    className="botao botao-secundario assistente-forma"
                    aria-pressed={formArea === forma}
                    onClick={() => escolherForma(forma)}
                  >
                    {forma === "metros"
                      ? "Tenho a metragem (m²)"
                      : forma === "dimensoes"
                        ? "Tenho largura × comprimento"
                        : "Não sei as medidas"}
                  </button>
                ))}
              </div>

              <div className="assistente-campos">
                {formArea === "metros" ? (
                  <div className="campo assistente-campo">
                    <label className="campo-rotulo" htmlFor="assistente-area">
                      Área em metros quadrados
                    </label>
                    <div className="campo-controle">
                      <input
                        id="assistente-area"
                        className="campo-entrada"
                        type="number"
                        inputMode="decimal"
                        min="1"
                        step="0.5"
                        value={areaTexto}
                        onChange={(evento) =>
                          mudarAreaTexto(evento.target.value)
                        }
                      />
                      <span className="campo-sufixo" aria-hidden="true">
                        m²
                      </span>
                    </div>
                  </div>
                ) : null}

                {formArea === "dimensoes" ? (
                  <div className="assistente-dimensoes">
                    <div className="campo assistente-campo">
                      <label
                        className="campo-rotulo"
                        htmlFor="assistente-largura"
                      >
                        Largura (m)
                      </label>
                      <div className="campo-controle">
                        <input
                          id="assistente-largura"
                          className="campo-entrada"
                          type="number"
                          inputMode="decimal"
                          min="1"
                          step="0.5"
                          value={larguraTexto}
                          onChange={(evento) =>
                            mudarLarguraTexto(evento.target.value)
                          }
                        />
                        <span className="campo-sufixo" aria-hidden="true">
                          m
                        </span>
                      </div>
                    </div>
                    <div className="campo assistente-campo">
                      <label
                        className="campo-rotulo"
                        htmlFor="assistente-comprimento"
                      >
                        Comprimento (m)
                      </label>
                      <div className="campo-controle">
                        <input
                          id="assistente-comprimento"
                          className="campo-entrada"
                          type="number"
                          inputMode="decimal"
                          min="1"
                          step="0.5"
                          value={comprimentoTexto}
                          onChange={(evento) =>
                            mudarComprimentoTexto(evento.target.value)
                          }
                        />
                        <span className="campo-sufixo" aria-hidden="true">
                          m
                        </span>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {formArea === "referencia" ? (
                <div className="assistente-referencias">
                  {REFERENCIAS.map((referencia) => (
                    <CartaoEscolha
                      key={referencia}
                      titulo={ROTULOS_REFERENCIA[referencia]}
                      descricao={`Cerca de ${AREA_POR_REFERENCIA[referencia]} m² — estimativa visual.`}
                      icone="camadas"
                      ativo={estado.referencia === referencia}
                      aoEscolher={() => escolherReferencia(referencia)}
                      variante="descritivo"
                    />
                  ))}
                </div>
              ) : null}
            </fieldset>

            <fieldset className="assistente-grupo">
              <legend className="assistente-legenda">
                Quantas pessoas usam o ambiente?
              </legend>
              <div className="assistente-segmentado">
                {FAIXAS_PESSOAS.map((faixa) => (
                  <button
                    key={faixa}
                    type="button"
                    className="assistente-segmento"
                    aria-pressed={estado.pessoas === faixa}
                    aria-label={ROTULOS_PESSOAS[faixa]}
                    onClick={() => escolherPessoas(faixa)}
                  >
                    {ROTULOS_SEGMENTO[faixa]}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>

          <section
            className="assistente-secao"
            aria-labelledby="assistente-titulo-3"
          >
            {cabecalhoGrupo(2)}
            <h2
              id="assistente-titulo-3"
              className="assistente-titulo assistente-secao-titulo"
            >
              {TITULOS[2]}
            </h2>

            <p className="assistente-ajuda">
              Conte o que fica ligado no ambiente. Pode deixar em zero o que não
              existir.
            </p>
            <div className="assistente-contadores">
              <Contador
                rotulo="Eletrônicos"
                icone="eletronicos"
                valor={estado.eletronicos ?? 0}
                aoMenos={() => ajustarContagem("eletronicos", -1)}
                aoMais={() => ajustarContagem("eletronicos", 1)}
              />
              <Contador
                rotulo="Lâmpadas"
                icone="lampada"
                valor={estado.lampadas ?? 0}
                aoMenos={() => ajustarContagem("lampadas", -1)}
                aoMais={() => ajustarContagem("lampadas", 1)}
              />
              <Contador
                rotulo="Janelas"
                icone="janela"
                valor={estado.janelas ?? 0}
                aoMenos={() => ajustarContagem("janelas", -1)}
                aoMais={() => ajustarContagem("janelas", 1)}
              />
            </div>
          </section>
        </div>

        <aside
          className="assistente-resultado-lateral"
          aria-labelledby="assistente-resultado-titulo"
        >
          <div className="assistente-resultado-quadro">
            <h2
              id="assistente-resultado-titulo"
              className="assistente-titulo assistente-resultado-titulo"
            >
              {TITULOS[3]}
            </h2>
            <div
              className="assistente-resultado-leitura"
              role="status"
              aria-live="polite"
            >
              {completo && recomendacao !== null ? (
                <LeituraPrincipal recomendacao={recomendacao} />
              ) : (
                <div className="assistente-resultado-espera">
                  <p
                    className="assistente-capacidade assistente-travessao"
                    aria-hidden="true"
                  >
                    —
                  </p>
                  <p className="assistente-capacidade-rotulo assistente-rotulo-sem-topo">
                    Capacidade comercial estimada
                  </p>
                  <p className="assistente-espera-texto">
                    Complete as respostas para ver a recomendação.
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {completo && recomendacao !== null ? (
        <>
          <div className="assistente-resultado-extra">
            <ExtrasResultado recomendacao={recomendacao} />
          </div>

          <div className="assistente-resultado-vitrine">
            {recomendacao.capacidadeRecomendadaBtu === null ? null : (
              <>
                <CartoesDestaques
                  capacidadeBtu={recomendacao.capacidadeRecomendadaBtu}
                  cartoes={
                    cartoes.get(recomendacao.capacidadeRecomendadaBtu) ?? []
                  }
                />
                {recomendacao.alternativaDividida === null ? null : (
                  <CartoesDestaques
                    capacidadeBtu={
                      recomendacao.alternativaDividida.capacidadeBtu
                    }
                    cartoes={
                      cartoes.get(
                        recomendacao.alternativaDividida.capacidadeBtu,
                      ) ?? []
                    }
                    alternativa
                  />
                )}
              </>
            )}
          </div>

          <div className="assistente-acoes">
            <button
              type="button"
              className="botao botao-secundario"
              onClick={recomecar}
            >
              Recomeçar
            </button>
          </div>
        </>
      ) : null}

      <div className="proto-switcher" role="group" aria-label="Variante do protótipo">
        <button
          type="button"
          className="proto-switcher-seta"
          onClick={() => trocarVariante(variante === "A" ? "B" : "A")}
          aria-label="Variante anterior"
        >
          ←
        </button>
        <span className="proto-switcher-rotulo">
          {variante} — {NOMES_VARIANTE[variante]}
        </span>
        <button
          type="button"
          className="proto-switcher-seta"
          onClick={() => trocarVariante(variante === "A" ? "B" : "A")}
          aria-label="Próxima variante"
        >
          →
        </button>
      </div>
    </section>
  );
}
