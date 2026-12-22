#!/usr/bin/env python3
"""Gera as páginas HTML do protótipo descartável da Fase 17.

Roda de qualquer lugar do repositório:
    python3 .scratch/prototipo-fase17/build.py
Ler: cd .scratch/prototipo-fase17 && python3 -m http.server 4400
"""
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
DIST = BASE.parent.parent / "apps/site/dist"
FONTE_HTML = DIST / "analises/index.html"

bruto = FONTE_HTML.read_text(encoding="utf-8")
cabecalho = bruto[bruto.find('<header class="site-header"') : bruto.find("</header>") + 9]
rodape = bruto[bruto.find('<footer class="site-footer"') : bruto.find("</footer>") + 9]
scripts = re.findall(r"<script>(.*?)</script>", bruto, re.S)
script_menu = scripts[-1]

# Links internos do cabeçalho/rodapé viram "#" para não sair do protótipo.
cabecalho = re.sub(r'href="/[^"]*"', 'href="#"', cabecalho)
rodape = re.sub(r'href="/[^"]*"', 'href="#"', rodape)
cabecalho = cabecalho.replace(" data-astro-prefetch", "")
rodape = rodape.replace(" data-astro-prefetch", "")

ICONE_SETA = (
    '<svg class="icone" width="16" height="16" viewBox="0 0 24 24" fill="none" '
    'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" '
    'stroke-linejoin="round" aria-hidden="true" focusable="false">'
    '<path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>'
)

OFERTA_NOMES = {
    "1": "Faixa dividida",
    "2": "Mineral com modelo em mono",
    "3": "Cartão técnico com marca em pílula",
}
FRASE_FIM = "Confira a tensão e a instalação antes de comprar na loja."


def pagina(titulo, corpo, com_js_variantes=True):
    return f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo} — Protótipo Fase 17</title>
<link rel="stylesheet" href="proto-base.css">
<link rel="stylesheet" href="proto.css">
<script>document.documentElement.dataset.menu = "js";</script>
</head>
<body data-largura="leitura">
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
{cabecalho}
{corpo}
{rodape}
<script>{script_menu}</script>
{"<script src=\"proto.js\"></script>" if com_js_variantes else ""}
</body>
</html>
"""


def oferta_card(variante, frase=None, com_atributos=True):
    if frase is None:
        frase = "Onde encontrar este modelo — a compra acontece na loja."
    nome = OFERTA_NOMES[variante]
    atributos = f' data-proto-oferta-variant="{variante}" data-proto-oferta-nome="{nome}"' if com_atributos else ""
    return f"""
<section class="proto-oferta proto-oferta--{variante}"{atributos} aria-label="Oferta — Samsung F-AR60H12D1AW">
  <div class="proto-oferta-inner">
    <p class="proto-oferta-modelo">F-AR60H12D1AW <span class="proto-oferta-marca">Samsung</span></p>
    <p class="proto-oferta-frase">{frase}</p>
    <div class="proto-oferta-acao">
      <a class="proto-oferta-loja" href="#" rel="sponsored nofollow noopener" target="_blank" aria-label="Ver oferta no Mercado Livre — link de afiliado">
        <span class="loja-marca loja-marca--mercado-livre"><img class="loja-logo" src="assets/mercado-livre.svg" width="79" height="20" alt="Mercado Livre" title="link de afiliado"></span>
      </a>
      <a class="botao botao-primario proto-oferta-botao" href="#" rel="sponsored nofollow noopener" target="_blank" aria-label="Ver oferta — Mercado Livre — link de afiliado">Ver oferta {ICONE_SETA}</a>
    </div>
  </div>
