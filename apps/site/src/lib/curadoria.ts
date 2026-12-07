/**
 * Curadoria de vitrines (ticket 118): o insumo site-only que escolhe os
 * Aparelhos das vitrines editoriais — hero, Aparelhos em destaque (home e
 * Assistente) e catálogo. Vive em `apps/site/curadoria.json`, como
 * `filtros.json` e `ofertas.json`: nunca entra em `data/build/`, na API nem na
 * consulta.
 *
 * Este módulo é a parte pura: schema, validação contra a base publicada,
 * avisos sem falha, seleção (curadoria preenchida é soberana; capacidade sem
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
export interface Curadoria {
  /** Capacidade (BTU/h) → `id` do Aparelho ou `null` (monitorada, sem card). */
  hero: Record<string, string | null>;
  /** Capacidade (BTU/h) → até 3 ids; lista vazia é "usa a regra automática". */
  destaques: Record<string, string[]>;
  /** Até 3 ids globais; lista vazia é "usa a regra automática". */
  catalogo: string[];
}

/** A curadoria vazia: todas as posições usam a regra automática. */
export const CURADORIA_VAZIA: Curadoria = {
  hero: {},
  destaques: {},
  catalogo: [],
};

/** O que o build e o script sabem da base para validar a curadoria. */
export interface ContextoCuradoria {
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
  /** As capacidades da curadoria de filtros (`filtros.json`). */
  capacidadesDestaques: readonly number[];
  /** As capacidades comerciais aceitas pelo hero. */
  capacidadesComerciais: readonly number[];
  /** A capacidade inicial do hero (12.000 hoje). */
  capacidadeInicialHero: number;
}

/** O resultado da validação: a curadoria normalizada e os avisos que não falham. */
export interface CuradoriaValidada {
  curadoria: Curadoria;
  avisos: string[];
}

const FORMATO_APARELHO_ID = /^ap-[0-9a-f]{12}$/;
const FORMATO_CAPACIDADE = /^\d+$/;
const numero = new Intl.NumberFormat("pt-BR");

