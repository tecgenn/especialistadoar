/**
 * Seleção de vitrines (ticket 118): o insumo site-only que escolhe os
 * Aparelhos das vitrines editoriais — hero, Aparelhos em destaque (home e
 * Assistente) e catálogo. Vive em `apps/site/selecao.json`, como
 * `filtros.json` e `ofertas.json`: nunca entra em `data/build/`, na API nem na
 * consulta.
 *
 * Este módulo é a parte pura: schema, validação contra a base publicada,
 * avisos sem falha, seleção (seleção preenchida é soberana; capacidade sem
 * lista usa a regra automática) e as mutações usadas pelo script. Sem I/O e
 * sem Astro.
 */
import type { ItemConsulta } from "@especialista-do-ar/api/consulta";
import type { Analise } from "./analises.ts";
import { type Oferta, validarOfertas } from "./ofertas.ts";

/** Limites de cada posição: 1 no hero, 3 na home/Assistente e 3 no catálogo. */
export const LIMITE_HERO = 1;
export const LIMITE_DESTAQUES = 3;
export const LIMITE_CATALOGO = 3;

/** A capacidade inicial do hero; sem escolha, o build avisa. */
export const CAPACIDADE_INICIAL_HERO = 12000;

/** O insumo curado, já no formato normalizado. */
export interface Selecao {
  /** Capacidade (BTU/h) → `id` do Aparelho ou `null` (monitorada, sem card). */
  hero: Record<string, string | null>;
  /** Capacidade (BTU/h) → até 3 ids; lista vazia é "usa a regra automática". */
  destaques: Record<string, string[]>;
  /** Até 3 ids globais; lista vazia é "usa a regra automática". */
  catalogo: string[];
}

/** A seleção vazia: todas as posições usam a regra automática. */
export const SELECAO_VAZIA: Selecao = {
  hero: {},
  destaques: {},
  catalogo: [],
};

/** O que o build e o script sabem da base para validar a seleção. */
export interface ContextoSelecao {
  /** Todos os ids da base servida. */
  idsConhecidos: ReadonlySet<string>;
  /** Aparelhos com Análise publicada e imagem de abertura. */
  analisesComImagem: ReadonlySet<string>;
  /** Aparelhos com ao menos uma Oferta publicada. */
  aparelhosComOferta: ReadonlySet<string>;
  /** Aparelhos que podem virar cartão (base + Análise com imagem + Oferta). */
  idsElegiveis: ReadonlySet<string>;
  /** Aparelhos com Análise publicada, mas sem Oferta (estado inválido). */
  analisesSemOferta: ReadonlySet<string>;
  /** Capacidades que existem em ao menos um Aparelho da base. */
  capacidadesBase: ReadonlySet<number>;
  /** Capacidades com ao menos um Aparelho elegível. */
  capacidadesComElegivel: ReadonlySet<number>;
  /** As capacidades da seleção de filtros (`filtros.json`). */
  capacidadesDestaques: readonly number[];
  /** As capacidades comerciais aceitas pelo hero. */
  capacidadesComerciais: readonly number[];
  /** A capacidade inicial do hero (12.000 hoje). */
  capacidadeInicialHero: number;
}

/** O resultado da validação: a seleção normalizada e os avisos que não falham. */
export interface SelecaoValidada {
  selecao: Selecao;
  avisos: string[];
}

const FORMATO_APARELHO_ID = /^ap-[0-9a-f]{12}$/;
const FORMATO_CAPACIDADE = /^\d+$/;
const numero = new Intl.NumberFormat("pt-BR");

/** Capacidade legível nas mensagens: 12.000 BTU/h. */
export function formatarCapacidade(capacidadeBtu: number): string {
  return `${numero.format(capacidadeBtu)} BTU/h`;
}

