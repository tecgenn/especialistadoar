/**
 * A Comparação de Aparelhos (ticket 49): a seleção de até **3** modelos e os
 * atributos que os confrontam nos cartões. Este módulo é a parte pura — sem DOM
 * e sem I/O. O contrato `ids` que ele lê e escreve é o **mesmo** na tabela e em
 * `/comparar/` (ADR-0021), e os dados do cartão saem do `consulta.json`
 * reutilizando a formatação de faixa da ficha e da tabela.
 */

import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import {
  calcularCusto,
  type EstadoCusto,
  formatarFaixa as formatarFaixaCusto,
  formatarKwh,
  formatarReais,
  type ResultadoCusto,
} from "./custo.ts";
import { formatarFaixa } from "./ficha.ts";

/** O número máximo de Aparelhos por comparação. */
export const MAXIMO_COMPARACAO = 3;

/** O aviso de descarte concorda em número com o que foi descartado. */
export function textoDescartes(descartados: number): string {
  return descartados === 1
    ? "Um id repetido ou desconhecido foi descartado do link."
    : `${descartados} ids repetidos ou desconhecidos foram descartados do link.`;
}

/** Os Aparelhos válidos de uma URL `?ids=`, na ordem escolhida. */
export interface IdsComparacao {
  /** Ids válidos, sem repetição, na ordem da URL e no máximo 3. */
  ids: string[];
  /** Quantos ids foram descartados: repetidos, desconhecidos ou além do limite. */
  descartados: number;
}

/**
 * Os ids crus de `?ids=`, sem validar contra a base: deduplica, tira vazios e
 * corta no limite. Serve para não perder a seleção antes de o dataset chegar,
 * quando ainda não há como saber quais ids são conhecidos.
 */
export function lerIdsBrutos(busca: URLSearchParams): string[] {
  const brutos = (busca.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id !== "");
  return [...new Set(brutos)].slice(0, MAXIMO_COMPARACAO);
}

/**
 * Lê `?ids=id1,id2,id3` preservando a ordem e descartando, com contagem, o que
 * não pode entrar: ids repetidos, ids desconhecidos (fora de `conhecidos`) e o
 * que passar do limite de 3. Um `ids` vazio ou ausente é uma comparação vazia.
 */
export function lerIds(
  busca: URLSearchParams,
  conhecidos: ReadonlySet<string>,
): IdsComparacao {
  const brutos = (busca.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id !== "");

  const ids: string[] = [];
  let descartados = 0;
  for (const id of brutos) {
    if (
      ids.includes(id) ||
      !conhecidos.has(id) ||
      ids.length >= MAXIMO_COMPARACAO
    ) {
      descartados += 1;
      continue;
    }
    ids.push(id);
  }
  return { ids, descartados };
}

/**
 * Serializa a seleção em `?ids=` — a chave separada dos filtros. A ordem é
 * preservada; repetidos e vazios saem e o limite de 3 é aplicado. Sem ids, a
 * querystring fica vazia (a chave não aparece).
 */
export function escreverIds(ids: readonly string[]): URLSearchParams {
  const validos = [...new Set(ids.map((id) => id.trim()))].filter(
    (id) => id !== "",
  );
  const busca = new URLSearchParams();
  if (validos.length > 0) {
    busca.set("ids", validos.slice(0, MAXIMO_COMPARACAO).join(","));
  }
  return busca;
}

/**
 * Os atributos técnicos que o cartão da Comparação mostra além da placa 2×2
 * (Capacidade, IDRS, Classe e Tipo), direto dos Dados declarados do INMETRO.
 * A tabela/matriz saiu em 2026-12-16: estes três dados passaram para o cartão.
 */
export type CampoComparacaoTecnico = "funcao" | "tensao" | "consumo";

/** As linhas de dados da Comparação, na ordem em que aparecem na tela. */
export type CampoComparacao =
  | CampoComparacaoTecnico
  | "consumoMensal"
  | "custoMensal"
  | "custoAnual";

export interface LinhaComparacao {
  campo: CampoComparacao;
  rotulo: string;
  /** O texto de cada Aparelho, na mesma ordem das colunas. */
  valores: string[];
}

export const LINHAS_COMPARACAO: readonly {
  campo: CampoComparacaoTecnico;
  rotulo: string;
}[] = [
  { campo: "funcao", rotulo: "Função" },
  { campo: "tensao", rotulo: "Tensão" },
  { campo: "consumo", rotulo: "Consumo anual" },
];

function textoOuTravessao(valor: string | null): string {
  return valor === null || valor.trim() === "" ? "—" : valor;
}

/**
 * O texto de uma linha para um Aparelho. Listas viram faixa quando o Aparelho
 * tem mais de uma Variante ("9.000 – 12.000 BTU/h"); Classe é sempre oficial e
 * dado ausente aparece como travessão. Nenhum valor é destacado como melhor.
 */