</section>"""


def ofertas_para_painel(frase=None):
    """As três variantes de cartão lado a lado no DOM; o JS esconde as não escolhidas.
    A variante 2 (escolhida) vem primeiro, então é o padrão sem ?oferta=."""
    saida = []
    for i, v in enumerate(("2", "1", "3")):
        ocultar = "" if i == 0 else " hidden"
        card = oferta_card(v, frase=frase, com_atributos=False)
        saida.append(
            f'<div class="proto-oferta-slot" data-proto-oferta-variant="{v}" data-proto-oferta-nome="{OFERTA_NOMES[v]}"{ocultar}>{card}</div>'
        )
    return "\n".join(saida)


# --------------------------------------------------------------------------
# Página de análises (3 variantes de layout + cartão)
# --------------------------------------------------------------------------
CARTOES = [
    {
        "marca": "LG",
        "capacidade": "9.000 BTU/h",
        "modelo": "S3-Q09AA31F",
        "titulo": "LG Dual Inverter AI Voice 9.000 BTUs: vale a pena?",
        "resumo": "Análise do LG S3-Q09AA31F (9.000 BTUs, 220 V): 311,2 kWh/ano, IDRS 7,00, Classe A, Dual Inverter, ThinQ e as ressalvas antes de comprar.",
        "real": True,
    },
    {
        "marca": "Samsung",
        "capacidade": "12.000 BTU/h",
        "modelo": "F-AR60H12D1AW",
        "titulo": "Samsung WindFree AI Pro 12.000 BTUs: vale a pena?",
        "resumo": "Análise do Samsung F-AR60H12D1AW (12.000 BTUs): WindFree, AI Energy Mode, SmartThings, Classe A e o que o INMETRO diz sobre consumo e eficiência.",
        "real": True,
    },
    {
        "marca": "Midea",
        "capacidade": "9.000 BTU/h",
        "modelo": "MSAGB-09 (exemplo)",
        "titulo": "Midea Xtreme Save Connect 9.000: o essencial para o quarto",
        "resumo": "Exemplo de cartão para testar a grade. Consumo anual, IDRS, Classe e o que muda no uso noturno.",
        "real": False,
    },
    {
        "marca": "TCL",
        "capacidade": "12.000 BTU/h",
        "modelo": "TAC-12CHSA (exemplo)",
        "titulo": "TCL FreshIN 2.0 12.000: ar renovado sem abrir a janela",
        "resumo": "Exemplo de cartão para testar a grade. Variação de título, resumo e modelo para comparar densidade.",
        "real": False,
    },
]

IMG_PADRAO = "assets/ar-condicionado-padrao.webp"


def meta_html(c):
    return f'<p class="proto-meta"><span class="proto-meta-marca">{c["marca"]}</span><span>{c["capacidade"]}</span></p>'


def acoes_html(com_seta=True):
    seta = ICONE_SETA if com_seta else ""
    return (
        '<div class="proto-acoes">'
        f'<a class="botao botao-primario" href="analise.html">Ler análise {seta}</a>'
        '<a class="botao botao-secundario" href="#">Ficha técnica</a>'
        "</div>"
    )


cartao_a = "".join(
    f"""<li>
  <article class="proto-card proto-cartao-a">
    <a class="proto-card-midia" href="analise.html" tabindex="-1" aria-hidden="true"><img src="{IMG_PADRAO}" alt="" width="1184" height="880"></a>
    <div class="proto-cartao-a-corpo">
      {meta_html(c)}
      <h2 class="proto-card-titulo"><a href="analise.html">{c["titulo"]}</a></h2>
      <p class="proto-card-resumo">{c["resumo"]}</p>
      {acoes_html()}
    </div>
  </article>
</li>"""
    for c in CARTOES
)

cartao_b = "".join(
    f"""<li>
  <article class="proto-card proto-cartao-b">
    <div class="proto-cartao-b-topo">
      <span class="proto-card-midia" aria-hidden="true"><img src="{IMG_PADRAO}" alt="" width="1184" height="880"></span>
      <div class="proto-cartao-b-id">
        {meta_html(c)}
        <p class="proto-cartao-b-modelo">{c["modelo"]}</p>
      </div>
    </div>
    <h2 class="proto-card-titulo"><a href="analise.html">{c["titulo"]}</a></h2>
    <p class="proto-card-resumo">{c["resumo"]}</p>
    {acoes_html(com_seta=False)}
  </article>
