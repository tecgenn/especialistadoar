/**
 * Contrato do formulário de contato (ticket 84, revisto em 2026-11-29). A
 * validação, a leitura da armadilha e a montagem do e-mail vivem aqui, puras,
 * para a Pages Function (`functions/api/contato.ts`), a página e os testes
 * usarem a mesma regra — nada de destino de e-mail, chave de serviço ou I/O neste
 * módulo. Ver ADR-0024.
 */

import { ASSUNTOS_CONTATO } from "./institucionais.ts";

/** Os quatro campos que a página envia. */
export interface MensagemContato {
  nome: string;
  email: string;
  /** Chave de `ASSUNTOS_CONTATO` (`duvida`, `correcao`, `parceria`). */
  assunto: string;
  mensagem: string;
}

export type CampoContato = keyof MensagemContato;
export type ErrosContato = Partial<Record<CampoContato, string>>;

/** Limites compartilhados entre o formulário e o servidor. */
export const LIMITES_CONTATO = {
  nome: 120,
  email: 254,
  mensagem: 4_000,
  /** Tamanho máximo do pedido inteiro; acima disso o servidor recusa. */
  pedido: 20_000,
} as const;

/** O que a função recebe no corpo: os campos e a armadilha (honeypot). */
export interface EntradaContato extends Partial<Record<CampoContato, unknown>> {
  /** Campo escondido: só um robô preenche. */
  botcheck?: unknown;
}

export type ResultadoValidacao =
  | { ok: true; mensagem: MensagemContato }
  | { ok: false; erros: ErrosContato };

/** Chaves aceitas de assunto, na ordem em que a página as oferece. */
export const CHAVES_ASSUNTO: readonly string[] = ASSUNTOS_CONTATO.map(
  (assunto) => assunto.chave,
);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/**
 * Um pedido é de robô quando a armadilha escondida vem preenchida. O campo é
 * invisível na página, então nenhuma pessoa o preenche.
 */
export function pareceRobo(entrada: EntradaContato): boolean {
  return texto(entrada.botcheck) !== "";
}

/** Normaliza e valida o corpo do formulário. */
export function validarContato(entrada: EntradaContato): ResultadoValidacao {
  const nome = texto(entrada.nome);
  const email = texto(entrada.email);
  const assunto = texto(entrada.assunto);
  const mensagem = texto(entrada.mensagem);
  const erros: ErrosContato = {};

  if (nome.length < 2) {
    erros.nome = "Informe seu nome completo.";
  } else if (nome.length > LIMITES_CONTATO.nome) {
    erros.nome = `Use no máximo ${LIMITES_CONTATO.nome} caracteres no nome.`;
  }

  if (!EMAIL.test(email)) {
    erros.email = "Informe um endereço de e-mail válido.";
  } else if (email.length > LIMITES_CONTATO.email) {
    erros.email = "O endereço de e-mail é longo demais.";
  }

  if (!CHAVES_ASSUNTO.includes(assunto)) {
    erros.assunto = "Escolha uma opção de assunto.";
  }

  if (mensagem.length < 10) {
    erros.mensagem = "Escreva pelo menos 10 caracteres na sua mensagem.";
  } else if (mensagem.length > LIMITES_CONTATO.mensagem) {
    erros.mensagem = `Use no máximo ${LIMITES_CONTATO.mensagem} caracteres na mensagem.`;
  }

  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  return { ok: true, mensagem: { nome, email, assunto, mensagem } };
}

export interface EmailContato {
  /** Assunto do e-mail que chega na caixa de entrada. */
  assunto: string;
  /** Corpo em texto puro (nada de HTML montado com dado de visitante). */
  texto: string;
  /** Endereço do visitante, para responder direto. */
  respostaPara: string;
}

/** Monta o e-mail a partir da mensagem já validada. */
export function montarEmailContato(mensagem: MensagemContato): EmailContato {
  const assunto = ASSUNTOS_CONTATO.find(
    (opcao) => opcao.chave === mensagem.assunto,
  );

  return {
    assunto: `[Especialista do Ar] ${assunto?.assunto ?? mensagem.assunto}`,
    texto: [
      `Nome: ${mensagem.nome}`,
      `E-mail: ${mensagem.email}`,
      `Assunto: ${assunto?.assunto ?? mensagem.assunto}`,
      "",
      mensagem.mensagem,
    ].join("\n"),
    respostaPara: mensagem.email,
  };
}
