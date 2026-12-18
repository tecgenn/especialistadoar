/**
 * PROTÓTIPO — Fase 15, rodada 2 (descartável).
 *
 * Três variantes da página /assistente/ em página única, trocáveis por
 * `?variant=A|B|C`:
 *   A — duas colunas no desktop, resultado fixo à direita;
 *   B — uma coluna, resultado aparece abaixo;
 *   C — uma coluna e tela de resultado separada ao clicar em "Ver resultado".
 *
 * Usa o motor puro real (`lib/assistente.ts`), os ícones reais
 * (`lib/icones.ts`) e o Cartão de Aparelho real — nenhum texto, ícone, imagem
 * ou SVG foi alterado. Nada aqui vai para produção.
 */
import { useCallback, useEffect, useRef, useState } from "react";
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

type Variante = "A" | "B" | "C";

const VARIANTES: readonly Variante[] = ["A", "B", "C"];
const NOMES_VARIANTE: Record<Variante, string> = {
  A: "Duas colunas + resultado fixo à direita",
  B: "Coluna única + resultado abaixo",
  C: "Coluna única + tela de resultado",
};

const ICONES_SOL: Record<SolResposta, NomeDeIcone> = {
  sem: "sem-sol",
  manha: "manha",
  tarde: "tarde",
  "dia-todo": "sol",
  "nao-sei": "ajuda",
};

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

const GRUPOS = [
  { indice: "01", nome: "Ambiente e sol", titulo: 0 },
  { indice: "02", nome: "Tamanho e pessoas", titulo: 1 },
  { indice: "03", nome: "Equipamentos", titulo: 2 },
] as const;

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

/** Os CTAs do resultado — markup e classes idênticos ao Assistente real. */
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

      <p className="assistente-confianca" data-confianca={recomendacao.confianca}>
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
          . Área considerada: {formatarNumero(recomendacao.areaM2)} m².
        </p>
      </div>
    </>
  );
}