export function valorDaComparacao(
  item: ItemConsulta,
  campo: CampoComparacaoTecnico,
): string {
  switch (campo) {
    case "funcao":
      return textoOuTravessao(item.funcao);
    case "tensao":
      return formatarFaixa(item.tensoes, " V");
    case "consumo":
      return formatarFaixa(item.consumosKwh, " kWh");
  }
}

/**
 * Monta as linhas de dados a partir dos Aparelhos já na ordem das colunas: uma
 * linha por atributo, com um valor por Aparelho. Lista vazia rende as três
 * linhas com travessões — o bloco nunca muda de forma conforme a seleção.
 */
export function linhasDaComparacao(
  itens: readonly ItemConsulta[],
): LinhaComparacao[] {
  return LINHAS_COMPARACAO.map(({ campo, rotulo }) => ({
    campo,
    rotulo,
    valores: itens.map((item) => valorDaComparacao(item, campo)),
  }));
}

/** O que uma sugestão do combobox mostra para distinguir modelos parecidos. */
export interface ResumoSugestao {
  marca: string;
  modelo: string;
  capacidade: string;
  tipo: string;
}

/** Marca, modelo, capacidade e tipo de um Aparelho, prontos para a sugestão. */
export function resumoDaSugestao(item: ItemConsulta): ResumoSugestao {
  const capacidade = formatarFaixa(item.capacidadesBtu);
  return {
    marca: item.marcaCatalogo,
    modelo: item.modelo,
    capacidade: capacidade === "—" ? "—" : `${capacidade} BTU/h`,
    tipo: textoOuTravessao(item.tipo),
  };
}

/**
 * O custo estimado de cada Aparelho no cenário da calculadora (ticket 56). A
 * aritmética continua só no módulo puro `custo.ts`; aqui só se alinha o resultado
 * com a ordem das colunas da matriz.
 */
export function custosDaComparacao(
  itens: readonly ItemConsulta[],
  estado: EstadoCusto,
): (ResultadoCusto | null)[] {
  return itens.map((item) =>
    calcularCusto({
      consumosAnuaisKwh: item.consumosKwh,
      tarifa: estado.tarifa,
      horas: estado.horas,
      dias: estado.dias,
    }),
  );
}

/**
 * As três linhas de custo do cartão e do aviso de diferença, na ordem em que a
 * ficha mostra os números: consumo mensal, custo mensal e custo anual. Um
 * Aparelho sem consumo declarado aparece como travessão. Nenhum valor é
 * comparado ou marcado como melhor.
 */
export function linhasDeCustoComparacao(
  custos: readonly (ResultadoCusto | null)[],
): LinhaComparacao[] {
  const valores = (
    campo: "consumoMensalKwh" | "custoMensal" | "custoAnual",
    formatar: (valor: number) => string,
  ) =>
    custos.map((custo) =>
      custo === null ? "—" : formatarFaixaCusto(custo[campo], formatar),
    );

  return [
    {
      campo: "consumoMensal",
      rotulo: "Consumo mensal",
      valores: valores("consumoMensalKwh", formatarKwh),
    },
    {
      campo: "custoMensal",
      rotulo: "Custo mensal",
      valores: valores("custoMensal", formatarReais),
    },
    {
      campo: "custoAnual",
      rotulo: "Custo anual",
      valores: valores("custoAnual", formatarReais),
    },
  ];
}

/**
 * A frase factual abaixo dos cartões: o menor e o maior custo anual estimado
 * no cenário informado e a diferença entre eles. Ela não diz qual modelo é qual,
 * não elege vencedor e não promete economia — só dimensiona a dispersão dos
 * números. Sem pelo menos dois custos, não há diferença a mostrar.
 */
export function fraseDiferencaCustoAnual(
  custos: readonly (ResultadoCusto | null)[],
): string | null {
  const faixas = custos
    .filter((custo): custo is ResultadoCusto => custo !== null)
    .map((custo) => custo.custoAnual);
  if (faixas.length < 2) {
    return null;
  }

  const menor = Math.min(...faixas.map((faixa) => faixa.minimo));
  const maior = Math.max(...faixas.map((faixa) => faixa.maximo));
  return `Neste cenário, o custo anual estimado varia de ${formatarReais(menor)} a ${formatarReais(maior)} entre os modelos — diferença de ${formatarReais(maior - menor)}/ano.`;
}

/**
 * As capacidades dos modelos deixam de coincidir quando a lista de BTUs (por
 * Variante) não é a mesma. Um custo menor entre capacidades diferentes não
 * autoriza concluir que o Aparelho é mais eficiente — daí o aviso na tela.
 */
export function capacidadesDiferem(itens: readonly ItemConsulta[]): boolean {
  if (itens.length < 2) {
    return false;
  }
  const chaves = itens.map((item) =>
    [...new Set(item.capacidadesBtu)].sort((a, b) => a - b).join(","),
  );
  return new Set(chaves).size > 1;
}
