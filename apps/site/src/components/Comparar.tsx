import {
  criarConsulta,
  type ItemConsulta,
  type Consulta as MotorConsulta,
} from "@especialista-do-ar/api/consulta";
import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  capacidadesDiferem,
  custosDaComparacao,
  escreverIds,
  fraseDiferencaCustoAnual,
  lerIds,
  linhasDaComparacao,
  linhasDeCustoComparacao,
  MAXIMO_COMPARACAO,
  resumoDaSugestao,
  textoDescartes,
} from "../lib/comparacao";
import { indexarOfertas, type Oferta, ofertaExibida } from "../lib/ofertas.ts";
import type { TarifasCuradas } from "../lib/tarifas.ts";
import { caminhoComBusca, mesclarChaves } from "../lib/url.ts";
import CamposCusto from "./CamposCusto.tsx";
import OfertaCartaoIsla from "./comparar/OfertaCartaoIsla.tsx";
import { useCusto } from "./useCusto.ts";

/**
 * A ilha da Comparação (ticket 49): três campos de busca que viram cartões e
 * uma matriz neutra de atributos para até três Aparelhos. A seleção vive na URL
 * (`?ids=`) no mesmo contrato da tabela (ADR-0021), então recarregar e
 * compartilhar preservam a comparação. Os dados vêm do `consulta.json` já
 * publicado e as sugestões usam o mesmo motor de busca da tabela.
 *
 * Nada aqui elege um "melhor valor": os valores são os Dados declarados do
 * INMETRO, na mesma leitura neutra da ficha.
 */
export interface PropsComparar {
  /** URL do dataset enxuto de consulta (servido ao lado das páginas). */
  consultaUrl?: string;
  /** Mapa de Aparelhos analisados: aparelhoId → { titulo, url }. */
  analisados?: Map<string, { titulo: string; url: string }>;
  /**
   * Ofertas publicadas, resolvidas e validadas no build (ticket 59). O cartão
   * de cada modelo mostra o CTA só quando há Oferta para o Aparelho; a matriz
   * nunca recebe nada comercial.
   */
  ofertas?: Oferta[];
  /** Tarifas de referência da calculadora (curadoria do site, ADR-0022). */
  tarifas: TarifasCuradas;
}

/** Quantas sugestões o combobox exibe por vez. */
const MAXIMO_SUGESTOES = 8;

/** O rótulo visível de cada um dos três campos posicionais. */
const ROTULOS_CAMPOS = ["Modelo 1", "Modelo 2", "Modelo 3"] as const;

const ID_DICA = "comparar-dica";