function objetoSimples(valor: unknown): valor is Record<string, unknown> {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

function ehTexto(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim() !== "";
}

function chaveDaCapacidade(capacidadeBtu: number): string {
  return String(capacidadeBtu);
}

/**
 * Monta o contexto de validação a partir da base publicada, das Análises e das
 * Ofertas. A elegibilidade é a mesma das vitrines: Análise com imagem **e** ao
 * menos uma Oferta.
 */
export function criarContextoSelecao(entrada: {
  dataset: readonly Pick<ItemConsulta, "id" | "capacidadesBtu">[];
  analises: readonly Pick<Analise, "aparelhoId" | "imagem">[];
  ofertas: readonly Pick<Oferta, "aparelhoId">[];
  capacidadesDestaques: readonly number[];
  capacidadesComerciais: readonly number[];
  capacidadeInicialHero?: number;
}): ContextoSelecao {
  const idsConhecidos = new Set(entrada.dataset.map((item) => item.id));
  const analisesComImagem = new Set<string>();
  const analisesSemOferta = new Set<string>();
  const aparelhosComOferta = new Set(
    entrada.ofertas.map((oferta) => oferta.aparelhoId),
  );

  for (const analise of entrada.analises) {
    if (ehTexto(analise.imagem)) {
      analisesComImagem.add(analise.aparelhoId);
    }
    if (!aparelhosComOferta.has(analise.aparelhoId)) {
      analisesSemOferta.add(analise.aparelhoId);
    }
  }

  const idsElegiveis = new Set<string>();
  for (const id of analisesComImagem) {
    if (idsConhecidos.has(id) && aparelhosComOferta.has(id)) {
      idsElegiveis.add(id);
    }
  }

  const capacidadesBase = new Set<number>();
  const capacidadesComElegivel = new Set<number>();
  for (const item of entrada.dataset) {
    for (const capacidade of item.capacidadesBtu) {
      capacidadesBase.add(capacidade);
      if (idsElegiveis.has(item.id)) {
        capacidadesComElegivel.add(capacidade);
      }
    }
  }

  return {
    idsConhecidos,
    analisesComImagem,
    aparelhosComOferta,
    idsElegiveis,
    analisesSemOferta,
    capacidadesBase,
    capacidadesComElegivel,
    capacidadesDestaques: [...entrada.capacidadesDestaques],
    capacidadesComerciais: [...entrada.capacidadesComerciais],
    capacidadeInicialHero:
      entrada.capacidadeInicialHero ?? CAPACIDADE_INICIAL_HERO,
  };
}

function posicaoCapacidade(
  chave: string,
  posicao: "hero" | "destaques",
  contexto: ContextoSelecao,
): number {
  const capacidadeBtu = Number(chave);
  if (
    !FORMATO_CAPACIDADE.test(chave) ||
    !Number.isInteger(capacidadeBtu) ||
    capacidadeBtu <= 0
  ) {
    throw new Error(
      `Seleção: ${posicao}: a chave de capacidade precisa ser um inteiro positivo em BTU/h: ${JSON.stringify(chave)}.`,
    );
  }
  if (
    posicao === "hero" &&
    !contexto.capacidadesComerciais.includes(capacidadeBtu)
  ) {
    throw new Error(
      `Seleção: hero em ${formatarCapacidade(capacidadeBtu)}: capacidade não comercial (aceita apenas ${contexto.capacidadesComerciais.map((valor) => numero.format(valor)).join(", ")} BTU/h).`,
    );
  }
  if (
    posicao === "destaques" &&
    !contexto.capacidadesDestaques.includes(capacidadeBtu)
  ) {
    throw new Error(
      `Seleção: destaques em ${formatarCapacidade(capacidadeBtu)}: capacidade fora da seleção de filtros (${contexto.capacidadesDestaques.map((valor) => numero.format(valor)).join(", ")} BTU/h).`,
    );
  }
  return capacidadeBtu;
}

function validarAparelho(
  id: unknown,
  posicao: string,
  contexto: ContextoSelecao,
): string {
  if (!ehTexto(id)) {
    throw new Error(
      `Seleção: ${posicao}: o Aparelho precisa ser um id de texto.`,
    );
  }
  const aparelhoId = id.trim();
  if (!FORMATO_APARELHO_ID.test(aparelhoId)) {
    throw new Error(
      `Seleção: ${posicao}: id mal formado: ${aparelhoId} (esperado ap-<12 hex>).`,
    );
  }
  if (!contexto.idsConhecidos.has(aparelhoId)) {
    throw new Error(
      `Seleção: ${posicao}: Aparelho inexistente na base servida: ${aparelhoId}.`,
    );
  }
  if (!contexto.analisesComImagem.has(aparelhoId)) {
    throw new Error(
      `Seleção: ${posicao}: ${aparelhoId} não tem Análise publicada com imagem de abertura.`,
    );
  }
  if (!contexto.aparelhosComOferta.has(aparelhoId)) {
    throw new Error(
      `Seleção: ${posicao}: ${aparelhoId} não tem Oferta publicada.`,
    );
  }
  return aparelhoId;
}

function validarLista(
  valor: unknown,
  posicao: string,
  limite: number,
  contexto: ContextoSelecao,
): string[] {
  if (!Array.isArray(valor)) {
    throw new Error(`Seleção: ${posicao}: precisa ser uma lista de ids.`);
  }
  if (valor.length > limite) {
    throw new Error(
      `Seleção: ${posicao}: a lista tem ${valor.length} ids; o limite é ${limite}.`,
    );
  }
  const vistos = new Set<string>();
  return valor.map((id, indice) => {
    const aparelhoId = validarAparelho(
      id,
      `${posicao}, item ${indice + 1}`,
      contexto,
    );
    if (vistos.has(aparelhoId)) {
      throw new Error(`Seleção: ${posicao}: id repetido: ${aparelhoId}.`);
    }
    vistos.add(aparelhoId);
    return aparelhoId;
  });
}

/**
 * Valida o insumo contra o contexto do build. Falha com mensagem que nomeia a
 * posição, a capacidade e o id; devolve também os avisos que não impedem a
 * publicação (capacidade monitorada sem card elegível, capacidade de destaque
 * fora da base e Análise sem Oferta).
 */
export function validarSelecao(
  entrada: unknown,
  contexto: ContextoSelecao,
): SelecaoValidada {
  if (!objetoSimples(entrada)) {
    throw new Error(
      "Seleção: o insumo precisa ser um objeto com `hero`, `destaques` e `catalogo`.",
    );
  }
  for (const chave of Object.keys(entrada)) {
    if (!["hero", "destaques", "catalogo"].includes(chave)) {
      throw new Error(`Seleção: campo desconhecido: ${chave}.`);
    }
  }

  const heroEntrada = entrada.hero === undefined ? {} : entrada.hero;
  if (!objetoSimples(heroEntrada)) {
    throw new Error("Seleção: `hero` precisa ser um objeto capacidade → id.");
  }
  const hero: Record<string, string | null> = {};
  for (const [chave, valor] of Object.entries(heroEntrada)) {
    const capacidadeBtu = posicaoCapacidade(chave, "hero", contexto);
    const posicao = `hero em ${formatarCapacidade(capacidadeBtu)}`;
    if (valor === null) {
      hero[chave] = null;
    } else {
      hero[chave] = validarAparelho(valor, posicao, contexto);
    }
  }

  const destaquesEntrada =
    entrada.destaques === undefined ? {} : entrada.destaques;
  if (!objetoSimples(destaquesEntrada)) {
    throw new Error(
      "Seleção: `destaques` precisa ser um objeto capacidade → lista de ids.",
    );
  }
  const destaques: Record<string, string[]> = {};
  for (const [chave, valor] of Object.entries(destaquesEntrada)) {
    const capacidadeBtu = posicaoCapacidade(chave, "destaques", contexto);
    const lista = validarLista(
      valor,
      `destaques em ${formatarCapacidade(capacidadeBtu)}`,
      LIMITE_DESTAQUES,
      contexto,
    );
    if (lista.length > 0) {
      destaques[chave] = lista;
    }
  }

  const catalogo = validarLista(
    entrada.catalogo === undefined ? [] : entrada.catalogo,
    "catálogo",
    LIMITE_CATALOGO,
    contexto,
  );

  const avisos: string[] = [];
  for (const [chave, valor] of Object.entries(hero)) {
    const capacidadeBtu = Number(chave);
    if (!contexto.capacidadesBase.has(capacidadeBtu)) {
      avisos.push(
        `hero em ${formatarCapacidade(capacidadeBtu)}: capacidade monitorada que não existe na base; nenhum card será montado.`,
      );
    } else if (
      valor === null &&
      !contexto.capacidadesComElegivel.has(capacidadeBtu)
    ) {
      avisos.push(
        `hero em ${formatarCapacidade(capacidadeBtu)}: capacidade monitorada sem card elegível (Análise com imagem + Oferta).`,
      );
    }
    if (valor === null && capacidadeBtu === contexto.capacidadeInicialHero) {
      avisos.push(
        `hero em ${formatarCapacidade(capacidadeBtu)}: é a capacidade inicial do hero e está monitorada sem escolha; o card só troca a partir do estado escondido.`,
      );
    }
  }
  for (const chave of Object.keys(destaquesEntrada)) {
    const capacidadeBtu = Number(chave);
    if (!contexto.capacidadesBase.has(capacidadeBtu)) {
      avisos.push(
        `destaques em ${formatarCapacidade(capacidadeBtu)}: capacidade que não existe na base; a vitrine não abre painel.`,
      );
    } else if (
      (destaques[chave] ?? []).length === 0 &&
      !contexto.capacidadesComElegivel.has(capacidadeBtu)
    ) {
      avisos.push(
        `destaques em ${formatarCapacidade(capacidadeBtu)}: nenhum Aparelho com Análise e Oferta; a regra automática não monta painel.`,
      );
    }
  }
  for (const aparelhoId of contexto.analisesSemOferta) {
    avisos.push(
      `Análise sem Oferta: ${aparelhoId} (estado inválido, fora de card; a Oferta nasce junto com a Análise).`,
    );
  }

  return {
    selecao: { hero, destaques, catalogo },
    avisos,
  };
}

/** A lista selecionada de destaques da capacidade, ou `undefined` para a automática. */
export function idsSelecionadosDestaques(
  selecao: Selecao,
  capacidadeBtu: number,
): readonly string[] | undefined {
  const lista = selecao.destaques[chaveDaCapacidade(capacidadeBtu)];
  return lista !== undefined && lista.length > 0 ? lista : undefined;
}

/** A lista selecionada do catálogo, ou `undefined` para a automática. */
export function idsSelecionadosCatalogo(
  selecao: Selecao,
): readonly string[] | undefined {
  return selecao.catalogo.length > 0 ? selecao.catalogo : undefined;
}

/**
 * O estado do hero para uma capacidade: fora das chaves o card não reage;
 * dentro delas, `null` é "monitorada sem card".
 */
export function heroDaCapacidade(
  selecao: Selecao,
  capacidadeBtu: number,
): { monitorada: boolean; aparelhoId: string | null } {
  const chave = chaveDaCapacidade(capacidadeBtu);
  if (!(chave in selecao.hero)) {
    return { monitorada: false, aparelhoId: null };
  }
  return { monitorada: true, aparelhoId: selecao.hero[chave] ?? null };
}

/** As capacidades monitoradas do hero, em ordem crescente. */
export function capacidadesDoHero(selecao: Selecao): number[] {
  return Object.keys(selecao.hero)
    .map(Number)
    .sort((a, b) => a - b);
}

/** Define (ou limpa, com `null`) o card de uma capacidade no hero. */
export function definirHero(
  selecao: Selecao,
  capacidadeBtu: number,
  aparelhoId: string | null,
  contexto: ContextoSelecao,
): Selecao {
  const proxima: Selecao = {
    ...selecao,
    hero: { ...selecao.hero, [chaveDaCapacidade(capacidadeBtu)]: aparelhoId },
  };
  return validarSelecao(proxima, contexto).selecao;
}

/**
 * Define a lista de destaques de uma capacidade. Lista vazia remove a chave e
 * devolve a posição à regra automática.
 */
export function definirDestaques(
  selecao: Selecao,
  capacidadeBtu: number,
  aparelhoIds: readonly string[],
  contexto: ContextoSelecao,
): Selecao {
  const destaques = { ...selecao.destaques };
  const chave = chaveDaCapacidade(capacidadeBtu);
  if (aparelhoIds.length === 0) {
    delete destaques[chave];
  } else {
    destaques[chave] = [...aparelhoIds];
  }
  return validarSelecao({ ...selecao, destaques }, contexto).selecao;
}

/** Define a lista global do catálogo; vazia devolve a posição à regra automática. */
export function definirCatalogo(
  selecao: Selecao,
  aparelhoIds: readonly string[],
  contexto: ContextoSelecao,
): Selecao {
  return validarSelecao({ ...selecao, catalogo: [...aparelhoIds] }, contexto)
    .selecao;
}

/**
 * Tira um Aparelho da seleção, usado quando a Análise dele é excluída. No hero
 * a capacidade continua monitorada e sem card (`null`), porque excluir uma
 * Análise não deve tirar a capacidade do console; nos destaques e no catálogo
 * o id sai da lista, e uma lista que esvazia volta à regra automática.
 */
export function selecaoSemAparelho(
  selecao: Selecao,
  aparelhoId: string,
): Selecao {
  const hero: Record<string, string | null> = {};
  for (const [chave, valor] of Object.entries(selecao.hero)) {
    hero[chave] = valor === aparelhoId ? null : valor;
  }

  const destaques: Record<string, string[]> = {};
  for (const [chave, ids] of Object.entries(selecao.destaques)) {
    const restantes = ids.filter((id) => id !== aparelhoId);
    if (restantes.length > 0) {
      destaques[chave] = restantes;
    }
  }

  return {
    hero,
    destaques,
    catalogo: selecao.catalogo.filter((id) => id !== aparelhoId),
  };
}

/**
 * Corrige a URL e/ou a loja de uma Oferta existente, validando o contrato e a
 * posse do Aparelho. O script não cria nem remove Ofertas.
 */
export function editarOferta(
  ofertas: readonly Oferta[],
  indice: number,
  mudancas: { url?: string; loja?: string; titulo?: string },
  idsConhecidos?: ReadonlySet<string>,
): Oferta[] {
  if (!Number.isInteger(indice) || indice < 0 || indice >= ofertas.length) {
    throw new Error(`Oferta inválida: índice ${indice}.`);
  }
  const proxima = ofertas.map((oferta, posicao) =>
    posicao === indice ? { ...oferta, ...mudancas } : oferta,
  );
  validarOfertas(proxima, idsConhecidos);
  return proxima;
}
