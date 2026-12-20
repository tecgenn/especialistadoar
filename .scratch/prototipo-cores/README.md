# Protótipo descartável — variantes de cor (pós-Fase 16)

Pergunta: qual direção de paleta o site deve seguir? O protótipo reproduz a
home real (cabeçalho, hero com imagem, console, cartão de aparelho, destaque,
FAQ e rodapé) com três conjuntos de cores. O layout não muda.

- **A — Ciano Profundo (atual)**: `#22D3EE` preenchendo seleção e hover; rodapé
  com a imagem teal sem véu.
- **B — Brisa Azul (recomendada)**: acento `#38BDF8` só em pílula/alça e hover;
  seleção em azul-gelo lavado com borda `#0284C7`; hover do primário em
  `#1A5878`; hero com gradiente à esquerda e rodapé com véu `#082F49` 80–86%;
  imagens de simulação na família `#082F49` (`assets/hero-b.webp`,
  `assets/hero-b-mobile.webp` e `assets/footer-b.webp`).
- **C — Instrumento Grafite (contida)**: fundo `#0B1F2B`, ação `#12303F`,
  seleção em tinta e acento `#7DD3FC` só em detalhes; hero e rodapé quase
  chapados.

Os botões do cartão ("Ver análise", "Ver ficha técnica", "Ver oferta") têm
raio de 8 px (`--raio-md`), como no site atual.

Na variante B, a barra inferior tem o seletor **Botões**:

- **Unificado 3** (padrão): repouso da B anterior e hover de chip em todos os
  botões. Primário ("Continuar no Assistente", "Ver oferta"): repouso `#0F3D5C`
  com branco; hover/foco fundo `#E0F2FE`, borda 2 px `#0284C7` (1 px + sombra
  interna, sem mudar o tamanho) e texto `#082F49`; ativo `#BAE6FD`. Secundário:
  branco com borda neutra; hover/foco fundo `#F0F9FF`, borda 1 px `#0284C7` e
  texto `#082F49`; ativo `#E0F2FE`. Chips: hover com borda `#0284C7` e fundo
  `#F0F9FF`.
- **Unificado 2**: primário em `#075985` com branco; hover/foco `#0369A1`
  com branco; secundário branco com hover `#F0F9FF`, borda `#0284C7` e texto
  `#075985`.
- **Unificado**: versão anterior do botão unificado (repouso `#0F3D5C`, hover
  `#1A5878` com borda `#38BDF8`; secundário com hover `#E0F2FE`).
- **B anterior**: "Ver oferta" em `#0F3D5C` com branco; no hover/foco
  `#38BDF8` com texto `#082F49` (como na resposta anterior).

## Como ver

```bash
cd .scratch/prototipo-cores && python3 -m http.server 4400
```

Abra `http://127.0.0.1:4400/`. Troque a variante pela barra flutuante inferior,
pelas setas do teclado ou por `?variant=A|B|C`; o seletor de botões da B também
aceita `?botoes=anterior|unificado|v2` (o padrão é `v3`, o Unificado 3).

A barra inferior mostra a descrição e as cores de cada variante. Em A e C as
imagens são as atuais do site; em B são simulações de como ficariam imagens
novas na família `#082F49`. O protótipo fica fora do build (`.scratch/`), não é
importado pelo site e pode ser apagado depois da decisão.

**Decisão (2026-12-20):** variante **B — Brisa Azul** com o modo de botões
**Unificado 3**. A implementação está no ticket **147** (`.scratch/especialista-do-ar/issues/147-identidade-brisa-azul-botoes-unificados.md`)
e na extensão da spec `.scratch/especialista-do-ar/spec-fase16.md`. As imagens
do hero e do rodapé não entram no ticket: os prompts para gerá-las estão em
`prompts-imagens.md`, nesta pasta, e a substituição será feita em outra sessão.
