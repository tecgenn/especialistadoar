/**
 * A home como hub (ticket 46): tudo o que ela mostra é derivado no build — as
 * contagens da base, os blocos de Aparelhos em destaque por capacidade (ticket
 * 96), o FAQ e o JSON-LD `FAQPage`. Este módulo é a parte pura (sem I/O e sem
 * Astro), para o build e os testes usarem a mesma definição.
 *
 * Nenhuma contagem é escrita à mão: `contarBase` lê o dataset de consulta
 * publicado. As capacidades em destaque saem da curadoria do site
 * (`filtros.json`), escondendo em silêncio o valor que não existe na base e a
 * capacidade sem nenhum Aparelho com Análise publicada ou Oferta.
 */
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import type { Analise } from "./analises.ts";
import type { FiltrosCurados } from "./filtros.ts";
import type { Oferta, OfertaExibida } from "./ofertas.ts";
import { ofertaExibida } from "./ofertas.ts";
import {
  capacidadesDoHero,
  heroDaCapacidade,
  idsSelecionadosDestaques,
  LIMITE_DESTAQUES,
  SELECAO_VAZIA,
  type Selecao,
} from "./selecao.ts";

/** As contagens reais da base servida, usadas na `description` da home. */
export interface ContagensDaBase {
  aparelhos: number;
  marcas: number;
  capacidades: number;
}

/**
 * Conta Aparelhos, Marcas de catálogo e capacidades distintas do dataset de
 * consulta. A Marca de catálogo (ADR-0016) evita contar a mesma família duas
 * vezes sob nomes oficiais diferentes.
 */
export function contarBase(dataset: readonly ItemConsulta[]): ContagensDaBase {
  const marcas = new Set<string>();
  const capacidades = new Set<number>();
  for (const item of dataset) {
    if (item.marcaCatalogo !== "") {
      marcas.add(item.marcaCatalogo);
    }
    for (const capacidade of item.capacidadesBtu) {
      capacidades.add(capacidade);
    }
  }
  return {
    aparelhos: dataset.length,
    marcas: marcas.size,
    capacidades: capacidades.size,
  };
}

/** Uma pergunta do FAQ da home; a mesma lista alimenta o texto e o JSON-LD. */
export interface PerguntaFrequente {
  pergunta: string;
  resposta: string;
}

/**
 * O critério de recorte da tabela, num só texto: a pergunta do FAQ, a
 * metodologia da home e o aviso das Análises dizem a mesma coisa. Separa a
 * Linha excluída (nunca entra na base) do Aparelho ausente (sumiu entre
 * Versões) e dos status do Registro, que não removem ninguém da tabela.
 */
export const EXPLICACAO_DO_RECORTE =
  "A tabela é um recorte da exportação do INMETRO. Linhas marcadas como excluídas são descartadas ao montar a tabela, para evitar duplicatas e versões antigas de um mesmo modelo. Um aparelho que constava em uma Versão anterior e não aparece na atual está ausente, sem que a tabela diga o motivo. Já Cancelado e Inativo são status do Registro INMETRO — quando o aparelho está na base, a ficha os mostra; eles não o removem da tabela.";

/**
 * Perguntas reais de quem procura ar-condicionado, com respostas curtas. O FAQ
 * é conteúdo de busca: as respostas explicam os conceitos do site sem prometer
 * economia nem substituir o Valor oficial do INMETRO.
 */
export const PERGUNTAS_FREQUENTES: readonly PerguntaFrequente[] = [
  {
    pergunta: "Quantos BTUs preciso para o meu ambiente?",
    resposta:
      "Como referência de mercado, um ambiente residencial pede cerca de 600 a 800 BTU/h por m², conforme a incidência de sol, mais um adicional por pessoa, eletrônicos e janelas. Use o Assistente para responder cinco perguntas e chegar à capacidade comercial mais próxima.",
  },
  {
    pergunta: "O que é BTU/h?",
    resposta:
      "BTU/h é a unidade de capacidade de refrigeração: quanto calor o aparelho consegue remover do ambiente em uma hora. Quanto maior o número de BTU/h, maior o ambiente que ele atende. É capacidade, não consumo de energia — o consumo vem em kWh na ficha de cada aparelho.",
  },
  {
    pergunta: "O que é o IDRS?",
    resposta:
      "É o Índice de Desempenho de Refrigeração Sazonal: a razão entre o calor removido e a energia elétrica consumida (Wh/Wh) que o INMETRO declara para cada aparelho. Quanto maior, mais eficiente — e o valor é sempre o oficial, nunca recalculado pelo site.",
  },
  {
    pergunta: "O que é a Classe energética?",
    resposta:
      "É a faixa de classificação de eficiência (A a F) declarada pelo INMETRO na coluna “Faixa de Classificação”. A Classe é um Valor oficial e não é recalculada a partir do IDRS, porque as duas medidas não andam juntas entre os tipos de aparelho.",
  },
  {
    pergunta: "Split ou ar-condicionado de janela?",
    resposta:
      "O Split Hi-Wall costuma ser mais eficiente e silencioso, e é a primeira escolha para quartos, salas e escritórios. O modelo de janela atende casos específicos de instalação; compare sempre capacidade, consumo e IDRS na tabela antes de decidir.",
  },
  {
    pergunta: "Qual tensão escolher: 127 V ou 220 V?",
    resposta:
      "Escolha a tensão da instalação disponível no local: se a tomada é de 127 V, use um aparelho de 127 V; se é de 220 V, use um de 220 V. Muitos modelos são bivolt (127/220 V) e atendem às duas. Não escolha pela conta de luz — o critério é a rede elétrica do imóvel. Em caso de dúvida, confirme com um eletricista.",
  },
  {
    pergunta: "Os dados do site são oficiais?",
    resposta:
      "Os dados técnicos vêm da exportação oficial de produtos do INMETRO e são reproduzidos como Valores oficiais. Já a recomendação do Assistente é uma estimativa calculada por heurística, não um cálculo de carga térmica nem um Valor oficial.",
  },
  {
    pergunta: "Por que um modelo não aparece na tabela?",
    resposta: EXPLICACAO_DO_RECORTE,
  },
];

