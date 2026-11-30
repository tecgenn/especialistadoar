import { describe, expect, it } from "vitest";
// @ts-expect-error — `astro.config.mjs` é JavaScript puro, sem declaração de tipos.
import config from "../astro.config.mjs";

/**
 * Configuração do prefetch seletivo (ticket 90). O site continua MPA: o Astro
 * pré-carrega no hover/foco apenas os links marcados com `data-astro-prefetch`,
 * porque `prefetchAll` segue no padrão `false`.
 */
describe("prefetch seletivo", () => {
  it("usa hover como estratégia padrão sem pré-carregar todos os links", () => {
    expect(config.prefetch).toEqual({ defaultStrategy: "hover" });
  });
});
