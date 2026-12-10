// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";

/**
 * O script inline do cartão do hero (ticket 120), executado como o navegador o
 * executaria. O build só prova que o HTML sai com todos os cartões, com 12.000
 * visível e com o listener; aqui o contrato que o HTML estático não revela:
 * trocar o cartão ativo, esmaecer nas chaves monitoradas sem cartão e nas
 * chaves fora das monitoradas, e limpar o esmaecido ao voltar para um cartão.
 */

const FONTE = readFileSync(
  join(process.cwd(), "apps/site/src/components/HomeHeroCartao.astro"),
  "utf8",
);

function scriptDoCartao(): string {
  const achado = FONTE.match(/<script is:inline>([\s\S]*?)<\/script>/);
  const codigo = achado?.[1];
  if (codigo === undefined) {
    throw new Error("HomeHeroCartao.astro sem <script is:inline>");
  }
  return codigo;
}

function exigir<T>(valor: T | null, mensagem: string): T {
  if (valor === null) throw new Error(mensagem);
  return valor;
}

function montarHero(): HTMLElement {
  document.body.innerHTML = `
    <div
      class="home-hero-cartao"
      data-hero-cartao
      data-capacidades="9000,12000,60000"
    >
      <div
        class="home-hero-cartao-item home-hero-cartao-item--ativo"
        data-capacidade="12000"
      >12.000</div>
      <div class="home-hero-cartao-item" data-capacidade="9000" hidden>9.000</div>
    </div>
  `;
  new Function(scriptDoCartao())();
  return exigir(
    document.querySelector<HTMLElement>("[data-hero-cartao]"),
    "cartão do hero ausente na fixture",
  );
}

function item(cartao: HTMLElement, capacidadeBtu: number): HTMLElement {
  return exigir(
    cartao.querySelector<HTMLElement>(`[data-capacidade="${capacidadeBtu}"]`),
    `item de ${capacidadeBtu} ausente na fixture`,
  );
}

function trocar(capacidadeBtu: number | null): void {
  window.dispatchEvent(
    new CustomEvent("capacidade-hero", { detail: { capacidadeBtu } }),
  );
}

function estaAtivo(cartao: HTMLElement, capacidadeBtu: number): boolean {
  return item(cartao, capacidadeBtu).classList.contains(
    "home-hero-cartao-item--ativo",
  );
}

function estaEsmaecido(cartao: HTMLElement): boolean {
  return cartao.classList.contains("home-hero-cartao--esmaecido");
}

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("cartão do hero: troca pela capacidade do console", () => {
  it("nasce com 12.000 visível e os demais hidden", () => {
    const cartao = montarHero();

    expect(item(cartao, 12000).hidden).toBe(false);
    expect(estaAtivo(cartao, 12000)).toBe(true);
    expect(item(cartao, 9000).hidden).toBe(true);
    expect(estaAtivo(cartao, 9000)).toBe(false);
    expect(estaEsmaecido(cartao)).toBe(false);
  });

  it("troca para a capacidade monitorada que tem cartão", () => {
    const cartao = montarHero();

    trocar(9000);

    expect(item(cartao, 9000).hidden).toBe(false);
    expect(estaAtivo(cartao, 9000)).toBe(true);
    expect(estaAtivo(cartao, 12000)).toBe(false);
    expect(estaEsmaecido(cartao)).toBe(false);

    trocar(12000);

    expect(item(cartao, 12000).hidden).toBe(false);
    expect(estaAtivo(cartao, 12000)).toBe(true);
    expect(estaAtivo(cartao, 9000)).toBe(false);
  });

  it("esmaece sem trocar numa chave monitorada que não tem cartão", () => {
    const cartao = montarHero();

    trocar(60000);

    expect(estaEsmaecido(cartao)).toBe(true);
    expect(item(cartao, 12000).hidden).toBe(false);
    expect(estaAtivo(cartao, 12000)).toBe(true);
    expect(item(cartao, 9000).hidden).toBe(true);
  });

  it("esmaece sem trocar numa capacidade fora das monitoradas", () => {
    const cartao = montarHero();

    trocar(42000);

    expect(estaEsmaecido(cartao)).toBe(true);
    expect(item(cartao, 12000).hidden).toBe(false);
    expect(estaAtivo(cartao, 12000)).toBe(true);
  });

  it("esmaece sem trocar quando a seleção é nula", () => {
    const cartao = montarHero();

    trocar(null);

    expect(estaEsmaecido(cartao)).toBe(true);
    expect(item(cartao, 12000).hidden).toBe(false);
    expect(estaAtivo(cartao, 12000)).toBe(true);
  });

  it("limpa o esmaecido ao voltar para um cartão", () => {
    const cartao = montarHero();

    trocar(42000);
    expect(estaEsmaecido(cartao)).toBe(true);

    trocar(9000);

    expect(estaEsmaecido(cartao)).toBe(false);
    expect(estaAtivo(cartao, 9000)).toBe(true);
    expect(item(cartao, 9000).hidden).toBe(false);
  });
});