/**
 * O JSON-LD `FAQPage` do FAQ visível. Cada pergunta vira uma `Question` com a
 * resposta aceita; o texto é o mesmo que a pessoa lê na página.
 */
export function jsonLdPerguntasFrequentes(
  perguntas: readonly PerguntaFrequente[] = PERGUNTAS_FREQUENTES,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "pt-BR",
    mainEntity: perguntas.map(({ pergunta, resposta }) => ({
      "@type": "Question",
      name: pergunta,
      acceptedAnswer: {
        "@type": "Answer",
        text: resposta,
      },
    })),
  };
}

/**
 * Um cartão da vitrine única da home (ticket 114). Um **Aparelho em destaque**
 * exige uma Análise publicada com imagem de abertura **e** ao menos uma Oferta:
 * os dados técnicos são os oficiais do `consulta.json`, e a leitura é a própria
 * Análise. Nunca há um cartão só com Oferta órfã, porque o glue das Ofertas
 * valida os ids antes de indexar — e nunca um cartão só com Análise, porque a
 * regra também exige a Oferta.
 */
export interface CartaoDestaquePorCapacidade {
  aparelhoId: string;
  marca: string;
  modelo: string;
  /** O Tipo oficial do dataset; a exibição aplica `tipoDoCartao`. */
  tipo: string;
  /** A capacidade exata do bloco, não a lista de Variantes do Aparelho. */
  capacidadeBtu: number;
  /** Todas as Classes declaradas: a placa mostra faixa quando as Variantes divergem. */
  classes: readonly string[];
  /** Todos os IDRS declarados: a placa mostra faixa quando as Variantes divergem. */
  idrs: readonly number[];
  /** A Análise publicada que dá título e foto ao cartão. */
  analise: Analise;
  /** Todas as Ofertas do Aparelho principal, na ordem do arquivo. */
  ofertas: readonly OfertaExibida[];
}

/** Os índices site-only que o build junta ao dataset de consulta. */
export interface IndiceDestaquesHome {
  dataset: readonly ItemConsulta[];
  /** Análises publicadas, indexadas pelo `aparelhoId` do Aparelho principal. */
  analisesPorAparelho: ReadonlyMap<string, Analise>;
  /** Ofertas publicadas e validadas, indexadas pelo `aparelhoId`. */
  ofertasPorAparelho: ReadonlyMap<string, readonly Oferta[]>;
}

const MAXIMO_CARTOES_POR_CAPACIDADE = LIMITE_DESTAQUES;

/** Monta o cartão de um Aparelho, ou `undefined` quando ele não é elegível. */
function cartaoDoAparelho(
  indice: IndiceDestaquesHome,
  item: ItemConsulta,
  capacidadeBtu: number,
): CartaoDestaquePorCapacidade | undefined {
  const analise = indice.analisesPorAparelho.get(item.id);
  const ofertas = indice.ofertasPorAparelho.get(item.id) ?? [];
  if (
    analise === undefined ||
    analise.imagem === undefined ||
    ofertas.length === 0
  ) {
    return undefined;
  }
  return {
    aparelhoId: item.id,
    marca: item.marca,
    modelo: item.modelo,
    tipo: item.tipo ?? "",
    capacidadeBtu,
    classes: item.classes,
    idrs: item.idrs,
    analise,
    ofertas: ofertas.map(ofertaExibida),
  };
}

