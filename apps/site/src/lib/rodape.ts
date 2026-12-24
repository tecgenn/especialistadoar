/**
 * Texto da Versão da tabela no rodapé global (ticket 156).
 *
 * O rodapé não escreve hash, data nem contagem à mão: a linha sai do
 * `manifest.json` no build. A formatação é pura e testável fora do seam de
 * build; a data vem de `AAAA-MM-DD` e é escrita como `dd/mm/aaaa` sem depender
 * do fuso do ambiente, e a contagem usa o separador de milhar do pt-BR.
 */
import type { VersaoDaTabela } from "@especialista-do-ar/pipeline";

const FORMATO_DE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
const NUMERO_PT_BR = new Intl.NumberFormat("pt-BR");

export function dataDaVersao(obtidoEm: string): string {
  const partes = FORMATO_DE_DATA.exec(obtidoEm);
  if (!partes) {
    throw new Error(
      `Data inválida no manifest: "${obtidoEm}" (esperado AAAA-MM-DD).`,
    );
  }
  const [, ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

export function textoDaVersao(
  versao: Pick<VersaoDaTabela, "hash" | "obtidoEm" | "contagemLinhas">,
): string {
  const partes = [
    `Versão: ${versao.hash.slice(0, 12)}`,
    `Atualizada em ${dataDaVersao(versao.obtidoEm)}`,
  ];
  if (versao.contagemLinhas !== null) {
    partes.push(`${NUMERO_PT_BR.format(versao.contagemLinhas)} registros`);
  }
  return partes.join(" · ");
}