export default function Comparar({
  consultaUrl = "/consulta.json",
  analisados = new Map(),
  ofertas = [],
  tarifas,
}: PropsComparar) {
  // O cenário da calculadora é o mesmo da ficha (ticket 56): as chaves `uf`,
  // `tarifa`, `horas` e `dias` convivem com `?ids=` na mesma URL.
  const campos = useCusto(tarifas);
  const [itens, setItens] = useState<ItemConsulta[] | null>(null);
  const [motor, setMotor] = useState<MotorConsulta | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [descartados, setDescartados] = useState(0);
  /** O slot que voltou a ser campo pelo botão "Trocar". */
  const [editando, setEditando] = useState<number | null>(null);
  /** O texto digitado em cada um dos três campos. */
  const [textos, setTextos] = useState<string[]>(["", "", ""]);
  /** O campo com o combobox aberto (só um por vez). */
  const [campoAtivo, setCampoAtivo] = useState<number | null>(null);
  /** A sugestão destacada pelas setas; -1 = nenhuma. */
  const [ativo, setAtivo] = useState(-1);
  const camposRef = useRef<Array<HTMLInputElement | null>>([]);
  /** O campo que deve receber o foco depois do próximo render (ou null). */
  const [pedidoDeFoco, setPedidoDeFoco] = useState<{ slot: number } | null>(
    null,
  );

  // Um objeto novo a cada pedido faz o efeito rodar mesmo quando o slot se
  // repete (trocar o mesmo campo duas vezes).
  function pedirFoco(slot: number) {
    setPedidoDeFoco({ slot });
  }

  useEffect(() => {
    let cancelado = false;
    fetch(consultaUrl)
      .then((resposta) => {
        if (!resposta.ok) {
          throw new Error(`HTTP ${resposta.status}`);
        }
        return resposta.json() as Promise<ItemConsulta[]>;
      })
      .then((dataset) => {
        if (cancelado) {
          return;
        }
        setItens(dataset);
        setMotor(criarConsulta(dataset));
        const lidos = lerIds(
          new URLSearchParams(window.location.search),
          new Set(dataset.map((item) => item.id)),
        );
        setIds(lidos.ids);
        setDescartados(lidos.descartados);
      })
      .catch((causa: unknown) => {
        if (!cancelado) {
          setErro(causa instanceof Error ? causa.message : String(causa));
        }
      });
    return () => {
      cancelado = true;
    };
  }, [consultaUrl]);

  // Voltar/avançar no navegador reconstrói a seleção a partir da URL.
  useEffect(() => {
    if (itens === null) {
      return;
    }
    const conhecidos = new Set(itens.map((item) => item.id));
    const lerDaUrl = () => {
      const lidos = lerIds(
        new URLSearchParams(window.location.search),
        conhecidos,
      );
      setIds(lidos.ids);
      setDescartados(lidos.descartados);
      setEditando(null);
      setTextos(["", "", ""]);
      setCampoAtivo(null);
      setAtivo(-1);
    };
    window.addEventListener("popstate", lerDaUrl);
    return () => window.removeEventListener("popstate", lerDaUrl);
  }, [itens]);

  // Trocar e remover mudam os cartões; o foco vai para o campo indicado, para o
  // teclado continuar a montar a comparação.
  useEffect(() => {
    if (pedidoDeFoco === null) {
      return;
    }
    camposRef.current[pedidoDeFoco.slot]?.focus();
  }, [pedidoDeFoco]);

  /**
   * Aplica a seleção: cards ocupam os primeiros slots, na ordem dos ids. A URL
   * guarda só os ids; o aviso de descarte some porque a seleção foi refeita.
   */
  function atualizar(proximos: string[]) {
    const validos = [...new Set(proximos)];
    setIds(validos);
    setDescartados(0);
    setEditando(null);
    setTextos(["", "", ""]);
    setCampoAtivo(null);
    setAtivo(-1);
    const busca = mesclarChaves(
      new URLSearchParams(window.location.search),
      ["ids"],
      escreverIds(validos),
    );
    window.history.replaceState(
      null,
      "",
      caminhoComBusca(window.location.pathname, busca),
    );
    if (validos.length < MAXIMO_COMPARACAO) {
      pedirFoco(validos.length);
    }
  }

  function escolher(item: ItemConsulta) {
    if (editando !== null) {
      atualizar(ids.map((id, indice) => (indice === editando ? item.id : id)));
      return;
    }
    if (ids.includes(item.id) || ids.length >= MAXIMO_COMPARACAO) {
      return;
    }
    atualizar([...ids, item.id]);
  }

  function remover(indice: number) {
    atualizar(ids.filter((_, posicao) => posicao !== indice));
  }

  function trocar(indice: number) {
    setEditando(indice);
    setTextos(["", "", ""]);
    setCampoAtivo(indice);
    setAtivo(-1);
    pedirFoco(indice);
  }

  function limpar() {
    atualizar([]);
  }

  function definirTexto(slot: number, valor: string) {
    setTextos((anteriores) =>
      anteriores.map((texto, indice) => (indice === slot ? valor : texto)),
    );
    setAtivo(-1);
  }

  function aoTeclar(evento: KeyboardEvent<HTMLInputElement>, slot: number) {
    if (evento.key === "Escape") {
      evento.preventDefault();
      definirTexto(slot, "");
      if (editando === slot) {
        setEditando(null);
      }
      return;
    }
    if (!listaAberta) {
      return;
    }
    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      setAtivo((atual) => (atual + 1) % sugestoes.length);
      return;
    }
    if (evento.key === "ArrowUp") {
      evento.preventDefault();
      setAtivo((atual) => (atual <= 0 ? sugestoes.length - 1 : atual - 1));
      return;
    }
    if (evento.key === "Enter") {
      evento.preventDefault();
      const escolhido = sugestoes[ativo >= 0 ? ativo : 0];
      if (escolhido !== undefined) {
        escolher(escolhido);
      }
    }
  }

  const itensPorId = useMemo(
    () => new Map((itens ?? []).map((item) => [item.id, item])),
    [itens],
  );
  const ofertasPorAparelho = useMemo(() => indexarOfertas(ofertas), [ofertas]);
  const selecionados = ids
    .map((id) => itensPorId.get(id))
    .filter((item): item is ItemConsulta => item !== undefined);
  const linhas = linhasDaComparacao(selecionados);

  // Custo estimado (ticket 56): o mesmo cenário da ficha aplicado a todos os
  // modelos. Nada aqui elege um "melhor valor" — só números e uma diferença
  // factual, com o aviso quando as capacidades não coincidem.
  const custos = custosDaComparacao(selecionados, campos.estado);
  const linhasCusto = linhasDeCustoComparacao(custos);
  const fraseCusto = fraseDiferencaCustoAnual(custos);
  const capacidadesDiferentes = capacidadesDiferem(selecionados);
  const mostrarCusto = selecionados.length >= 2;

  const textoAtivo = campoAtivo === null ? "" : (textos[campoAtivo] ?? "");
  const sugestoes =
    motor === null || campoAtivo === null || textoAtivo.trim() === ""
      ? []
      : motor
          .filtrar({ q: textoAtivo })
          .filter((item) => !ids.includes(item.id))
          .slice(0, MAXIMO_SUGESTOES);
  const listaAberta =
    campoAtivo !== null && textoAtivo.trim() !== "" && sugestoes.length > 0;
  const idLista =
    campoAtivo === null ? undefined : `comparar-lista-${campoAtivo}`;

  return (
    <section className="comparar">
      {mostrarCusto ? (
        <section
          className="comparar-painel-custo"
          aria-labelledby="comparar-custo-titulo"
        >
          <h2 id="comparar-custo-titulo">Custo estimado — seu cenário</h2>
          <p className="comparar-painel-intro">
            O mesmo cenário da ficha vale para todos os modelos abaixo.
          </p>
          <CamposCusto
            campos={campos}
            tarifas={tarifas}
            idPrefix="comparar-custo"
          />
          <p className="comparar-painel-metodo">
            Método: consumo declarado no INMETRO ÷ 2.080 h/ano (≈ 5,7 h/dia) ×
            horas × dias × tarifa, em 12 meses iguais. É uma estimativa com as
            entradas informadas, não um Valor oficial nem promessa de economia.
          </p>
        </section>
      ) : null}

      <ol className="comparar-slots" aria-label="Modelos em comparação">
        {ROTULOS_CAMPOS.map((rotulo, slot) => {
          const item = selecionados[slot];
          if (item !== undefined && editando !== slot) {
            const resumo = resumoDaSugestao(item);
            return (
              <li className="comparar-slot" key={rotulo}>
                <span className="comparar-slot-indice" aria-hidden="true">
                  0{slot + 1}
                </span>
                <article className="comparar-cartao">
                  <p className="comparar-cartao-marca leitura-rotulo">
                    {item.marcaCatalogo}
                  </p>
                  <p className="comparar-cartao-modelo">{item.modelo}</p>
                  <p className="comparar-cartao-resumo">
                    {resumo.capacidade}
                    <span aria-hidden="true"> · </span>
                    {resumo.tipo}
                  </p>
                  {mostrarCusto ? (
                    <>
                      <dl className="comparar-cartao-custo leitura">
                        {linhasCusto.map((linha) => (
                          <div key={linha.campo}>
                            <dt className="leitura-rotulo">{linha.rotulo}</dt>
                            <dd>{linha.valores[slot] ?? "—"}</dd>
                          </div>
                        ))}
                      </dl>
                      {custos[slot] === null ? (
                        <p className="comparar-cartao-sem-custo">
                          Sem consumo declarado no INMETRO.
                        </p>
                      ) : null}
                    </>
                  ) : null}
                  <div className="comparar-cartao-acoes">
                    {(ofertasPorAparelho.get(item.id) ?? []).map((oferta) => (
                      // Mesmo cartão da ficha e da home (tickets 106 e 108): o
                      // nome da loja vira logotipo e o aviso fica no tooltip.
                      <OfertaCartaoIsla
                        key={`${oferta.aparelhoId}-${oferta.url}`}
                        oferta={ofertaExibida(oferta)}
                      />
                    ))}
                    <button
                      type="button"
                      className="comparar-acao botao botao-secundario"
                      aria-label={`Trocar ${item.marcaCatalogo} ${item.modelo}`}
                      onClick={() => trocar(slot)}
                    >
                      Trocar
                    </button>
                    <button
                      type="button"
                      className="comparar-acao botao botao-texto"
                      aria-label={`Remover ${item.marcaCatalogo} ${item.modelo}`}
                      onClick={() => remover(slot)}
                    >
                      Remover
                    </button>
                  </div>
                </article>
              </li>
            );
          }

          const ativoNesteCampo = campoAtivo === slot;
          const idCampo = `comparar-campo-${slot}`;
          return (
            <li className="comparar-slot" key={rotulo}>
              <span className="comparar-slot-indice" aria-hidden="true">
                0{slot + 1}
              </span>
              <div className="comparar-campo campo">
                <label className="campo-rotulo" htmlFor={idCampo}>
                  {rotulo}
                </label>
                <input
                  id={idCampo}
                  className="campo-entrada"
                  ref={(elemento) => {
                    camposRef.current[slot] = elemento;
                  }}
                  type="text"
                  role="combobox"
                  autoComplete="off"
                  aria-autocomplete="list"
                  aria-expanded={ativoNesteCampo && listaAberta}
                  aria-controls={
                    ativoNesteCampo && listaAberta ? idLista : undefined
                  }
                  aria-activedescendant={
                    ativoNesteCampo && listaAberta && ativo >= 0
                      ? `comparar-opcao-${slot}-${ativo}`
                      : undefined
                  }
                  placeholder="Buscar marca, modelo ou tipo"
                  value={textos[slot] ?? ""}
                  onChange={(evento) => {
                    setCampoAtivo(slot);
                    definirTexto(slot, evento.target.value);
                  }}
                  onFocus={() => setCampoAtivo(slot)}
                  onBlur={() => {
                    if (campoAtivo === slot) {
                      setCampoAtivo(null);
                      setAtivo(-1);
                    }
                  }}
                  onKeyDown={(evento) => aoTeclar(evento, slot)}
                />
                {ativoNesteCampo && listaAberta ? (
                  <div
                    className="comparar-sugestoes"
                    role="listbox"
                    id={idLista}
                  >
                    {sugestoes.map((sugestao, indice) => {
                      const resumo = resumoDaSugestao(sugestao);
                      return (
                        <div
                          key={sugestao.id}
                          id={`comparar-opcao-${slot}-${indice}`}
                          role="option"
                          aria-selected={ativo === indice}
                          tabIndex={-1}
                          className={
                            ativo === indice
                              ? "comparar-opcao-ativa"
                              : undefined
                          }
                          onMouseDown={(evento) => evento.preventDefault()}
                          onClick={() => escolher(sugestao)}
                          onKeyDown={(evento) => {
                            if (evento.key === "Enter" || evento.key === " ") {
                              evento.preventDefault();
                              escolher(sugestao);
                            }
                          }}
                        >
                          <span className="comparar-sugestao-marca">
                            {resumo.marca}
                          </span>
                          <span className="comparar-sugestao-modelo">
                            {resumo.modelo}
                          </span>
                          <span className="comparar-sugestao-meta">
                            {resumo.capacidade}
                            <span aria-hidden="true"> · </span>
                            {resumo.tipo}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {ativoNesteCampo &&
                textoAtivo.trim() !== "" &&
                sugestoes.length === 0 ? (
                  <p className="comparar-sem-resultado" role="status">
                    Nenhum modelo encontrado.
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {descartados > 0 ? (
        <p className="comparar-aviso aviso" role="status">
          {textoDescartes(descartados)}
        </p>
      ) : null}

      {ids.length > 0 ? (
        <p className="comparar-limpar">
          <button
            type="button"
            className="comparar-acao botao botao-texto"
            onClick={limpar}
          >
            Limpar comparação
          </button>
        </p>
      ) : null}

      {erro !== null ? (
        <p className="aviso" role="alert">
          Não foi possível carregar a base: {erro}.
        </p>
      ) : selecionados.length === 0 ? (
        <>
          {/* O estado vazio é o mesmo antes e depois do `consulta.json` chegar:
              assim a altura da página não muda quando a base carrega (CLS). O
              anúncio de carregamento fica só no leitor de telas. */}
          {itens === null ? (
            <p className="sr-only" role="status">
              Carregando a base…
            </p>
          ) : null}
          <div className="comparar-vazio estado-vazio">
            <h2 className="estado-vazio-titulo">
              Ainda não há nada para comparar
            </h2>
            <p className="estado-vazio-frase">
              Escolha até três modelos nos campos acima — ou marque aparelhos na
              tabela — para ver capacidade, consumo, IDRS e Classe lado a lado.
              A seleção fica na URL, então o link abre a mesma comparação em
              outro navegador.
            </p>
            <p className="estado-vazio-acao">
              <a
                className="botao botao-secundario"
                href="/aparelhos/"
                data-astro-prefetch=""
              >
                Ver todos os aparelhos
              </a>
            </p>
          </div>
        </>
      ) : (
        <>
          {selecionados.length === 1 ? (
            <p className="comparar-convite aviso aviso-frio">
              Adicione um segundo modelo para comparar os valores lado a lado.
            </p>
          ) : null}

          <div className="comparar-matriz-bloco">
            {/* A região rolável só é operável pelo teclado se receber foco
                (WCAG 2.1.1); o `tabIndex` vem por espalhamento porque o
                `noNoninteractiveTabindex` do Biome não conhece o padrão de
                scroll region e o marcaria como erro. */}
            <section
              {...{ tabIndex: 0 }}
              className="comparar-matriz-rolagem"
              aria-labelledby={ID_DICA}
            >
              <p className="comparar-dica" id={ID_DICA}>
                Deslize a matriz para o lado para ver as outras colunas.
              </p>
              <table
                className="comparar-matriz"
                data-colunas={selecionados.length}
              >
                <caption className="sr-only">
                  Comparação dos aparelhos selecionados, um por coluna
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="comparar-atributo">
                      <span className="sr-only">Atributo</span>
                    </th>
                    {selecionados.map((item) => {
                      const analise = analisados.get(item.id);
                      return (
                        <th scope="col" key={item.id} data-aparelho={item.id}>
                          <span className="comparar-coluna-marca">
                            {item.marcaCatalogo}
                          </span>
                          <span className="comparar-coluna-modelo">
                            {item.modelo}
                          </span>
                          <a
                            className="comparar-ficha"
                            href={`/aparelhos/${item.id}`}
                            data-astro-prefetch=""
                          >
                            Ver ficha
                          </a>
                          {analise === undefined ? null : (
                            <a
                              className="comparar-selo"
                              href={analise.url}
                              title={analise.titulo}
                              data-astro-prefetch=""
                            >
                              Análise
                            </a>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {linhas.map((linha) => (
                    <tr key={linha.campo}>
                      <th scope="row" className="comparar-atributo">
                        {linha.rotulo}
                      </th>
                      {selecionados.map((coluna, indice) => (
                        <td key={coluna.id} data-campo={linha.campo}>
                          {linha.valores[indice]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {mostrarCusto ? (
                  <tbody className="comparar-tbody-custo">
                    <tr>
                      <td
                        className="comparar-secao"
                        colSpan={selecionados.length + 1}
                      >
                        <span className="comparar-secao-rotulo">
                          Custo estimado (seu uso)
                        </span>
                      </td>
                    </tr>
                    {linhasCusto.map((linha) => (
                      <tr key={linha.campo}>
                        <th scope="row" className="comparar-atributo">
                          {linha.rotulo}
                        </th>
                        {linha.valores.map((valor, indice) => (
                          <td
                            key={selecionados[indice]?.id}
                            data-campo={linha.campo}
                          >
                            {valor}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ) : null}
              </table>
            </section>
          </div>

          {fraseCusto === null ? null : (
            <p className="comparar-diferenca" role="status">
              {fraseCusto}
            </p>
          )}
          {capacidadesDiferentes ? (
            <p className="comparar-aviso-capacidade aviso">
              Os modelos comparados têm capacidades diferentes. Um custo mais
              baixo não significa maior eficiência: o IDRS é a medida de
              eficiência — compare o de cada modelo.
            </p>
          ) : null}

          <p className="comparar-nota">
            Os dados técnicos são os Dados declarados do INMETRO, reproduzidos
            como Valores oficiais; os custos acima são estimativas do cenário
            informado. A comparação é neutra, sem destaques ou vereditos.
          </p>
        </>
      )}
    </section>
  );
}