</li>"""
    for c in CARTOES
)

cartao_c = "".join(
    f"""<li>
  <article class="proto-card proto-cartao-c">
    <a class="proto-card-midia" href="analise.html" tabindex="-1" aria-hidden="true"><img src="{IMG_PADRAO}" alt="" width="1184" height="880"></a>
    <div class="proto-cartao-c-corpo">
      {meta_html(c)}
      <h2 class="proto-card-titulo"><a href="analise.html">{c["titulo"]}</a></h2>
      <p class="proto-card-resumo">{c["resumo"]}</p>
      {acoes_html(com_seta=False)}
    </div>
  </article>
</li>"""
    for c in CARTOES
)

cartao_d = "".join(
    f"""<li>
  <article class="proto-card proto-cartao-d">
    <span class="proto-cartao-d-midia" aria-hidden="true"><img src="{IMG_PADRAO}" alt="" width="1184" height="880"></span>
    <div class="proto-cartao-d-id">
      {meta_html(c)}
      <p class="proto-cartao-d-modelo">{c["modelo"]}</p>
    </div>
    <h2 class="proto-card-titulo"><a href="analise.html">{c["titulo"]}</a></h2>
    <p class="proto-card-resumo">{c["resumo"]}</p>
    {acoes_html(com_seta=True)}
  </article>
</li>"""
    for c in CARTOES
)

analises_body = f"""
<main id="conteudo" tabindex="-1">
  <div class="proto-wrap">
    <div class="proto-cabecalho">
      <h1>Análises</h1>
      <p class="intro">Leituras editoriais para decidir a compra, sempre com link para os dados oficiais do INMETRO de cada Aparelho.</p>
    </div>
    <p class="proto-aviso-proto">Protótipo descartável — os cartões 03 e 04 são exemplos para testar a grade (hoje existem 2 análises publicadas). A imagem dos cartões é a imagem padrão nova, decorativa (alt vazio).</p>

    <section data-proto-panel="D" data-proto-nome="Mista — 2 colunas no estilo B (escolhida)">
      <ol class="proto-d-grade">{cartao_d}</ol>
    </section>
    <section data-proto-panel="A" data-proto-nome="Pranchas em duas colunas" hidden>
      <ol class="proto-a-grade">{cartao_a}</ol>
    </section>
    <section data-proto-panel="B" data-proto-nome="Compactos em três colunas" hidden>
      <ol class="proto-b-grade">{cartao_b}</ol>
    </section>
    <section data-proto-panel="C" data-proto-nome="Horizontais em duas colunas" hidden>
      <ol class="proto-c-grade">{cartao_c}</ol>
    </section>
  </div>
</main>
<div class="proto-barra" role="region" aria-label="Seletor de variantes do protótipo">
  <button type="button" data-proto-prev aria-label="Variante anterior">←</button>
  <span class="proto-barra-rotulo" data-proto-rotulo>Página: A</span>
  <button type="button" data-proto-next aria-label="Próxima variante">→</button>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <span class="proto-barra-grupo">
    <button type="button" data-proto-set-variant="D" aria-pressed="true">D</button>
    <button type="button" data-proto-set-variant="A" aria-pressed="false">A</button>
    <button type="button" data-proto-set-variant="B" aria-pressed="false">B</button>
    <button type="button" data-proto-set-variant="C" aria-pressed="false">C</button>
  </span>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <a href="index.html">Início</a>
  <a href="analise.html">Análise individual</a>
  <a href="oferta.html">Cartão de oferta</a>
