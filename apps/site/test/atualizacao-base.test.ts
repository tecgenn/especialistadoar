import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  extrairDataDoNome,
  filtrarArquivosDoStatusGit,
  linhaResumoDaRevisao,
  mensagemNomeInvalidoEmRaw,
  montarComandosGit,
  nomeInvalidoEmRaw,
  resolverCaminhoCsv,
  temExtensaoCsv,
  validarDataIso,
} from "../src/lib/atualizacao-base.ts";

/**
 * Testes puros da atualização da base de aparelhos (ticket 158): data do
 * nome, nome canônico em data/raw/, filtro do git status e comandos sugeridos.
 * Sem arquivo, sem build e sem git.
 */

describe("atualização da base: datas", () => {
  it("aceita YYYY-MM-DD real e recusa formato ou data inválida", () => {
    expect(validarDataIso("2026-11-25")).toBe("2026-11-25");
    expect(validarDataIso(" 2026-11-25 ")).toBe("2026-11-25");
    expect(validarDataIso("25/11/2026")).toBeNull();
    expect(validarDataIso("2026-2-5")).toBeNull();
    expect(validarDataIso("2026-02-31")).toBeNull();
    expect(validarDataIso("2026-13-01")).toBeNull();
    expect(validarDataIso("")).toBeNull();
  });

  it("sugere a data pelo nome do arquivo nos dois formatos", () => {
    expect(extrairDataDoNome("inmetro-export-2026-11-25.csv")).toBe(
      "2026-11-25",
    );
    expect(extrairDataDoNome("base-24-09-2026.csv")).toBe("2026-09-24");
    expect(extrairDataDoNome("/home/eu/Downloads/base-05-02-2027.csv")).toBe(
      "2027-02-05",
    );
    expect(extrairDataDoNome("pasta-2020-01-01/base-24-09-2026.csv")).toBe(
      "2026-09-24",
    );
  });

  it("ignora data inexistente no nome e prefere YYYY-MM-DD", () => {
    expect(extrairDataDoNome("base-31-02-2026.csv")).toBeNull();
    expect(extrairDataDoNome("inmetro.csv")).toBeNull();
    expect(extrairDataDoNome("inmetro-2026-09-24-base-24-09-2026.csv")).toBe(
      "2026-09-24",
    );
  });
});

describe("atualização da base: arquivo e destino", () => {
  it("confere a extensão .csv sem caixa", () => {
    expect(temExtensaoCsv("base.csv")).toBe(true);
    expect(temExtensaoCsv("BASE.CSV")).toBe(true);
    expect(temExtensaoCsv("base.txt")).toBe(false);
    expect(temExtensaoCsv("csv")).toBe(false);
  });

  it("resolve nome solto em data/raw/, relativo ao repo e caminho absoluto", () => {
    // Caminhos absolutos de verdade no sistema atual: no Windows o `resolve`
    // do `/repo` sem letra de unidade vira o caminho na unidade corrente.
    const repo = resolve("/repo");
    const raw = join(repo, "data/raw");
    const casa = resolve("/home/eu");
    const absoluto = resolve("/tmp/base.csv");
    const existeEmRaw = (caminho: string) =>
      caminho === join(raw, "inmetro-export-2026-11-25.csv");
    expect(
      resolverCaminhoCsv(
        "inmetro-export-2026-11-25.csv",
        raw,
        repo,
        casa,
        existeEmRaw,
      ),
    ).toBe(join(raw, "inmetro-export-2026-11-25.csv"));
    expect(
      resolverCaminhoCsv("Downloads/base.csv", raw, repo, casa, () => false),
    ).toBe(join(repo, "Downloads/base.csv"));
    expect(resolverCaminhoCsv(absoluto, raw, repo, casa, () => false)).toBe(
      absoluto,
    );
    expect(
      resolverCaminhoCsv("~/Downloads/base.csv", raw, repo, casa, () => false),
    ).toBe(join(casa, "Downloads/base.csv"));
  });

  it("recusa nome fora do padrão em qualquer ponto dentro de data/raw/", () => {
    const raw = "/repo/data/raw";
    expect(
      nomeInvalidoEmRaw(`${raw}/inmetro-export-2026-11-25.csv`, raw),
    ).toBeNull();
    expect(nomeInvalidoEmRaw(`${raw}/arquivo.csv`, raw)).toBe("arquivo.csv");
    expect(nomeInvalidoEmRaw("/repo/Downloads/arquivo.csv", raw)).toBeNull();
    expect(nomeInvalidoEmRaw(`${raw}/sub/arquivo.csv`, raw)).toBe(
      "sub/arquivo.csv",
    );
    expect(
      nomeInvalidoEmRaw(`${raw}/antigos/inmetro-export-2026-01-01.csv`, raw),
    ).toBe("antigos/inmetro-export-2026-01-01.csv");
    const mensagem = mensagemNomeInvalidoEmRaw("arquivo.csv");
    expect(mensagem).toContain("data/raw/inmetro-export-YYYY-MM-DD.csv");
    expect(mensagem).toContain('Mova "arquivo.csv" para fora de data/raw/');
  });
});

describe("atualização da base: arquivos e comandos do git", () => {
  const status = [
    "?? data/raw/inmetro-export-2026-09-24.csv",
    " M data/build/manifest.json",
    " M data/build/aparelhos.jsonl",
    "?? reports/revisao-2026-09-24.md",
    " M data/excecoes-manuais.jsonl",
    " M data/marcas-catalogo.jsonl",
    " M apps/site/selecao.json",
    "?? notes.txt",
    "",
  ].join("\n");

  it("filtra só os caminhos da base, do build, dos relatórios e dos curados", () => {
    expect(filtrarArquivosDoStatusGit(status)).toEqual([
      "data/raw/inmetro-export-2026-09-24.csv",
      "data/build/manifest.json",
      "data/build/aparelhos.jsonl",
      "reports/revisao-2026-09-24.md",
      "data/excecoes-manuais.jsonl",
      "data/marcas-catalogo.jsonl",
    ]);
  });

  it("trata renomeação e caminho entre aspas no porcelain", () => {
    const saida = [
      'R  data/raw/antigo.csv -> "data/raw/inmetro-export-2026-09-24.csv"',
      "?? data/vinculos-confirmados.jsonl",
      "",
    ].join("\n");
    expect(filtrarArquivosDoStatusGit(saida)).toEqual([
      "data/raw/inmetro-export-2026-09-24.csv",
      "data/vinculos-confirmados.jsonl",
    ]);
  });

  it("monta git add e git commit em inglês, sem executar nada", () => {
    const comandos = montarComandosGit(
      [
        "data/raw/inmetro-export-2026-09-24.csv",
        "data/build/manifest.json",
        "reports/revisao-2026-09-24.md",
      ],
      "2026-09-24",
    );
    expect(comandos.add).toBe(
      "git add data/raw/inmetro-export-2026-09-24.csv data/build/manifest.json reports/revisao-2026-09-24.md",
    );
    expect(comandos.commit).toBe(
      'git commit -m "Update INMETRO base to 2026-09-24 export"',
    );
    expect(comandos.mensagem).toBe("Update INMETRO base to 2026-09-24 export");
  });

  it("resume os números da revisão", () => {
    expect(
      linhaResumoDaRevisao({
        novos: [{}, {}],
        alterados: [{}],
        ausentes: [{}, {}, {}],
        anomaliasNovas: [],
        vinculosSugeridos: [{}],
      }),
    ).toBe(
      "Novos: 2 · Alterados: 1 · Ausentes: 3 · Anomalias novas: 0 · Vínculos sugeridos: 1",
    );
  });
});