/**
 * Seleciona até quatro **Aparelhos em destaque** de uma capacidade. Quando a
 * seleção tem lista para a capacidade, ela é soberana e a ordem é a da lista;
 * sem lista (ou com lista vazia), a regra automática continua valendo: os que
 * têm Análise publicada com imagem de abertura **e** ao menos uma Oferta, da
 * Análise mais nova para a mais antiga — nunca um ranking de qualidade. Um
 * Aparelho só com Análise ou só com Oferta não entra; a comparação de Aparelhos
 * usa as Ofertas do principal, não as do comparado. Classe e IDRS seguem
 * declarados como faixa quando as Variantes divergem, como na ficha.
 */
export function destaquesPorCapacidade(
  indice: IndiceDestaquesHome,
  capacidadeBtu: number,
  selecao: Selecao = SELECAO_VAZIA,
): CartaoDestaquePorCapacidade[] {
  const selecionados = idsSelecionadosDestaques(selecao, capacidadeBtu);
  if (selecionados !== undefined) {
    const porId = new Map(indice.dataset.map((item) => [item.id, item]));
    return selecionados.flatMap((aparelhoId) => {
      const item = porId.get(aparelhoId);
      if (item === undefined) {
        return [];
      }
      const cartao = cartaoDoAparelho(indice, item, capacidadeBtu);
      return cartao === undefined ? [] : [cartao];
    });
  }

  const { dataset } = indice;
  return dataset
    .filter((item) => item.capacidadesBtu.includes(capacidadeBtu))
    .flatMap((item) => {
      const cartao = cartaoDoAparelho(indice, item, capacidadeBtu);
      return cartao === undefined ? [] : [cartao];
    })
    .sort((a, b) =>
      a.analise.data === b.analise.data
        ? 0
        : a.analise.data < b.analise.data
          ? 1
          : -1,
    )
    .slice(0, MAXIMO_CARTOES_POR_CAPACIDADE);
}

/**
 * Os cartões do hero (ticket 120): no máximo um **Aparelho em destaque** por
 * capacidade monitorada, na ordem crescente da seleção. Chave `null` significa
 * "capacidade monitorada sem card" e não vira cartão; um id fora da base
 * também é ignorado em silêncio, porque a validação do build já é a garantia.
 * Fora das chaves de `selecao.hero` nada aparece — o hero é uma prateleira
 * editorial, não um espelho de todas as capacidades.
 */
export function cartoesDoHero(
  indice: IndiceDestaquesHome,
  selecao: Selecao = SELECAO_VAZIA,
): CartaoDestaquePorCapacidade[] {
  const porId = new Map(indice.dataset.map((item) => [item.id, item]));
  const cartoes: CartaoDestaquePorCapacidade[] = [];
  for (const capacidadeBtu of capacidadesDoHero(selecao)) {
    const { monitorada, aparelhoId } = heroDaCapacidade(selecao, capacidadeBtu);
    if (!monitorada || aparelhoId === null) {
      continue;
    }
    const item = porId.get(aparelhoId);
    if (item === undefined) {
      continue;
    }
    const cartao = cartaoDoAparelho(indice, item, capacidadeBtu);
    if (cartao !== undefined) {
      cartoes.push(cartao);
    }
  }
  return cartoes;
}

export interface BlocoDestaquePorCapacidade {
  capacidadeBtu: number;
  cartoes: CartaoDestaquePorCapacidade[];
}

/**
 * As capacidades exatas da seleção que existem na base e têm pelo menos um
 * Aparelho em destaque, na ordem da seleção. Não há teto de blocos: toda
 * capacidade com conteúdo aparece. Uma capacidade sem destaque não vira bloco
 * vazio — o recorte segue disponível na tabela, caminho completo da base.
 */
export function capacidadesComDestaque(
  indice: IndiceDestaquesHome,
  filtros: FiltrosCurados,
  selecao: Selecao = SELECAO_VAZIA,
): BlocoDestaquePorCapacidade[] {
  const presentes = new Set(
    indice.dataset.flatMap((item) => item.capacidadesBtu),
  );
  return filtros.btus
    .filter((capacidade) => presentes.has(capacidade))
    .map((capacidadeBtu) => ({
      capacidadeBtu,
      cartoes: destaquesPorCapacidade(indice, capacidadeBtu, selecao),
    }))
    .filter((bloco) => bloco.cartoes.length > 0);
}

/** Número no formato pt-BR (2.227), para as contagens e as capacidades. */
export function formatarNumero(valor: number): string {
  return new Intl.NumberFormat("pt-BR").format(valor);
}

/** Capacidade legível: 9.000 BTU/h. */
export function formatarCapacidade(btu: number): string {
  return `${formatarNumero(btu)} BTU/h`;
}

/**
 * Classe energética legível: a letra, ou a faixa "A – C" quando as Variantes
 * divergem; o travessão é o dado ausente, como na ficha.
 */
export function formatarClasse(classes: readonly string[]): string {
  const primeira = classes.at(0);
  const ultima = classes.at(-1);
  if (primeira === undefined || ultima === undefined) {
    return "—";
  }
  return primeira === ultima ? primeira : `${primeira} – ${ultima}`;
}
