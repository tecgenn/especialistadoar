# Protótipo — Fase 16 (descartável)

Três variantes de paleta, tipografia da marca, estados do cabeçalho e efeitos de
interação. O layout não muda: logo à esquerda, título à direita, alinhados.

- **A — Ciano Profundo**: paleta `Azul Profundo + Ciano` enviada, adaptada para
  contraste AA. Título em Manrope 700. Botões em azul-petróleo; hover do primário
  em ciano com tinta escura; pílula do slider em ciano; hover de menu preenchido.
- **B — Brisa Suave**: azul-gelo `#79C0E2` (a cor da brisa do hero) como acento;
  título em Source Serif 4 600; botões azul-frio mais escuros; hover de menu por
  sublinhado; pílula e botões sem ciano.
- **C — Gelo Elétrico**: navy quase preto `#061C2C`; ciano `#22D3EE` como acento
  raro; título em Instrument Sans 600; hover de menu com lavagem ciano; item ativo
  em bloco azul-petróleo; botões azul-frio; hover do secundário com borda ciano.

## Como ver

O protótipo é ativado por `#proto=A|B|C` em qualquer rota do site (hash, porque
qualquer querystring na home é redirecionada para `/aparelhos/` pelo código
atual). A escolha fica
em `sessionStorage` para acompanhar a navegação; o botão **Original** na barra
inferior sai do protótipo. A barra flutuante inferior troca A/B/C sem recarregar.

Dependências temporárias no site (removidas ao fim da fase):

- `apps/site/public/prototipo-fase16/` — cópia deste CSS, JS e das duas fontes
  subsetadas (`Manrope` e `Instrument Sans`, só os glifos de "Especialista do Ar").
- Duas tags no `<head>` de `apps/site/src/layouts/Base.astro`.

Arquivos originais enviados: `logo.svg` e `color-palette.md` nesta pasta.

Nada aqui vai para produção. Depois da escolha, a variante vencedora é reescrita
nos tokens, no cabeçalho e nos testes, e esta pasta fica como registro.