/** Capacidade legível nas mensagens: 12.000 BTU/h. */
export function formatarCapacidadeCurada(capacidadeBtu: number): string {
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
export function criarContextoCuradoria(entrada: {
  dataset: readonly Pick<ItemConsulta, "id" | "capacidadesBtu">[];
  analises: readonly Pick<Analise, "aparelhoId" | "imagem">[];
  ofertas: readonly Pick<Oferta, "aparelhoId">[];
  capacidadesDestaques: readonly number[];
  capacidadesComerciais: readonly number[];
  capacidadeInicialHero?: number;
}): ContextoCuradoria {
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
  contexto: ContextoCuradoria,
): number {
  const capacidadeBtu = Number(chave);
  if (
    !FORMATO_CAPACIDADE.test(chave) ||
    !Number.isInteger(capacidadeBtu) ||
    capacidadeBtu <= 0
  ) {
    throw new Error(
      `Curadoria: ${posicao}: a chave de capacidade precisa ser um inteiro positivo em BTU/h: ${JSON.stringify(chave)}.`,
    );
  }
  if (
    posicao === "hero" &&
    !contexto.capacidadesComerciais.includes(capacidadeBtu)
  ) {
    throw new Error(
      `Curadoria: hero em ${formatarCapacidadeCurada(capacidadeBtu)}: capacidade não comercial (aceita apenas ${contexto.capacidadesComerciais.map((valor) => numero.format(valor)).join(", ")} BTU/h).`,
    );
  }
  if (
    posicao === "destaques" &&
    !contexto.capacidadesDestaques.includes(capacidadeBtu)
  ) {
    throw new Error(
      `Curadoria: destaques em ${formatarCapacidadeCurada(capacidadeBtu)}: capacidade fora da curadoria de filtros (${contexto.capacidadesDestaques.map((valor) => numero.format(valor)).join(", ")} BTU/h).`,
    );
  }
  return capacidadeBtu;
}

function validarAparelho(
  id: unknown,
  posicao: string,
  contexto: ContextoCuradoria,
): string {
  if (!ehTexto(id)) {
    throw new Error(
      `Curadoria: ${posicao}: o Aparelho precisa ser um id de texto.`,
    );
  }
  const aparelhoId = id.trim();
  if (!FORMATO_APARELHO_ID.test(aparelhoId)) {
    throw new Error(
      `Curadoria: ${posicao}: id mal formado: ${aparelhoId} (esperado ap-<12 hex>).`,
    );
  }
  if (!contexto.idsConhecidos.has(aparelhoId)) {
    throw new Error(
      `Curadoria: ${posicao}: Aparelho inexistente na base servida: ${aparelhoId}.`,
    );
  }
  if (!contexto.analisesComImagem.has(aparelhoId)) {
    throw new Error(
      `Curadoria: ${posicao}: ${aparelhoId} não tem Análise publicada com imagem de abertura.`,
    );
  }
  if (!contexto.aparelhosComOferta.has(aparelhoId)) {
    throw new Error(
      `Curadoria: ${posicao}: ${aparelhoId} não tem Oferta publicada.`,
    );
  }
  return aparelhoId;
}

function validarLista(
  valor: unknown,
  posicao: string,
  limite: number,
  contexto: ContextoCuradoria,
): string[] {
  if (!Array.isArray(valor)) {
    throw new Error(`Curadoria: ${posicao}: precisa ser uma lista de ids.`);
  }
  if (valor.length > limite) {
    throw new Error(
      `Curadoria: ${posicao}: a lista tem ${valor.length} ids; o limite é ${limite}.`,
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
      throw new Error(`Curadoria: ${posicao}: id repetido: ${aparelhoId}.`);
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
export function validarCuradoria(
  entrada: unknown,
  contexto: ContextoCuradoria,
): CuradoriaValidada {
  if (!objetoSimples(entrada)) {
    throw new Error(
      "Curadoria: o insumo precisa ser um objeto com `hero`, `destaques` e `catalogo`.",
    );
  }
  for (const chave of Object.keys(entrada)) {
    if (!["hero", "destaques", "catalogo"].includes(chave)) {
      throw new Error(`Curadoria: campo desconhecido: ${chave}.`);
    }
  }

  const heroEntrada = entrada.hero === undefined ? {} : entrada.hero;
  if (!objetoSimples(heroEntrada)) {
    throw new Error("Curadoria: `hero` precisa ser um objeto capacidade → id.");
  }
  const hero: Record<string, string | null> = {};
  for (const [chave, valor] of Object.entries(heroEntrada)) {
    const capacidadeBtu = posicaoCapacidade(chave, "hero", contexto);
    const posicao = `hero em ${formatarCapacidadeCurada(capacidadeBtu)}`;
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
      "Curadoria: `destaques` precisa ser um objeto capacidade → lista de ids.",
    );
  }
  const destaques: Record<string, string[]> = {};
  for (const [chave, valor] of Object.entries(destaquesEntrada)) {
    const capacidadeBtu = posicaoCapacidade(chave, "destaques", contexto);
    const lista = validarLista(
      valor,
      `destaques em ${formatarCapacidadeCurada(capacidadeBtu)}`,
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
        `hero em ${formatarCapacidadeCurada(capacidadeBtu)}: capacidade monitorada que não existe na base; nenhum card será montado.`,
      );
    } else if (
      valor === null &&
      !contexto.capacidadesComElegivel.has(capacidadeBtu)
    ) {
      avisos.push(
        `hero em ${formatarCapacidadeCurada(capacidadeBtu)}: capacidade monitorada sem card elegível (Análise com imagem + Oferta).`,
      );
    }
    if (valor === null && capacidadeBtu === contexto.capacidadeInicialHero) {
      avisos.push(
        `hero em ${formatarCapacidadeCurada(capacidadeBtu)}: é a capacidade inicial do hero e está monitorada sem escolha; o card só troca a partir do estado escondido.`,
      );
    }
  }
  for (const chave of Object.keys(destaquesEntrada)) {
    const capacidadeBtu = Number(chave);
    if (!contexto.capacidadesBase.has(capacidadeBtu)) {
      avisos.push(
        `destaques em ${formatarCapacidadeCurada(capacidadeBtu)}: capacidade que não existe na base; a vitrine não abre painel.`,
      );
    } else if (
      (destaques[chave] ?? []).length === 0 &&
      !contexto.capacidadesComElegivel.has(capacidadeBtu)
    ) {
      avisos.push(
        `destaques em ${formatarCapacidadeCurada(capacidadeBtu)}: nenhum Aparelho com Análise e Oferta; a regra automática não monta painel.`,
      );
    }
  }
  for (const aparelhoId of contexto.analisesSemOferta) {
    avisos.push(
      `Análise sem Oferta: ${aparelhoId} (estado inválido, fora de card; a Oferta nasce junto com a Análise).`,
    );
  }

  return {
    curadoria: { hero, destaques, catalogo },
    avisos,
  };
}

/** A lista curada de destaques da capacidade, ou `undefined` para a automática. */
export function idsCuradosDestaques(
  curadoria: Curadoria,
  capacidadeBtu: number,
): readonly string[] | undefined {
  const lista = curadoria.destaques[chaveDaCapacidade(capacidadeBtu)];
  return lista !== undefined && lista.length > 0 ? lista : undefined;
}

/** A lista curada do catálogo, ou `undefined` para a automática. */
export function idsCuradosCatalogo(
  curadoria: Curadoria,
): readonly string[] | undefined {
  return curadoria.catalogo.length > 0 ? curadoria.catalogo : undefined;
}

/**
 * O estado do hero para uma capacidade: fora das chaves o card não reage;
 * dentro delas, `null` é "monitorada sem card".
 */
export function heroDaCapacidade(
  curadoria: Curadoria,
  capacidadeBtu: number,
): { monitorada: boolean; aparelhoId: string | null } {
  const chave = chaveDaCapacidade(capacidadeBtu);
  if (!(chave in curadoria.hero)) {
    return { monitorada: false, aparelhoId: null };
  }
  return { monitorada: true, aparelhoId: curadoria.hero[chave] ?? null };
}

/** As capacidades monitoradas do hero, em ordem crescente. */
export function capacidadesDoHero(curadoria: Curadoria): number[] {
  return Object.keys(curadoria.hero)
    .map(Number)
    .sort((a, b) => a - b);
}

/** Define (ou limpa, com `null`) o card de uma capacidade no hero. */
export function definirHero(
  curadoria: Curadoria,
  capacidadeBtu: number,
  aparelhoId: string | null,
  contexto: ContextoCuradoria,
): Curadoria {
  const proxima: Curadoria = {
    ...curadoria,
    hero: { ...curadoria.hero, [chaveDaCapacidade(capacidadeBtu)]: aparelhoId },
  };
  return validarCuradoria(proxima, contexto).curadoria;
}

/**
 * Define a lista de destaques de uma capacidade. Lista vazia remove a chave e
 * devolve a posição à regra automática.
 */
export function definirDestaques(
  curadoria: Curadoria,
  capacidadeBtu: number,
  aparelhoIds: readonly string[],
  contexto: ContextoCuradoria,
): Curadoria {
  const destaques = { ...curadoria.destaques };
  const chave = chaveDaCapacidade(capacidadeBtu);
  if (aparelhoIds.length === 0) {
    delete destaques[chave];
  } else {
    destaques[chave] = [...aparelhoIds];
  }
  return validarCuradoria({ ...curadoria, destaques }, contexto).curadoria;
}

/** Define a lista global do catálogo; vazia devolve a posição à regra automática. */
export function definirCatalogo(
  curadoria: Curadoria,
  aparelhoIds: readonly string[],
  contexto: ContextoCuradoria,
): Curadoria {
  return validarCuradoria(
    { ...curadoria, catalogo: [...aparelhoIds] },
    contexto,
  ).curadoria;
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