</div>
"""

(BASE / "analises.html").write_text(
    pagina("Página de análises", analises_body), encoding="utf-8"
)

# --------------------------------------------------------------------------
# Análise individual (3 variantes de página)
# --------------------------------------------------------------------------
corpo = (BASE / "assets/analise-body.html").read_text(encoding="utf-8").replace(' loading="lazy"', "")

# Ponto médio: antes de "SmartThings".
m = re.search(r"<h2[^>]*>SmartThings[^<]*</h2>", corpo)
if not m:
    raise SystemExit("não achei o H2 SmartThings no corpo de exemplo")
corpo_1, corpo_2 = corpo[: m.start()], corpo[m.start() :]

# Índice lateral (H2 do corpo)
indice_itens = []
for hm in re.finditer(r'<h2[^>]*id="([^"]+)"[^>]*>(.*?)</h2>', corpo, re.S):
    texto = re.sub(r"<[^>]+>", "", hm.group(2))
    indice_itens.append(f'<li><a href="#{hm.group(1)}">{texto}</a></li>')
indice_html = "".join(indice_itens)

trilha = """
<nav class="trilha analise-trilha" aria-label="Trilha de navegação">
  <ol>
    <li><a href="#">Início</a></li>
    <li><a href="analises.html">Análises</a></li>
    <li><span aria-current="page">Samsung WindFree AI Pro 12.000 BTUs: vale a pena?</span></li>
  </ol>
</nav>
"""

cabecalho_analise = """
<header class="analise-cabecalho">
  <h1 class="analise-titulo">Samsung WindFree AI Pro 12.000 BTUs: vale a pena?</h1>
  <p class="analise-meta"><time datetime="2026-11-06">2026-11-06</time><span aria-hidden="true">·</span><span>8 min de leitura</span></p>
</header>
"""

nota = """
<aside class="proto-nota" role="note" aria-label="Aviso de transparência">
  <strong>Aviso de transparência.</strong> Este artigo contém links de afiliados. Podemos receber uma comissão pelas compras realizadas através desses links, sem custo adicional para você.
</aside>
"""

cta_assistente = """
<section class="cta-cartao">
  <div class="cta-cartao-cabecalho"><h2 class="cta-cartao-titulo">Calcular os BTUs do meu ambiente</h2></div>
  <p class="cta-cartao-descricao">Responda em três etapas e veja a capacidade ideal, com a conta aberta.</p>
  <div class="cta-cartao-acoes"><a class="botao botao-secundario" href="#">Abrir o Assistente</a></div>
</section>
"""

ficha = """
<section class="analise-ficha">
  <h2>Dados oficiais do INMETRO</h2>
  <p>A ficha técnica de Samsung F-AR60H12D1AW traz os Valores oficiais — capacidade, consumo, IDRS e tensão.</p>
  <p><a href="#">Ver ficha técnica</a></p>
</section>
"""

cta_continue = """
<section class="cta-cartao">
  <div class="cta-cartao-cabecalho"><h2 class="cta-cartao-titulo">Continue a pesquisa</h2></div>
  <p class="cta-cartao-descricao">Confira os números oficiais e compare com aparelhos da mesma capacidade.</p>
  <div class="cta-cartao-acoes">
    <a class="botao botao-secundario" href="#">Ver ficha técnica</a>
    <a class="botao botao-secundario" href="#">Ver aparelhos de 12.000 BTU/h</a>
  </div>
</section>
"""


def corpo_analise(variante):
    ofertas = ofertas_para_painel()
    ofertas_fim = ofertas_para_painel(FRASE_FIM)
    corpo_div = f'<div class="analise-corpo">{corpo_1}</div>'
    corpo_div_2 = f'<div class="analise-corpo">{corpo_2}</div>'
    if variante == "A":
        return f"""
<main id="conteudo" tabindex="-1" class="proto-analise-a">
  {trilha}
  {cabecalho_analise}
  {nota}
  {ofertas}
  {corpo_div}
  {ofertas}
  {corpo_div_2}
  {cta_assistente}
  {ficha}
  {ofertas_fim}
  {cta_continue}
</main>"""
    if variante == "B":
        fatos = """
<dl class="proto-lateral-fatos">
  <div><dt>Marca</dt><dd>Samsung</dd></div>
  <div><dt>Modelo</dt><dd>F-AR60H12D1AW</dd></div>
  <div><dt>Capacidade</dt><dd>12.000 BTU/h</dd></div>
  <div><dt>Classe</dt><dd>A</dd></div>
  <div><dt>Tensão</dt><dd>220 V</dd></div>
