# ADR-0025 — Direção visual: instrumento de climatização

## Status

Aceito (ticket 89 — QA visual, documentação e fechamento da Fase 12).

## Contexto

A Fase 12 redesenhou todo o site como um "instrumento de climatização": denso, técnico, calmo, sem escuridade e sem animação de enfeite. Ao longo da fase a paleta primária passou do petróleo (`#123F45`) para o azul-frio/gelo (`#0E6B8A`, ticket 92), o acento de sinal passou do âmbar para o ciano (`#0F8FA8`, ticket 102), o chão foi calibrado para branco quase puro (`#F8F8F7`, ticket 91) e a régua de capacidade da home foi removida (ticket 94), deixando o simulador do hero como a única leitura de escala da primeira tela. Este ADR carboniza essas decisões.

## Decisão

Adotamos a direção **"instrumento de climatização"**, regida pelas seguintes regras:

- **Três vozes (matéria e cor):** tinta (`#0A1F22`) para dados e leitura principal, giz (`#FDFDFB`) para superfícies elevadas e papel (`#F8F8F7`) para o chão; mineral (`#ECECEB`) e hairline (`#D5D8D5`) para divisórias. Azul-frio (`#0E6B8A`) como primária de ação; ciano (`#0F8FA8`) só como acento gráfico e de foco — **nunca como texto de corpo** (texto em ciano usa `focus-ink`, `#0B6F83`). As Classes A–F com suas lavagens são as **únicas cores saturadas de dado**; não há escala térmica nem resquício dela.
- **Sem dark mode:** nenhuma superfície escura nova. O rodapé é azul-frio escuro (`#084D66`) com foco giz — a exceção controlada.
- **Sem biblioteca de animação:** movimento apenas via CSS nativo (transições/keyframes), respeitando `prefers-reduced-motion`; nada de conteúdo escondido atrás de animação. A única animação orquestrada era a entrada da régua, removida com ela (ticket 94).
- **Simulador do hero como única leitura de escala:** a primeira tela termina no simulador (área + incidência de sol → capacidade comercial + contagem de aparelhos dessa capacidade e de Classe A). Não há segunda escala nem régua concorrente; a navegação por capacidade vive nos chips de **Capacidade** do catálogo — desde o ticket 126 (2026-12-15) são as seis capacidades exatas curadas, não faixas: as faixas de capacidade saíram da interface e sobraram só no contrato de URL, para os links antigos.
- **Contenção de interface:** nenhum elemento decorativo sem função; nenhum cartão substitui linha de tabela (a tabela continua tabela em todos os breakpoints, com rolagem horizontal contida); nenhuma promessa de preço, desconto ou economia; o link de afiliado não exibe preço visível, só "Ver oferta" com a marca da loja e o aviso no `title`/nome acessível.

## Razões

A confiança do visitante vem da proveniência (INMETRO) e da consistência, não de ruído visual. O ciano de foco e a primária azul-frio dão sinal sem escuridade; o simulador transforma a promessa do site ("seu conforto começa pela escolha certa") num instrumento de decisão imediato.

## Aviso sobre numeração

`ADR-0024` já está atribuído ao envio do formulário de contato (ticket 84). Por isso, esta decisão de direção visual fica registrada como **ADR-0025**, e não como `ADR-0024` como o ticket 89 inicialmente indicava.

## Relações

- `DESIGN.md`: contrato visual (tokens, componentes, medidas reais), mantido sincronizado com o CSS.
- `CONTEXT.md`: verbetes "Instrumento de climatização", "Simulador do hero" e "Datasheet".
- ADR-0024 (contato), ADR-0016 (marca de catálogo), ADR-0022 (custo estimado), ADR-0023 (divulgação de oferta).