function ExtrasResultado({
  recomendacao,
}: {
  recomendacao: RecomendacaoAssistente;
}) {
  return (
    <>
      <div className="proto-extra-duas">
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

function focarPrimeiroBotao(container: HTMLElement | null) {
  container?.querySelector<HTMLButtonElement>("button")?.focus();
}

interface Props {
  cartoes?: ReadonlyMap<number, readonly CartaoComImagem[]>;
}

export default function PrototipoFase15({
  cartoes = new Map<number, readonly CartaoComImagem[]>(),
}: Props) {
  const [variante, setVariante] = useState<Variante>("A");
  const [estado, setEstado] = useState<EstadoAssistente>({});
  const [telaResultado, setTelaResultado] = useState(false);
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
  const tituloResultadoRef = useRef<HTMLHeadingElement>(null);
  const tituloFormRef = useRef<HTMLHeadingElement>(null);
  const ambienteRef = useRef<HTMLDivElement>(null);
  const solRef = useRef<HTMLDivElement>(null);
  const referenciasRef = useRef<HTMLDivElement>(null);
  const pessoasRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLInputElement>(null);
  const larguraRef = useRef<HTMLInputElement>(null);
  const comprimentoRef = useRef<HTMLInputElement>(null);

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
      const params = new URLSearchParams(window.location.search);
      const v = params.get("variant");
      setVariante(v === "B" || v === "C" ? v : "A");
      const lido = lerEstadoAssistente(params);
      setEstado(lido);
      setFormArea(lido.forma ?? "metros");
      setAreaTexto(lido.area === undefined ? "" : String(lido.area));
      setLarguraTexto(lido.largura === undefined ? "" : String(lido.largura));
      setComprimentoTexto(
        lido.comprimento === undefined ? "" : String(lido.comprimento),
      );
      setTelaResultado(false);
      limparErros();
    };
    lerDaUrl();
    window.addEventListener("popstate", lerDaUrl);
    return () => window.removeEventListener("popstate", lerDaUrl);
  }, [limparErros]);

  function atualizar(
    parcial: Partial<EstadoAssistente>,
    proximaVariante: Variante = variante,
  ) {
    setEstado((anterior) => {
      const proximo = { ...anterior, ...parcial };
      const busca = escreverEstadoAssistente(proximo);
      busca.set("variant", proximaVariante);
      const url = `${window.location.pathname}?${busca.toString()}`;
      window.history.replaceState(null, "", url);
      return proximo;
    });
  }

  function trocarVariante(proxima: Variante) {
    setVariante(proxima);
    setTelaResultado(false);
    const busca = escreverEstadoAssistente(estado);
    busca.set("variant", proxima);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${busca.toString()}`,
    );
  }

  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      const alvo = evento.target as HTMLElement | null;
      if (
        alvo &&
        (alvo.tagName === "INPUT" ||
          alvo.tagName === "TEXTAREA" ||
          alvo.isContentEditable)
      ) {
        return;
      }
      if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") {
        return;
      }
      evento.preventDefault();
      const indice = VARIANTES.indexOf(variante);
      const delta = evento.key === "ArrowRight" ? 1 : -1;
      const proxima =
        VARIANTES[(indice + delta + VARIANTES.length) % VARIANTES.length];
      trocarVariante(proxima);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  });

  function escolherAmbiente(ambiente: (typeof AMBIENTES)[number]) {
    atualizar({ ambiente });
    setErroAmbiente(null);
  }

  function escolherSol(sol: SolResposta) {
    atualizar({ sol });
    setErroSol(null);
  }

  function escolherForma(forma: FormaAreaNome) {
    setFormArea(forma);
    limparErros();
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
    setErroArea(null);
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
    setErroLargura(null);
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
    setErroComprimento(null);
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

  function recomecar() {
    setEstado({});
    setTelaResultado(false);
    setFormArea("metros");
    setAreaTexto("");
    setLarguraTexto("");
    setComprimentoTexto("");
    limparErros();
    const busca = new URLSearchParams();
    busca.set("variant", variante);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${busca.toString()}`,
    );
  }

  /** Validação da variante C (botão "Ver resultado") — mesmas mensagens atuais. */
  function verResultado() {
    limparErros();
    let valido = true;

    if (estado.ambiente === undefined) {
      setErroAmbiente("Escolha onde o aparelho vai ficar.");
      valido = false;
    }
    if (estado.sol === undefined) {
      setErroSol("Escolha a incidência de sol.");
      valido = false;
    }

    let areaValida = false;
    if (formArea === "metros") {
      const area = numeroDoTexto(areaTexto);
      if (area === undefined || area <= 0) {
        setErroArea("Informe uma área maior que zero.");
        valido = false;
      } else {
        areaValida = true;
      }
    } else if (formArea === "dimensoes") {
      const largura = numeroDoTexto(larguraTexto);
      const comprimento = numeroDoTexto(comprimentoTexto);
      const larguraInvalida = largura === undefined || largura <= 0;
      const comprimentoInvalido =
        comprimento === undefined || comprimento <= 0;
      if (larguraInvalida) {
        setErroLargura("Informe a largura maior que zero.");
      }
      if (comprimentoInvalido) {
        setErroComprimento("Informe o comprimento maior que zero.");
      }
      if (larguraInvalida || comprimentoInvalido) {
        valido = false;
      } else {
        areaValida = true;
      }
    } else if (estado.referencia === undefined) {
      setErroReferencia("Escolha uma referência de área.");
      valido = false;
    } else {
      areaValida = true;
    }

    if (estado.pessoas === undefined) {
      setErroPessoas("Escolha quantas pessoas usam o ambiente.");
      valido = false;
    }

    if (!valido) {
      if (estado.ambiente === undefined) {
        focarPrimeiroBotao(ambienteRef.current);
      } else if (estado.sol === undefined) {
        focarPrimeiroBotao(solRef.current);
      } else if (formArea === "metros" && !areaValida) {
        areaRef.current?.focus();
      } else if (formArea === "dimensoes") {
        const largura = numeroDoTexto(larguraTexto);
        const comprimento = numeroDoTexto(comprimentoTexto);
        if (largura === undefined || largura <= 0) {
          larguraRef.current?.focus();
        } else if (comprimento === undefined || comprimento <= 0) {
          comprimentoRef.current?.focus();
        }
      } else if (formArea === "referencia" && !areaValida) {
        focarPrimeiroBotao(referenciasRef.current);
      } else if (estado.pessoas === undefined) {
        focarPrimeiroBotao(pessoasRef.current);
      }
      return;
    }

    if (formArea === "metros") {
      const area = numeroDoTexto(areaTexto);
      if (area !== undefined) {
        atualizar({
          forma: "metros",
          area,
          largura: undefined,
          comprimento: undefined,
          referencia: undefined,
          eletronicos: estado.eletronicos ?? 0,
          lampadas: estado.lampadas ?? 0,
          janelas: estado.janelas ?? 0,
        });
      }
    } else if (formArea === "dimensoes") {
      const largura = numeroDoTexto(larguraTexto);
      const comprimento = numeroDoTexto(comprimentoTexto);
      if (largura !== undefined && comprimento !== undefined) {
        atualizar({
          forma: "dimensoes",
          largura,
          comprimento,
          area: undefined,
          referencia: undefined,
          eletronicos: estado.eletronicos ?? 0,
          lampadas: estado.lampadas ?? 0,
          janelas: estado.janelas ?? 0,
        });
      }
    } else {
      atualizar({
        forma: "referencia",
        eletronicos: estado.eletronicos ?? 0,
        lampadas: estado.lampadas ?? 0,
        janelas: estado.janelas ?? 0,
      });
    }
    setTelaResultado(true);
    requestAnimationFrame(() => tituloResultadoRef.current?.focus());
  }

  function voltarDoResultado() {
    setTelaResultado(false);
    requestAnimationFrame(() => tituloFormRef.current?.focus());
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

  const bloqueio =
    estado.ambiente === undefined && estado.sol === undefined
      ? "Escolha o ambiente e a incidência de sol para continuar."
      : estado.ambiente === undefined
        ? "Escolha onde o aparelho vai ficar para continuar."
        : estado.sol === undefined
          ? "Escolha a incidência de sol para continuar."
          : formArea === "metros" &&
              !(
                numeroDoTexto(areaTexto) !== undefined &&
                (numeroDoTexto(areaTexto) ?? 0) > 0
              )
            ? "Preencha a área em m² para continuar."
            : formArea === "dimensoes" &&
                !(
                  numeroDoTexto(larguraTexto) !== undefined &&
                  (numeroDoTexto(larguraTexto) ?? 0) > 0 &&
                  numeroDoTexto(comprimentoTexto) !== undefined &&
                  (numeroDoTexto(comprimentoTexto) ?? 0) > 0
                )
              ? "Preencha largura e comprimento para continuar."
              : formArea === "referencia" && estado.referencia === undefined
                ? "Escolha uma referência de área para continuar."
                : estado.pessoas === undefined
                  ? "Escolha quantas pessoas usam o ambiente para continuar."
                  : null;

  const blocoAmbiente = (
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
        <p id="proto-ambiente-erro" className="assistente-bloqueio" role="alert">
          {erroAmbiente}
        </p>
      )}
    </fieldset>
  );

  const blocoSol = (
    <fieldset className="assistente-grupo">
      <legend className="assistente-legenda">Qual é a incidência de sol?</legend>
      <div ref={solRef} className="assistente-cartoes assistente-cartoes-sol">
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
        <p id="proto-sol-erro" className="assistente-bloqueio" role="alert">
          {erroSol}
        </p>
      )}
    </fieldset>
  );

  const blocoArea = (
    <fieldset className="assistente-grupo">
      <legend className="assistente-legenda">
        Qual é o tamanho do ambiente?
      </legend>
      {/* biome-ignore lint/a11y/useSemanticElements: grupo de botões de forma dentro do fieldset da área */}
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
          <div
            className="campo assistente-campo"
            data-estado={erroArea === null ? undefined : "erro"}
          >
            <label className="campo-rotulo" htmlFor="proto-area">
              Área em metros quadrados
            </label>
            <div className="campo-controle">
              <input
                ref={areaRef}
                id="proto-area"
                className="campo-entrada"
                type="number"
                inputMode="decimal"
                min="1"
                step="0.5"
                value={areaTexto}
                aria-describedby={erroArea === null ? undefined : "proto-area-erro"}
                onChange={(evento) => mudarAreaTexto(evento.target.value)}
              />
              <span className="campo-sufixo" aria-hidden="true">
                m²
              </span>
            </div>
            {erroArea === null ? null : (
              <p id="proto-area-erro" className="campo-erro assistente-erro" role="alert">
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
              <label className="campo-rotulo" htmlFor="proto-largura">
                Largura (m)
              </label>
              <div className="campo-controle">
                <input
                  ref={larguraRef}
                  id="proto-largura"
                  className="campo-entrada"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.5"
                  value={larguraTexto}
                  aria-describedby={
                    erroLargura === null ? undefined : "proto-largura-erro"
                  }
                  onChange={(evento) =>
                    mudarLarguraTexto(evento.target.value)
                  }
                />
                <span className="campo-sufixo" aria-hidden="true">
                  m
                </span>
              </div>
              {erroLargura === null ? null : (
                <p
                  id="proto-largura-erro"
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
              data-estado={erroComprimento === null ? undefined : "erro"}
            >
              <label className="campo-rotulo" htmlFor="proto-comprimento">
                Comprimento (m)
              </label>
              <div className="campo-controle">
                <input
                  ref={comprimentoRef}
                  id="proto-comprimento"
                  className="campo-entrada"
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.5"
                  value={comprimentoTexto}
                  aria-describedby={
                    erroComprimento === null
                      ? undefined
                      : "proto-comprimento-erro"
                  }
                  onChange={(evento) =>
                    mudarComprimentoTexto(evento.target.value)
                  }
                />
                <span className="campo-sufixo" aria-hidden="true">
                  m
                </span>
              </div>
              {erroComprimento === null ? null : (
                <p
                  id="proto-comprimento-erro"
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
          <div ref={referenciasRef} className="assistente-referencias">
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
              id="proto-referencia-erro"
              className="assistente-bloqueio"
              role="alert"
            >
              {erroReferencia}
            </p>
          )}
        </>
      ) : null}
    </fieldset>
  );

  const blocoPessoas = (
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
        <p id="proto-pessoas-erro" className="assistente-bloqueio" role="alert">
          {erroPessoas}
        </p>
      )}
    </fieldset>
  );

  const blocoEquipamentos = (
    <>
      <p className="assistente-ajuda">
        Conte o que fica ligado no ambiente. Pode deixar em zero o que não
        existir.
      </p>
      <div className="proto-contadores">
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
    </>
  );

  function cabecalhoGrupo(indice: number) {
    const grupo = GRUPOS[indice];
    if (grupo === undefined) {
      return null;
    }
    return (
      <p className="proto-grupo-numero" aria-hidden="true">
        <span className="proto-grupo-indice">{grupo.indice}</span>
        {grupo.nome}
      </p>
    );
  }

  const perguntas = (
    <div className="proto-perguntas">
      <section className="proto-secao" aria-labelledby="proto-titulo-1">
        {cabecalhoGrupo(0)}
        <h2
          id="proto-titulo-1"
          ref={tituloFormRef}
          tabIndex={-1}
          className="assistente-titulo proto-secao-titulo"
        >
          {TITULOS[0]}
        </h2>
        {blocoAmbiente}
        {blocoSol}
      </section>

      <section className="proto-secao" aria-labelledby="proto-titulo-2">
        {cabecalhoGrupo(1)}
        <h2
          id="proto-titulo-2"
          tabIndex={-1}
          className="assistente-titulo proto-secao-titulo"
        >
          {TITULOS[1]}
        </h2>
        {blocoArea}
        {blocoPessoas}
      </section>

      <section className="proto-secao" aria-labelledby="proto-titulo-3">
        {cabecalhoGrupo(2)}
        <h2
          id="proto-titulo-3"
          tabIndex={-1}
          className="assistente-titulo proto-secao-titulo"
        >
          {TITULOS[2]}
        </h2>
        {blocoEquipamentos}
      </section>
    </div>
  );

  const espera = (
    <div className="proto-quadro-espera">
      <p className="assistente-capacidade proto-travessao" aria-hidden="true">
        —
      </p>
      <p className="assistente-capacidade-rotulo proto-rotulo-sem-topo">
        Capacidade comercial estimada
      </p>
      <p className="proto-espera-texto">
        Complete as respostas para ver a recomendação.
      </p>
    </div>
  );

  const vitrine =
    completo && recomendacao !== null ? (
      <div className="proto-vitrine">
        {recomendacao.capacidadeRecomendadaBtu === null ? null : (
          <>
            <CartoesDestaques
              capacidadeBtu={recomendacao.capacidadeRecomendadaBtu}
              cartoes={cartoes.get(recomendacao.capacidadeRecomendadaBtu) ?? []}
            />
            {recomendacao.alternativaDividida === null ? null : (
              <CartoesDestaques
                capacidadeBtu={recomendacao.alternativaDividida.capacidadeBtu}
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
    ) : null;

  const acoesRecomecar = (
    <div className="assistente-acoes proto-acoes">
      <button
        type="button"
        className="botao botao-secundario"
        onClick={recomecar}
      >
        Recomeçar
      </button>
    </div>
  );

  return (
    <section className={`assistente proto-pagina proto-variante-${variante.toLowerCase()}`}>
      {variante === "A" ? (
        <>
          <div className="proto-a-grid">
            {perguntas}
            <aside className="proto-a-resultado" aria-label="Resultado">
              <div className="proto-resultado-quadro">
                <h2 className="assistente-titulo proto-resultado-titulo">
                  {TITULOS[3]}
                </h2>
                <div
                  className="proto-resultado-leitura"
                  role="status"
                  aria-live="polite"
                >
                  {completo && recomendacao !== null ? (
                    <LeituraPrincipal recomendacao={recomendacao} />
                  ) : (
                    espera
                  )}
                </div>
              </div>
            </aside>
          </div>
          {completo && recomendacao !== null ? (
            <>
              <div className="assistente-resultado proto-resultado-extra">
                <ExtrasResultado recomendacao={recomendacao} />
              </div>
              {vitrine}
              {acoesRecomecar}
            </>
          ) : null}
        </>
      ) : null}

      {variante === "B" ? (
        <>
          <div className="proto-coluna">{perguntas}</div>
          <div className="proto-b-resultado">
            <h2 className="assistente-titulo proto-resultado-titulo">
              {TITULOS[3]}
            </h2>
            <div
              className="assistente-resultado proto-resultado-completo"
              role="status"
              aria-live="polite"
            >
              {completo && recomendacao !== null ? (
                <LeituraPrincipal recomendacao={recomendacao} />
              ) : (
                espera
              )}
            </div>
          </div>
          {completo && recomendacao !== null ? (
            <>
              <div className="assistente-resultado proto-resultado-extra">
                <ExtrasResultado recomendacao={recomendacao} />
              </div>
              {vitrine}
              {acoesRecomecar}
            </>
          ) : null}
        </>
      ) : null}

      {variante === "C" && !telaResultado ? (
        <div className="proto-coluna">
          {perguntas}
          <div className="assistente-acoes proto-acoes proto-c-acoes">
            <button
              type="button"
              className="botao botao-primario assistente-avancar"
              aria-disabled={bloqueio === null ? undefined : true}
              aria-describedby={bloqueio === null ? undefined : "proto-bloqueio"}
              onClick={verResultado}
            >
              Ver resultado
              <Seta caminhos={AVANCAR} nome="avancar" />
            </button>
            {bloqueio === null ? null : (
              <p id="proto-bloqueio" className="assistente-bloqueio">
                {bloqueio}
              </p>
            )}
          </div>
        </div>
      ) : null}

      {variante === "C" && telaResultado ? (
        <div className="proto-c-resultado">
          <h2
            ref={tituloResultadoRef}
            tabIndex={-1}
            className="assistente-titulo proto-resultado-titulo"
          >
            {TITULOS[3]}
          </h2>
          {recomendacao === null ? (
            <p>Complete as respostas para ver a recomendação.</p>
          ) : (
            <>
              <div
                className="assistente-resultado proto-resultado-completo"
                role="status"
                aria-live="polite"
              >
                <LeituraPrincipal recomendacao={recomendacao} />
              </div>
              <div className="assistente-resultado proto-resultado-extra">
                <ExtrasResultado recomendacao={recomendacao} />
              </div>
              {vitrine}
              <div className="assistente-acoes proto-acoes">
                <button
                  type="button"
                  className="botao botao-texto"
                  onClick={voltarDoResultado}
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

      <div className="proto-switcher" role="region" aria-label="Variantes do protótipo">
        <button
          type="button"
          className="proto-switcher-seta"
          aria-label="Variante anterior"
          onClick={() =>
            trocarVariante(
              VARIANTES[
                (VARIANTES.indexOf(variante) - 1 + VARIANTES.length) %
                  VARIANTES.length
              ],
            )
          }
        >
          ←
        </button>
        <span className="proto-switcher-rotulo">
          {variante} — {NOMES_VARIANTE[variante]}
        </span>
        <button
          type="button"
          className="proto-switcher-seta"
          aria-label="Próxima variante"
          onClick={() =>
            trocarVariante(
              VARIANTES[(VARIANTES.indexOf(variante) + 1) % VARIANTES.length],
            )
          }
        >
          →
        </button>
      </div>
    </section>
  );
}
