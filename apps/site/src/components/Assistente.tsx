import { useCallback, useEffect, useRef, useState } from "react";
import {
  AMBIENTES,
  AREA_POR_REFERENCIA,
  calcularAssistente,
  type EstadoAssistente,
  escreverEstadoAssistente,
  etapaInicial,
  FAIXAS_PESSOAS,
  type FaixaPessoas,
  FORMAS_AREA,
  type FormaAreaNome,
  formatarBtu,
  formatarNumero,
  lerEstadoAssistente,
  REFERENCIAS,
  type ReferenciaArea,
  type RespostasAssistente,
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
 * A ilha do Assistente (ticket 41). Ela **não calcula**: coleta respostas em
 * três etapas (ticket 136) e renderiza a Recomendação do Assistente vinda do
 * módulo puro `src/lib/assistente.ts`. O estado inteiro vive na URL, então
 * recarregar e compartilhar preservam o resultado (mesmo contrato da consulta,
 * ADR-0008/0019).
 */
const TOTAL_ETAPAS = 3;
const SEGMENTOS = [0, 1, 2] as const;

/** As três etapas nomeadas do trilho; o Resultado é o quarto marco. */
const ETAPAS_TRILHO = [
  { indice: 0, rotulo: "Ambiente e sol" },
  { indice: 1, rotulo: "Tamanho e pessoas" },
  { indice: 2, rotulo: "Equipamentos" },
] as const;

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
const VOLTAR = caminhosDoIcone("seta-esquerda");
const AVANCAR = caminhosDoIcone("seta-direita");
const ALERTA = caminhosDoIcone("alerta");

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

function numeroDoTexto(texto: string): number | undefined {
  const limpo = texto.trim().replace(",", ".");
  if (limpo === "") {
    return undefined;
  }
  const valor = Number(limpo);
  return Number.isFinite(valor) ? valor : undefined;
}

function numeroMaiorQueZero(texto: string): boolean {
  const valor = numeroDoTexto(texto);
  return valor !== undefined && valor > 0;
}

function focarPrimeiroBotao(container: HTMLElement | null) {
  container?.querySelector<HTMLButtonElement>("button")?.focus();
}

/** Mapa build-time de cartões por capacidade, vindo da página Astro. */
interface AssistenteProps {
  cartoes?: ReadonlyMap<number, readonly CartaoComImagem[]>;
}

export default function Assistente({
  cartoes = new Map<number, readonly CartaoComImagem[]>(),
}: AssistenteProps) {
  const [estado, setEstado] = useState<EstadoAssistente>({});
  const [tela, setTela] = useState(0);
  const [formArea, setFormArea] = useState<FormaAreaNome>("metros");
  const [areaTexto, setAreaTexto] = useState("");
  const [larguraTexto, setLarguraTexto] = useState("");
  const [comprimentoTexto, setComprimentoTexto] = useState("");
  const [erroAmbiente, setErroAmbiente] = useState<string | null>(null);
  const [erroSol, setErroSol] = useState<string | null>(null);
  const [erroArea, setErroArea] = useState<string | null>(null);
  const [erroReferencia, setErroReferencia] = useState<string | null>(null);
  const [erroLargura, setErroLargura] = useState<string | null>(null);
  const [erroComprimento, setErroComprimento] = useState<string | null>(null);
  const [erroPessoas, setErroPessoas] = useState<string | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const ambienteRef = useRef<HTMLDivElement>(null);
  const solRef = useRef<HTMLDivElement>(null);
  const referenciasRef = useRef<HTMLDivElement>(null);
  const pessoasRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLInputElement>(null);
  const larguraRef = useRef<HTMLInputElement>(null);
  const comprimentoRef = useRef<HTMLInputElement>(null);
  const primeiraRenderizacao = useRef(true);

  const limparErros = useCallback(() => {
    setErroAmbiente(null);
    setErroSol(null);
    setErroArea(null);
    setErroReferencia(null);
    setErroLargura(null);
    setErroComprimento(null);
    setErroPessoas(null);
  }, []);

  useEffect(() => {
    const lerDaUrl = () => {
      const lido = lerEstadoAssistente(
        new URLSearchParams(window.location.search),
      );
      setEstado(lido);
      setTela(etapaInicial(lido));
      setFormArea(lido.forma ?? "metros");
      setAreaTexto(lido.area === undefined ? "" : String(lido.area));
      setLarguraTexto(lido.largura === undefined ? "" : String(lido.largura));
      setComprimentoTexto(
        lido.comprimento === undefined ? "" : String(lido.comprimento),
      );
      limparErros();
    };
    lerDaUrl();
    window.addEventListener("popstate", lerDaUrl);
    return () => window.removeEventListener("popstate", lerDaUrl);
  }, [limparErros]);

  // O foco precisa acompanhar a troca de tela, mesmo sem ler `tela` no corpo.
  // Na primeira renderização não roubamos o foco de quem acabou de abrir a página.
  // biome-ignore lint/correctness/useExhaustiveDependencies: foco por troca de etapa
  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    tituloRef.current?.focus();
  }, [tela]);

  function atualizar(parcial: Partial<EstadoAssistente>) {
    setEstado((anterior) => {
      const proximo = { ...anterior, ...parcial };
      const busca = escreverEstadoAssistente(proximo).toString();
      const url = `${window.location.pathname}${busca === "" ? "" : `?${busca}`}`;
      window.history.replaceState(null, "", url);
      return proximo;
    });
  }

  function escolherAmbiente(ambiente: (typeof AMBIENTES)[number]) {
    atualizar({ ambiente });
    setErroAmbiente(null);
  }

  function escolherSol(sol: SolResposta) {
    atualizar({ sol });
    setErroSol(null);
  }

  function continuarAmbiente() {
    limparErros();
    if (estado.ambiente === undefined) {
      setErroAmbiente("Escolha onde o aparelho vai ficar.");
    }
    if (estado.sol === undefined) {
      setErroSol("Escolha a incidência de sol.");
    }
    if (estado.ambiente === undefined) {
      focarPrimeiroBotao(ambienteRef.current);
      return;
    }
    if (estado.sol === undefined) {
      focarPrimeiroBotao(solRef.current);
      return;
    }
    setTela(1);
  }

  function continuarArea() {
    limparErros();
    if (formArea === "metros") {
      const area = numeroDoTexto(areaTexto);
      if (area === undefined || area <= 0) {
        setErroArea("Informe uma área maior que zero.");
        areaRef.current?.focus();
        return;
      }
      atualizar({
        forma: "metros",
        area,
        largura: undefined,
        comprimento: undefined,
        referencia: undefined,
      });
    } else if (formArea === "dimensoes") {
      const largura = numeroDoTexto(larguraTexto);
      const comprimento = numeroDoTexto(comprimentoTexto);
      const larguraInvalida = largura === undefined || largura <= 0;
      const comprimentoInvalido = comprimento === undefined || comprimento <= 0;
      if (larguraInvalida || comprimentoInvalido) {
        if (larguraInvalida) {
          setErroLargura("Informe a largura maior que zero.");
        }
        if (comprimentoInvalido) {
          setErroComprimento("Informe o comprimento maior que zero.");
        }
        (larguraInvalida ? larguraRef : comprimentoRef).current?.focus();
        return;
      }
      atualizar({
        forma: "dimensoes",
        largura,
        comprimento,
        area: undefined,
        referencia: undefined,
      });
    } else if (estado.referencia === undefined) {
      setErroReferencia("Escolha uma referência de área.");
      focarPrimeiroBotao(referenciasRef.current);
      return;
    }

    if (estado.pessoas === undefined) {
      setErroPessoas("Escolha quantas pessoas usam o ambiente.");
      focarPrimeiroBotao(pessoasRef.current);
      return;
    }
    setTela(2);
  }

  function escolherReferencia(referencia: ReferenciaArea) {
    limparErros();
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
    setErroPessoas(null);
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

  function verResultado() {
    atualizar({
      eletronicos: estado.eletronicos ?? 0,
      lampadas: estado.lampadas ?? 0,
      janelas: estado.janelas ?? 0,
    });
    setTela(TOTAL_ETAPAS);
  }

  function voltar() {
    setTela((atual) =>
      atual === TOTAL_ETAPAS ? TOTAL_ETAPAS - 1 : Math.max(0, atual - 1),
    );
  }

  function recomecar() {
    setEstado({});
    setTela(0);
    setFormArea("metros");
    setAreaTexto("");
    setLarguraTexto("");
    setComprimentoTexto("");
    limparErros();
    window.history.replaceState(null, "", window.location.pathname);
  }

  const respostas: RespostasAssistente | null = respostasDe(estado);
  const recomendacao =
    respostas === null ? null : calcularAssistente(respostas);
  const noResultado = tela === TOTAL_ETAPAS;
  const etapa = noResultado ? TOTAL_ETAPAS : tela + 1;
  const segmentoAtual = noResultado ? -1 : tela;
  const textoProgresso = noResultado ? "Resultado" : `Etapa ${etapa} de 3`;

  const bloqueioAmbiente =
    estado.ambiente === undefined && estado.sol === undefined
      ? "Escolha o ambiente e a incidência de sol para continuar."
      : estado.ambiente === undefined
        ? "Escolha onde o aparelho vai ficar para continuar."
        : estado.sol === undefined
          ? "Escolha a incidência de sol para continuar."
          : null;

  const bloqueioArea =
    formArea === "metros" && !numeroMaiorQueZero(areaTexto)
      ? "Preencha a área em m² para continuar."
      : formArea === "dimensoes" &&
          (!numeroMaiorQueZero(larguraTexto) ||
            !numeroMaiorQueZero(comprimentoTexto))
        ? "Preencha largura e comprimento para continuar."
        : formArea === "referencia" && estado.referencia === undefined
          ? "Escolha uma referência de área para continuar."
          : null;

  const bloqueioPessoas =
    bloqueioArea ??
    (estado.pessoas === undefined
      ? "Escolha quantas pessoas usam o ambiente para continuar."
      : null);

  function estadoDoMarco(indice: number): "done" | "atual" | "futuro" {
    if (indice < tela) {
      return "done";
    }
    if (indice === tela) {
      return "atual";
    }
    return "futuro";
  }

  return (
    <section className="assistente">
      <div className="assistente-layout">
        <div
          className="assistente-progresso"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_ETAPAS}
          aria-valuenow={etapa}
          aria-valuetext={textoProgresso}
          aria-labelledby="assistente-progresso-rotulo"
        >
          <p
            id="assistente-progresso-rotulo"
            className="assistente-progresso-texto"
          >
            {textoProgresso}
          </p>
          <ol className="assistente-trilho" aria-hidden="true">
            {ETAPAS_TRILHO.map((etapaItem) => {
              const estadoMarco = estadoDoMarco(etapaItem.indice);
              return (
                <li
                  key={etapaItem.rotulo}
                  className="assistente-trilho-etapa"
                  data-estado={estadoMarco}
                >
                  <span className="assistente-trilho-no">
                    {estadoMarco === "done" ? (
                      <Icone nome="check" />
                    ) : (
                      `0${etapaItem.indice + 1}`
                    )}
                  </span>
                  <span className="assistente-trilho-rotulo">
                    {etapaItem.rotulo}
                  </span>
                </li>
              );
            })}
            <li
              className="assistente-trilho-etapa"
              data-estado={noResultado ? "atual" : "futuro"}
              data-resultado="true"
            >
              <span className="assistente-trilho-no">
                {noResultado ? <Icone nome="check" /> : "→"}
              </span>
              <span className="assistente-trilho-rotulo">Resultado</span>
            </li>
          </ol>
          <div className="assistente-progresso-trilha" aria-hidden="true">
            {SEGMENTOS.map((segmento) => (
              <span
                key={segmento}
                className="assistente-progresso-segmento"
                data-preenchido={segmento < etapa ? "true" : "false"}
                data-atual={segmento === segmentoAtual ? "true" : "false"}
              />
            ))}
          </div>
        </div>

        <div className="assistente-conteudo">
          <h2 ref={tituloRef} tabIndex={-1} className="assistente-titulo">
            {TITULOS[tela]}
          </h2>

          {tela === 0 ? (
            <div className="assistente-opcoes">
              <fieldset className="assistente-grupo">
                <legend className="assistente-legenda">
                  Onde você vai usar o ar-condicionado?
                </legend>
                <div
                  ref={ambienteRef}
                  className="assistente-cartoes assistente-cartoes-ambiente"
                >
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
                {erroAmbiente === null ? null : (
                  <p
                    id="assistente-ambiente-erro"
                    className="assistente-bloqueio"
                    role="alert"
                  >
                    {erroAmbiente}
                  </p>
                )}
              </fieldset>

              <fieldset className="assistente-grupo">
                <legend className="assistente-legenda">
                  Qual é a incidência de sol?
                </legend>
                <div
                  ref={solRef}
                  className="assistente-cartoes assistente-cartoes-sol"
                >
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
                {erroSol === null ? null : (
                  <p
                    id="assistente-sol-erro"
                    className="assistente-bloqueio"
                    role="alert"
                  >
                    {erroSol}
                  </p>
                )}
              </fieldset>

              <div className="assistente-acoes">
                <button
                  type="button"
                  className="botao botao-primario assistente-avancar"
                  aria-disabled={bloqueioAmbiente === null ? undefined : true}
                  aria-describedby={
                    bloqueioAmbiente === null
                      ? undefined
                      : "assistente-bloqueio"
                  }
                  onClick={continuarAmbiente}
                >
                  Continuar
                  <Seta caminhos={AVANCAR} nome="avancar" />
                </button>
                {bloqueioAmbiente === null ? null : (
                  <p id="assistente-bloqueio" className="assistente-bloqueio">
                    {bloqueioAmbiente}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {tela === 1 ? (
            <div className="assistente-area">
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
                      onClick={() => {
                        setFormArea(forma);
                        limparErros();
                      }}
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
                    <div
                      className="campo assistente-campo"
                      data-estado={erroArea === null ? undefined : "erro"}
                    >
                      <label className="campo-rotulo" htmlFor="assistente-area">
                        Área em metros quadrados
                      </label>
                      <div className="campo-controle">
                        <input
                          ref={areaRef}
                          id="assistente-area"
                          className="campo-entrada"
                          type="number"
                          inputMode="decimal"
                          min="1"
                          step="0.5"
                          value={areaTexto}
                          aria-describedby={
                            erroArea === null
                              ? undefined
                              : "assistente-area-erro"
                          }
                          onChange={(evento) =>
                            setAreaTexto(evento.target.value)
                          }
                        />
                        <span className="campo-sufixo" aria-hidden="true">
                          m²
                        </span>
                      </div>
                      {erroArea === null ? null : (
                        <p
                          id="assistente-area-erro"
                          className="campo-erro assistente-erro"
                          role="alert"
                        >
                          <Seta caminhos={ALERTA} nome="alerta" />
                          {erroArea}
                        </p>
                      )}
                    </div>
                  ) : null}

                  {formArea === "dimensoes" ? (
                    <div className="assistente-dimensoes">
                      <div
                        className="campo assistente-campo"
                        data-estado={erroLargura === null ? undefined : "erro"}
                      >
                        <label
                          className="campo-rotulo"
                          htmlFor="assistente-largura"
                        >
                          Largura (m)
                        </label>
                        <div className="campo-controle">
                          <input
                            ref={larguraRef}
                            id="assistente-largura"
                            className="campo-entrada"
                            type="number"
                            inputMode="decimal"
                            min="1"
                            step="0.5"
                            value={larguraTexto}
                            aria-describedby={
                              erroLargura === null
                                ? undefined
                                : "assistente-largura-erro"
                            }
                            onChange={(evento) =>
                              setLarguraTexto(evento.target.value)
                            }
                          />
                          <span className="campo-sufixo" aria-hidden="true">
                            m
                          </span>
                        </div>
                        {erroLargura === null ? null : (
                          <p
                            id="assistente-largura-erro"
                            className="campo-erro assistente-erro"
                            role="alert"
                          >
                            <Seta caminhos={ALERTA} nome="alerta" />
                            {erroLargura}
                          </p>
                        )}
                      </div>
                      <div
                        className="campo assistente-campo"
                        data-estado={
                          erroComprimento === null ? undefined : "erro"
                        }
                      >
                        <label
                          className="campo-rotulo"
                          htmlFor="assistente-comprimento"
                        >
                          Comprimento (m)
                        </label>
                        <div className="campo-controle">
                          <input
                            ref={comprimentoRef}
                            id="assistente-comprimento"
                            className="campo-entrada"
                            type="number"
                            inputMode="decimal"
                            min="1"
                            step="0.5"
                            value={comprimentoTexto}
                            aria-describedby={
                              erroComprimento === null
                                ? undefined
                                : "assistente-comprimento-erro"
                            }
                            onChange={(evento) =>
                              setComprimentoTexto(evento.target.value)
                            }
                          />
                          <span className="campo-sufixo" aria-hidden="true">
                            m
                          </span>
                        </div>
                        {erroComprimento === null ? null : (
                          <p
                            id="assistente-comprimento-erro"
                            className="campo-erro assistente-erro"
                            role="alert"
                          >
                            <Seta caminhos={ALERTA} nome="alerta" />
                            {erroComprimento}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                {formArea === "referencia" ? (
                  <>
                    <div
                      ref={referenciasRef}
                      className="assistente-referencias"
                    >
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
                    {erroReferencia === null ? null : (
                      <p
                        id="assistente-referencia-erro"
                        className="assistente-bloqueio"
                        role="alert"
                      >
                        {erroReferencia}
                      </p>
                    )}
                  </>
                ) : null}
              </fieldset>

              <fieldset className="assistente-grupo">
                <legend className="assistente-legenda">
                  Quantas pessoas usam o ambiente?
                </legend>
                <div ref={pessoasRef} className="assistente-segmentado">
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
                {erroPessoas === null ? null : (
                  <p
                    id="assistente-pessoas-erro"
                    className="assistente-bloqueio"
                    role="alert"
                  >
                    {erroPessoas}
                  </p>
                )}
              </fieldset>

              <div className="assistente-acoes">
                <button
                  type="button"
                  className="botao botao-texto"
                  onClick={voltar}
                >
                  <Seta caminhos={VOLTAR} nome="voltar" />
                  Voltar
                </button>
                <button
                  type="button"
                  className="botao botao-primario assistente-avancar"
                  aria-disabled={bloqueioPessoas === null ? undefined : true}
                  aria-describedby={
                    bloqueioPessoas === null ? undefined : "assistente-bloqueio"
                  }
                  onClick={continuarArea}
                >
                  Continuar
                  <Seta caminhos={AVANCAR} nome="avancar" />
                </button>
                {bloqueioPessoas === null ? null : (
                  <p id="assistente-bloqueio" className="assistente-bloqueio">
                    {bloqueioPessoas}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {tela === 2 ? (
            <div className="assistente-equipamentos">
              <p className="assistente-ajuda">
                Conte o que fica ligado no ambiente. Pode deixar em zero o que
                não existir.
              </p>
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
              <div className="assistente-acoes">
                <button
                  type="button"
                  className="botao botao-texto"
                  onClick={voltar}
                >
                  <Seta caminhos={VOLTAR} nome="voltar" />
                  Voltar
                </button>
                <button
                  type="button"
                  className="botao botao-primario assistente-avancar"
                  onClick={verResultado}
                >
                  Ver resultado
                  <Seta caminhos={AVANCAR} nome="avancar" />
                </button>
              </div>
            </div>
          ) : null}

          {tela === TOTAL_ETAPAS ? (
            <div
              className="assistente-resultado"
              role="status"
              aria-live="polite"
            >
              {recomendacao === null ? (
                <p>Complete as respostas para ver a recomendação.</p>
              ) : (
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

                  <p className="assistente-explicacao">
                    {recomendacao.explicacao}
                  </p>

                  <div className="assistente-fatores-bloco">
                    <h3>Fatores usados</h3>
                    <ul className="assistente-fatores">
                      {recomendacao.fatores.map((fator) => (
                        <li key={fator.chave}>
                          <span className="assistente-fator-rotulo">
                            {fator.rotulo}
                          </span>
                          <span className="assistente-fator-detalhe">
                            {fator.detalhe}
                          </span>
                          <span className="assistente-fator-btu">
                            {fator.btu > 0
                              ? `+${formatarBtu(fator.btu)} BTU/h`
                              : "—"}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="assistente-soma">
                      Soma dos fatores:{" "}
                      <strong>
                        {formatarBtu(recomendacao.capacidadeCalculadaBtu)} BTU/h
                      </strong>
                      . Área considerada: {formatarNumero(recomendacao.areaM2)}{" "}
                      m².
                    </p>
                  </div>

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

                  <p className="assistente-nota-tipo">
                    Janela e portátil não são recomendados como primeira
                    escolha.
                  </p>

                  <div className="aviso assistente-aviso">
                    <p className="aviso-texto">
                      Esta é uma estimativa calculada por uma heurística de
                      mercado, não um dado oficial do INMETRO nem um cálculo de
                      carga térmica.
                      {recomendacao.avaliacaoTecnica
                        ? " Pelas características do ambiente, procure uma avaliação técnica antes de comprar."
                        : ""}
                    </p>
                  </div>

                  {recomendacao.capacidadeRecomendadaBtu === null ? null : (
                    <>
                      <CartoesDestaques
                        capacidadeBtu={recomendacao.capacidadeRecomendadaBtu}
                        cartoes={
                          cartoes.get(recomendacao.capacidadeRecomendadaBtu) ??
                          []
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

                  <div className="assistente-acoes">
                    <button
                      type="button"
                      className="botao botao-texto"
                      onClick={voltar}
                    >
                      <Seta caminhos={VOLTAR} nome="voltar" />
                      Voltar
                    </button>
                    <button
                      type="button"
                      className="botao botao-secundario"
                      onClick={recomecar}
                    >
                      Recomeçar
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