</dl>
<p class="proto-oferta-frase" style="margin-top:10px"><a href="#" style="color:var(--azul-frio-texto)">Ver ficha técnica →</a></p>"""
        return f"""
<main id="conteudo" tabindex="-1" class="proto-analise-b">
  <div class="proto-b-cabecalho">
    {trilha}
    {cabecalho_analise}
    {nota}
  </div>
  <div class="proto-b-principal">
    {ofertas}
    {corpo_div}
    {ofertas}
    {corpo_div_2}
    {cta_assistente}
    {ficha}
    {ofertas_fim}
    {cta_continue}
  </div>
  <aside class="proto-b-lateral" aria-label="Apoio à leitura">
    <div class="proto-lateral-bloco">
      <p class="proto-lateral-rotulo">Neste artigo</p>
      <ol class="proto-lateral-indice">{indice_html}</ol>
    </div>
    <div class="proto-lateral-bloco">
      <p class="proto-lateral-rotulo">Aparelho</p>
      {fatos}
    </div>
  </aside>
</main>"""
    return f"""
<main id="conteudo" tabindex="-1" class="proto-analise-c">
  <div class="proto-c-cabecalho">
    {trilha}
    {cabecalho_analise}
    <dl class="proto-c-fatos">
      <div><dt>Marca</dt><dd>Samsung</dd></div>
      <div><dt>Modelo</dt><dd>F-AR60H12D1AW</dd></div>
      <div><dt>Capacidade</dt><dd>12.000 BTU/h</dd></div>
      <div><dt>Classe</dt><dd>A</dd></div>
      <div><dt>Tensão</dt><dd>220 V</dd></div>
    </dl>
  </div>
  <div class="proto-c-conteudo">{nota}</div>
  {ofertas}
  <div class="proto-c-conteudo">{corpo_div}</div>
  {ofertas}
  <div class="proto-c-conteudo">
    {corpo_div_2}
    {cta_assistente}
    {ficha}
  </div>
  {ofertas_fim}
  <div class="proto-c-conteudo">{cta_continue}</div>
</main>"""


analise_body = f"""
<p class="proto-aviso-proto" style="max-width:78rem;margin:16px auto 0;padding-inline:var(--calha)">
  Protótipo descartável — análise individual. Use as setas para trocar a página (A/B/C) e os botões 1/2/3 para trocar o cartão de oferta. Títulos e conteúdo são os da análise publicada.
</p>
<section data-proto-panel="B" data-proto-nome="Duas colunas com índice lateral (escolhida)">{corpo_analise("B")}</section>
<section data-proto-panel="A" data-proto-nome="Coluna única compacta" hidden>{corpo_analise("A")}</section>
<section data-proto-panel="C" data-proto-nome="Dossiê largo com faixa de dados" hidden>{corpo_analise("C")}</section>
<div class="proto-barra" role="region" aria-label="Seletor de variantes do protótipo">
  <button type="button" data-proto-prev aria-label="Variante anterior">←</button>
  <span class="proto-barra-rotulo" data-proto-rotulo>Página: A</span>
  <button type="button" data-proto-next aria-label="Próxima variante">→</button>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <span class="proto-barra-grupo">
    <button type="button" data-proto-set-variant="D" aria-pressed="true">D</button>
    <button type="button" data-proto-set-variant="A" aria-pressed="false">A</button>
    <button type="button" data-proto-set-variant="B" aria-pressed="false">B</button>
    <button type="button" data-proto-set-variant="C" aria-pressed="false">C</button>
  </span>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <span class="proto-barra-grupo">
    <button type="button" data-proto-set-oferta="1" aria-pressed="true">Oferta 1</button>
    <button type="button" data-proto-set-oferta="2" aria-pressed="false">Oferta 2</button>
    <button type="button" data-proto-set-oferta="3" aria-pressed="false">Oferta 3</button>
  </span>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <a href="index.html">Início</a>
  <a href="analises.html">Análises</a>
</div>
"""

(BASE / "analise.html").write_text(
    pagina("Análise individual", analise_body), encoding="utf-8"
)

# --------------------------------------------------------------------------
# Cartão de oferta (3 variantes)
# --------------------------------------------------------------------------
frase_fim = FRASE_FIM
demos = []
for v in ("1", "2", "3"):
    demos.append(
        f"""
<div class="proto-oferta-demo">
  <p class="proto-oferta-demo-rotulo">{v} — {OFERTA_NOMES[v]}{" · ✓ escolhido" if v == "2" else ""}</p>
  {oferta_card(v)}
  <p class="proto-oferta-demo-rotulo" style="margin-top:18px">Frase atual do fim da análise</p>
  {oferta_card(v, frase_fim)}
  <p class="proto-oferta-demo-nota">Acima: cartão com a frase do topo. Abaixo: o mesmo cartão com a frase que hoje aparece no fim. O rótulo "Ver oferta" é o texto canônico do site (ADR-0023). A área de ação mantém dois links para o mesmo destino: o selo da loja (esquerda) e o botão (direita).</p>
</div>"""
    )

oferta_body = f"""
<main id="conteudo" tabindex="-1">
  <div class="proto-wrap">
    <div class="proto-cabecalho">
      <h1>Cartão de oferta</h1>
      <p class="intro">Três variações visuais do cartão de oferta da Análise, com o mesmo conteúdo e o mesmo tamanho aproximado. Linha 1: modelo + marca. Linha 2: frase. Linha 3: loja à esquerda e "Ver oferta" à direita.</p>
    </div>
    <p class="proto-aviso-proto">Protótipo descartável — o cartão aparece em três momentos da análise: topo, meio e fim. A imagem padrão dos cartões de análise não aparece aqui.</p>
    {''.join(demos)}
  </div>
</main>
<div class="proto-barra" role="region" aria-label="Navegação do protótipo">
  <a href="index.html">Início</a>
  <a href="analises.html">Página de análises</a>
  <a href="analise.html">Análise individual</a>
</div>
"""

(BASE / "oferta.html").write_text(
    pagina("Cartão de oferta", oferta_body, com_js_variantes=False), encoding="utf-8"
)

# --------------------------------------------------------------------------
# Hub
# --------------------------------------------------------------------------
hub_body = """
<main id="conteudo" tabindex="-1">
  <div class="proto-hub">
    <h1>Protótipo — Fase 17</h1>
    <p>Três superfícies para avaliar: a página de análises (com três layouts e três cartões), a análise individual (três estruturas de página, com o aviso de transparência discreto e três cartões de oferta) e o cartão de oferta em três variações visuais. Tudo é descartável e fica fora do build.</p>
    <div class="proto-aviso-proto" style="margin-top:18px"><strong>Escolhas atuais:</strong> página de análises D (2 colunas, cartão estilo B, imagem média) · análise individual B (duas colunas com índice) · cartão de oferta 2 (mineral com modelo em mono) · frase atual mantida no cartão do fim. As páginas <a href="analises.html">analises.html</a> e <a href="analise.html">analise.html</a> já abrem com essas escolhas.</div>
    <ul class="proto-hub-lista">
      <li><a href="analises.html"><strong>Página de análises</strong><span>Variante D (escolhida): 2 colunas no estilo do cartão compacto B, com imagem média. As alternativas A, B e C continuam na barra.</span></a></li>
      <li><a href="analise.html"><strong>Análise individual</strong><span>3 variantes de página (coluna única, duas colunas com índice lateral, dossiê largo) e seletor de cartão de oferta 1/2/3.</span></a></li>
      <li><a href="oferta.html"><strong>Cartão de oferta</strong><span>3 variações visuais do cartão em 3 linhas, com as duas opções de frase do fim.</span></a></li>
    </ul>
  </div>
</main>
"""

(BASE / "index.html").write_text(
    pagina("Hub do protótipo", hub_body, com_js_variantes=False), encoding="utf-8"
)

print("protótipo gerado em", BASE)
