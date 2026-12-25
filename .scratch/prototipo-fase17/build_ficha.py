#!/usr/bin/env python3
"""Gera o protótipo descartável da Ficha Técnica (Fase 17, extensão).

Gera:
  - ficha.html  — 4 versões da página Ficha Técnica (atual + variantes 1, 2, 3)
  - rodape.html — rodapé atual ao lado do rodapé proposto
  - ficha-base.css — CSS real do site com as fontes locais
  - favicon.svg — símbolo da marca para a aba do navegador

Roda de qualquer lugar do repositório:
    python3 .scratch/prototipo-fase17/build_ficha.py
Ler: cd .scratch/prototipo-fase17 && python3 -m http.server 4400
"""
import json
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
RAIZ = BASE.parent.parent
DIST = RAIZ / "apps/site/dist"
FICHA_HTML = DIST / "aparelhos/ap-adc70ca55429/index.html"
HOME_HTML = DIST / "index.html"
MANIFEST = RAIZ / "data/build/manifest.json"

ficha_bruta = FICHA_HTML.read_text(encoding="utf-8")
home_bruta = HOME_HTML.read_text(encoding="utf-8")
manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

# --------------------------------------------------------------------------
# CSS base com os caminhos de fonte corrigidos para a pasta do protótipo
# --------------------------------------------------------------------------
base_css = (BASE / "proto-base.css").read_text(encoding="utf-8")
base_css = base_css.replace("url(../fonts/", "url(fonts/")
(BASE / "ficha-base.css").write_text(base_css, encoding="utf-8")

# --------------------------------------------------------------------------
# Extração do HTML real do build
# --------------------------------------------------------------------------
def extrair_elemento(html, inicio, tag):
    """Extrai um elemento balanceado da tag a partir de `inicio`."""
    padrao = re.compile(rf"<(/?){tag}\b[^>]*>", re.IGNORECASE)
    depth = 0
    pos = inicio
    while True:
        m = padrao.search(html, pos)
        if not m:
            return html[inicio:]
        if m.group(1) == "/":
            depth -= 1
        else:
            depth += 1
        pos = m.end()
        if depth == 0:
            return html[inicio:pos]


def extrair_por_marca(html, marca, tag):
    inicio = html.find(marca)
    if inicio < 0:
        raise ValueError(f"marca não encontrada: {marca}")
    return extrair_elemento(html, inicio, tag)


def extrair_secoes(html):
    """Extrai as <section> de nível superior, preservando as aninhadas."""
    secoes = []
    pos = 0
    while True:
        m = re.search(r"<section\b", html[pos:])
        if not m:
            break
        inicio = pos + m.start()
        secoes.append(extrair_elemento(html, inicio, "section"))
        pos = inicio + len(secoes[-1])
    return secoes


def id_da_secao(secao):
    m = re.search(r'\bid="([^"]+)"', secao[: secao.find(">")])
    return m.group(1) if m else None


# Cabeçalho, rodapé antigo e scripts da moldura real
cabecalho_site = ficha_bruta[
    ficha_bruta.find('<header class="site-header"') : ficha_bruta.find("</header>") + 9
]
rodape_antigo = ficha_bruta[
    ficha_bruta.find('<footer class="site-footer"') : ficha_bruta.find("</footer>") + 9
]
scripts = re.findall(r"<script>(.*?)</script>", ficha_bruta, re.S)
script_menu = next(s for s in scripts if "ROTULO_ABRIR" in s)

cabecalho_site = re.sub(r'href="/[^"]*"', 'href="#"', cabecalho_site)
cabecalho_site = cabecalho_site.replace(" data-astro-prefetch", "")
rodape_antigo = re.sub(r'href="/[^"]*"', 'href="#"', rodape_antigo)
rodape_antigo = rodape_antigo.replace(" data-astro-prefetch", "")

marca_svg = extrair_por_marca(cabecalho_site, '<svg class="marca-logo-svg"', "svg")


def renomear_ids_svg(svg, prefixo):
    """Evita ids duplicados no mesmo documento (cabeçalho + rodapé)."""
    ids = re.findall(r'id="([^"]+)"', svg)
    novo = svg
    for antigo in ids:
        novo = novo.replace(f'id="{antigo}"', f'id="{prefixo}-{antigo}"')
        novo = novo.replace(f'url(#{antigo})', f"url(#{prefixo}-{antigo})")
    return novo


marca_rodape = renomear_ids_svg(marca_svg, "rodape-marca")
marca_rodape = marca_rodape.replace("marca-logo-svg", "rodape-marca-svg")

# Versão da base no formato pedido: hash curto · data · registros
hash_curto = manifest["versaoAtual"][:12]
versao_atual = next(
    v for v in manifest["versoes"] if v["hash"].startswith(hash_curto)
)
ano, mes, dia = versao_atual["obtidoEm"].split("-")
data_br = f"{dia}/{mes}/{ano}"
contagem = f'{versao_atual["contagemLinhas"]:,}'.replace(",", ".")

FONTE_OFICIAL = "https://www.gov.br/inmetro/pt-br"

ICONE_CADEADO = (
    '<svg class="icone" width="16" height="16" viewBox="0 0 24 24" fill="none" '
    'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" '
    'stroke-linejoin="round" aria-hidden="true" focusable="false">'
    '<rect x="5" y="11" width="14" height="10" rx="2"></rect>'
    '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>'
)


def rodape_novo():
    return f"""<footer class="site-footer" data-superficie="escura">
      <div class="shell site-footer-grid proto-footer-grid">
        <div class="rodape-bloco rodape-proveniencia">
          <p class="rodape-marca">
            <span class="rodape-marca-simbolo" aria-hidden="true">{marca_rodape}</span>
            <span class="rodape-marca-nome">Especialista <span class="rodape-marca-do-ar">do Ar</span></span>
          </p>
          <p class="rodape-proveniencia-texto">Base de dados fundamentada nas informações oficiais do Programa Brasileiro de Etiquetagem (PBE), disponibilizadas pelo INMETRO, conforme a Portaria INMETRO nº 269/2021.</p>
          <p class="rodape-fontes">{ICONE_CADEADO}<span>Dados de referência provenientes de fontes públicas oficiais, com histórico de atualização e validação. Consulte a fonte oficial <a href="{FONTE_OFICIAL}" target="_blank" rel="noopener">gov.br/inmetro</a></span></p>
          <div class="rodape-base-dados">
            <p class="rodape-rotulo">Informações da base de dados</p>
            <p class="rodape-versao">Versão: {hash_curto} · Atualizada em {data_br} · {contagem} registros</p>
          </div>
        </div>
        <nav class="rodape-bloco rodape-institucional" aria-label="Páginas institucionais">
          <p class="rodape-rotulo">Institucional</p>
          <ul>
            <li><a href="#">Contato</a></li>
            <li><a href="#">Política de Privacidade</a></li>
            <li><a href="#">Termos de Uso</a></li>
          </ul>
        </nav>
        <div class="rodape-bloco rodape-transparencia">
          <p class="rodape-rotulo">Transparência</p>
          <p>O Especialista do Ar é um projeto técnico e editorial independente. Não é filiado ao INMETRO nem ao Procel e não vende produtos diretamente.</p>
          <p>Alguns aparelhos possuem links de afiliados, pelos quais podemos receber comissão em caso de compra, sem custo adicional ao visitante. Esses links não representam recomendação ou garantia de compra. A monetização ajuda a manter o projeto.</p>
        </div>
      </div>
    </footer>"""


# --------------------------------------------------------------------------
# Artigo real da ficha
# --------------------------------------------------------------------------
article_inicio = ficha_bruta.find('<article class="aparelho">') + len(
    '<article class="aparelho">'
)
article_fim = ficha_bruta.find("</article>", article_inicio)
article = ficha_bruta[article_inicio:article_fim]
# Remove os scripts de hidratação das ilhas dentro do artigo: o protótipo é estático.
article = re.sub(r"<script\b[^>]*>.*?</script>", "", article, flags=re.S)

impressao = extrair_por_marca(article, '<div class="ficha-impressao"', "div")
trilha = extrair_por_marca(article, '<nav class="trilha"', "nav")
cabecalho_ficha = extrair_por_marca(article, '<div class="ficha-cabecalho"', "div")
leituras = extrair_por_marca(article, '<ul class="ficha-leituras"', "ul")
indice_atual = extrair_por_marca(article, '<nav class="ficha-indice"', "nav")
indice_ul = extrair_por_marca(indice_atual, "<ul>", "ul")
indice_ul = indice_ul.replace(">Ofertas<", ">Aparelhos em destaque<")
indice_ul = indice_ul.replace("\n", " ")

outros = extrair_por_marca(article, '<p class="ficha-outros"', "p")

secoes_lista = extrair_secoes(article)
secoes = {id_da_secao(s): s for s in secoes_lista}
for secao in secoes.values():
    assert id_da_secao(secao) is not None

# Cabeçalho e índice sem ids duplicados entre variantes
cabecalho_ficha = cabecalho_ficha.replace(
    'href="/comparar/?ids=ap-adc70ca55429"', 'href="#"'
).replace(" data-astro-prefetch", "")


def indice_links():
    texto = indice_ul.replace('aria-current="location"', "")
    return texto


# --------------------------------------------------------------------------
# Seção "Aparelhos em destaque" — 4 cartões da capacidade 12.000 BTU/h
# --------------------------------------------------------------------------
def cartao_home_12000():
    inicio_painel = home_bruta.find('data-home-destaques-painel id="capacidade-12000"')
    if inicio_painel < 0:
        inicio_painel = home_bruta.find('id="capacidade-12000"')
    inicio_card = home_bruta.find('<article class="cartao-aparelho', inicio_painel)
    return extrair_elemento(home_bruta, inicio_card, "article")


def limpar_card(card):
    card = re.sub(
        r'src="/_astro/ar-condicionado-padrao[^"]+"',
        'src="assets/ar-condicionado-padrao.webp"',
        card,
    )
    card = re.sub(r'\s+srcset="[^"]*"', "", card)
    card = re.sub(r'\s+sizes="[^"]*"', "", card)
    card = re.sub(
        r'src="/_astro/mercado-livre[^"]+"',
        'src="assets/mercado-livre.svg"',
        card,
    )
    card = re.sub(r'href="/[^"]*"', 'href="#"', card)
    card = card.replace(" data-astro-prefetch", "")
    card = card.replace(' loading="lazy"', "")
    return card


def cartao_exemplo(base_card, marca, modelo, idrs, classe):
    card = base_card
    card = re.sub(
        r'(<p class="cartao-aparelho-modelo">)(.*?)(</p>)',
        rf"\1{modelo}\3",
        card,
        count=1,
        flags=re.S,
    )
    card = re.sub(
        r'(cartao-aparelho-dado--idrs">.*?<dd>)(.*?)(</dd>)',
        rf"\g<1>{idrs}\g<3>",
        card,
        count=1,
        flags=re.S,
    )
    card = re.sub(
        r'data-classe="[A-F]"',
        f'data-classe="{classe}"',
        card,
    )
    card = re.sub(
        r'(cartao-aparelho-dado--classe">.*?<span aria-hidden="true">)[^<]*(</span>)',
        rf"\g<1>{classe}\g<2>",
        card,
        count=1,
        flags=re.S,
    )
    card = re.sub(
        r'(cartao-aparelho-dado--classe">.*?<span class="apenas-leitor">)[^<]*(</span>)',
        rf"\g<1>Classe energética {classe}, declarada pelo INMETRO.\g<2>",
        card,
        count=1,
        flags=re.S,
    )
    card = re.sub(
        r'<span class="marca-logo">.*?</span>\s*(?=<p class="cartao-aparelho-modelo")',
        f'<span class="marca-logo"><span class="marca-logo-fallback">{marca}</span></span>\n',
        card,
        count=1,
        flags=re.S,
    )
    return card


card_real = limpar_card(cartao_home_12000())
exemplos = [
    cartao_exemplo(card_real, "LG", "S3NQ12AA31F (exemplo)", "7", "A"),
    cartao_exemplo(card_real, "MIDEA", "MSAGB-12 (exemplo)", "6", "A"),
    cartao_exemplo(card_real, "TCL", "TAC-12CHSA (exemplo)", "6", "B"),
]
cartoes_destaque = "\n".join(
    [f'<li class="home-destaque-cartao" data-proto-exemplo="real">{card_real}</li>']
    + [
        f'<li class="home-destaque-cartao" data-proto-exemplo="amostra">{c}</li>'
        for c in exemplos
    ]
)

secao_destaques = f"""<section id="ofertas" class="ficha-destaques" tabindex="-1" aria-labelledby="ficha-destaques-titulo">
      <div class="ficha-destaques-cabeca">
        <div>
          <h2 id="ficha-destaques-titulo">Aparelhos em destaque</h2>
          <p class="intro ficha-destaques-lead">Modelos com análise publicada, por capacidade.</p>
        </div>
        <p class="home-destaques-rotulo">12.000 BTU/h</p>
      </div>
      <ul class="home-destaques-cartoes">
        {cartoes_destaque}
      </ul>
      <a class="home-destaques-ver-todos" href="#">
        <span>Ver todos de 12.000 BTU/h</span>
        <span aria-hidden="true">→</span>
      </a>
    </section>"""

ordem = [
    "resumo",
    "entenda-os-numeros",
    "consumo-e-custo",
    "condicoes-de-ensaio",
    "especificacoes",
    "registros",
    "proveniencia",
    "analise",
]
secoes.pop("ofertas", None)

# --------------------------------------------------------------------------
# Variantes
# --------------------------------------------------------------------------
def article_atual():
    corpo = "\n".join(secoes[i] for i in ordem if i in secoes)
    return f"""<article class="aparelho proto-ficha proto-ficha--atual">
    {impressao}
    {trilha}
    {cabecalho_ficha}
    {leituras}
    {indice_atual.replace(">Ofertas<", ">Aparelhos em destaque<")}
    {corpo}
    {secao_destaques}
    {outros}
  </article>"""


def article_v1():
    corpo = "\n".join(secoes[i] for i in ordem if i in secoes)
    return f"""<article class="aparelho proto-ficha proto-ficha--v1">
    {impressao}
    {trilha}
    {cabecalho_ficha}
    <div class="proto-v1-grade">
      <aside class="proto-v1-lateral">
        <nav class="proto-v1-indice" aria-label="Seções desta ficha">
          <p class="ficha-indice-rotulo">Nesta ficha</p>
          {indice_links()}
        </nav>
        <p class="proto-v1-nota">Valores oficiais do INMETRO. Linhas da tabela: <span>7213</span>.</p>
      </aside>
      <div class="proto-v1-corpo">
        {leituras}
        {corpo}
        {secao_destaques}
      </div>
    </div>
    {outros}
  </article>"""


def article_v2():
    coluna_esquerda = "\n".join(
        secoes[i] for i in ["resumo", "especificacoes", "registros"] if i in secoes
    )
    coluna_direita = "\n".join(
        secoes[i]
        for i in ["entenda-os-numeros", "proveniencia", "analise"]
        if i in secoes
    )
    return f"""<article class="aparelho proto-ficha proto-ficha--v2">
    {impressao}
    {trilha}
    {cabecalho_ficha}
    <div class="proto-v2-painel">
      <p class="proto-v2-painel-rotulo">Leitura do aparelho</p>
      {leituras}
    </div>
    <nav class="proto-v2-indice" aria-label="Seções desta ficha">
      <p class="ficha-indice-rotulo">Nesta ficha</p>
      {indice_links()}
    </nav>
    <div class="proto-v2-grade">
      <div class="proto-v2-col">{coluna_esquerda}</div>
      <div class="proto-v2-col">{coluna_direita}</div>
    </div>
    {secoes["consumo-e-custo"]}
    {secoes["condicoes-de-ensaio"]}
    {secao_destaques}
    {outros}
  </article>"""


def article_v3():
    abas = [
        ("resumo", "Resumo", ["resumo", "especificacoes", "entenda-os-numeros"]),
        ("consumo", "Consumo e custo", ["consumo-e-custo"]),
        (
            "condicoes",
            "Condições e registros",
            ["condicoes-de-ensaio", "registros", "proveniencia"],
        ),
    ]
    if "analise" in secoes:
        abas.append(("analise", "Leia a análise", ["analise"]))

    botoes = "\n".join(
        f'<button type="button" role="tab" class="proto-v3-aba" data-proto-aba="{chave}" '
        f'id="proto-v3-aba-{chave}" aria-controls="proto-v3-painel-{chave}" '
        f'aria-selected="{"true" if i == 0 else "false"}" '
        f'tabindex="{"0" if i == 0 else "-1"}">{rotulo}</button>'
        for i, (chave, rotulo, _) in enumerate(abas)
    )
    paineis = "\n".join(
        f'<div class="proto-v3-painel" role="tabpanel" id="proto-v3-painel-{chave}" '
        f'aria-labelledby="proto-v3-aba-{chave}" data-proto-painel-aba="{chave}" '
        f'{"hidden" if i != 0 else ""}>'
        + "\n".join(secoes[s] for s in ids if s in secoes)
        + "</div>"
        for i, (chave, _, ids) in enumerate(abas)
    )
    return f"""<article class="aparelho proto-ficha proto-ficha--v3">
    {impressao}
    {trilha}
    {cabecalho_ficha}
    <div class="proto-v3-fita">{leituras}</div>
    <div class="proto-v3-abas" data-proto-abas>
      <div class="proto-v3-aba-lista" role="tablist" aria-label="Seções da ficha">
        {botoes}
      </div>
      <div class="proto-v3-paineis">
        {paineis}
      </div>
    </div>
    {secao_destaques}
    {outros}
  </article>"""


NOMES = {
    "atual": "Datasheet linear com faixa sticky",
    "1": "Dossiê com índice lateral sticky",
    "2": "Painel de instrumento em grade de dados",
    "3": "Ficha em abas com resumo fixo (escolhida)",
}

AVISO_FICHA = """Protótipo descartável — <strong>4 versões da Ficha Técnica</strong> (Atual + Variantes 1, 2 e 3) do Samsung 12.000 BTU/h. Abre na <strong>Variante 3 (abas, escolhida)</strong>. Todas já mostram a seção <em>Aparelhos em destaque</em> (4 cartões de 12.000 BTU/h; 1 real e 3 de exemplo), o campo com 46 px e o rodapé proposto. Troque a versão pela barra inferior ou com ←/→."""

AVISO_RODAPE = """Protótipo descartável — o rodapé atual e a proposta. A proposta mantém as três colunas (Proveniência + Institucional + Transparência) e reorganiza a coluna de Proveniência com o símbolo da marca, a frase do PBE/INMETRO, a linha de fontes oficiais com link e o bloco <em>Informações da base de dados</em> com opacidade 0.6 (texto branco a 0.6 sobre o azul profundo = 5,94:1, acima de AA)."""

BARRA = """<div class="proto-barra" role="region" aria-label="Seletor de variantes do protótipo">
  <button type="button" data-proto-prev aria-label="Versão anterior">←</button>
  <span class="proto-barra-rotulo" data-proto-rotulo></span>
  <span class="proto-barra-grupo">
    <button type="button" data-proto-set-variant="atual">Atual</button>
    <button type="button" data-proto-set-variant="1">1</button>
    <button type="button" data-proto-set-variant="2">2</button>
    <button type="button" data-proto-set-variant="3">3</button>
  </span>
  <span class="proto-barra-sep" aria-hidden="true"></span>
  <a href="rodape.html">Rodapé</a>
  <a href="index.html">Hub</a>
</div>"""

SCRIPT_ABAS = """
(() => {
  for (const raiz of document.querySelectorAll("[data-proto-abas]")) {
    const abas = Array.from(raiz.querySelectorAll("[data-proto-aba]"));
    const paineis = Array.from(raiz.querySelectorAll("[data-proto-painel-aba]"));
    if (abas.length === 0) continue;
    const mostrar = (chave, foco) => {
      for (const painel of paineis) {
        painel.hidden = painel.dataset.protoPainelAba !== chave;
      }
      for (const aba of abas) {
        const ativa = aba.dataset.protoAba === chave;
        aba.setAttribute("aria-selected", String(ativa));
        aba.tabIndex = ativa ? 0 : -1;
        if (ativa && foco) aba.focus();
      }
    };
    abas.forEach((aba, i) => {
      aba.addEventListener("click", () => mostrar(aba.dataset.protoAba, false));
      aba.addEventListener("keydown", (evento) => {
        let alvo = null;
        if (evento.key === "ArrowRight") alvo = abas[(i + 1) % abas.length];
        if (evento.key === "ArrowLeft") alvo = abas[(i - 1 + abas.length) % abas.length];
        if (evento.key === "Home") alvo = abas[0];
        if (evento.key === "End") alvo = abas[abas.length - 1];
        if (alvo) {
          evento.preventDefault();
          mostrar(alvo.dataset.protoAba, true);
        }
      });
    });
    mostrar(abas[0].dataset.protoAba, false);
  }
})();
"""

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="10" fill="#082F49"/>
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7DD3FC"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <mask id="e" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
      <rect width="48" height="48" fill="#fff"/>
      <g fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round">
        <path d="M8 16.5h7.2a2.2 2.2 0 1 0 0-4.4"/>
        <path d="M7.2 24h12"/>
        <path d="M8 31.5h8a2.2 2.2 0 1 1 0 4.4"/>
      </g>
    </mask>
    <mask id="d" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
      <rect width="48" height="48" fill="#fff"/>
      <g transform="translate(34.4 24)" fill="#000">
        <circle r="1.4"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(-90)"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(-30)"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(30)"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(90)"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(150)"/>
        <path d="M2.1 0 5-1.35 8.6 0 5 1.35Z" transform="rotate(210)"/>
      </g>
    </mask>
  </defs>
  <g transform="translate(0 0) scale(0.86) translate(3.5 3.5)">
    <path d="M23.2 4H14Q4 4 4 14V34Q4 44 14 44H23.2Z" fill="#FFFFFF" mask="url(#e)"/>
    <path d="M24.8 4H34Q44 4 44 14V34Q44 44 34 44H24.8Z" fill="url(#g)" mask="url(#d)"/>
  </g>
</svg>
"""


def pagina(titulo, corpo, com_barra=True, com_abas=False):
    tag_proto = '<script src="proto.js"></script>' if com_barra else ""
    tag_abas = "<script>" + SCRIPT_ABAS + "</script>" if com_abas else ""
    html = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo} — Protótipo Fase 17</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="ficha-base.css">
<link rel="stylesheet" href="proto.css">
<link rel="stylesheet" href="ficha.css">
<script>document.documentElement.dataset.menu = "js";</script>
</head>
<body data-largura="shell">
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
{cabecalho_site}
{corpo}
{rodape_novo()}
{ BARRA if com_barra else "" }
<script>{script_menu}</script>
{tag_proto}
{tag_abas}
</body>
</html>
"""
    # O protótipo é estático: tira os scripts de hidratação do Astro para não
    # gerar erro de rede no console (a calculadora aparece, mas não recalcula).
    html = re.sub(
        r'<script type="module" src="/_astro/[^"]+"></script>', "", html
    )
    html = re.sub(
        r'<astro-island\b[^>]*>',
        "<astro-island>",
        html,
    )
    return html


# --------------------------------------------------------------------------
# ficha.html
# --------------------------------------------------------------------------
ORDEM_PAINEIS = ["3", "atual", "1", "2"]
painel_html = "\n".join(
    f"""<div class="proto-ficha-painel" data-proto-panel="{chave}" data-proto-nome="{NOMES[chave]}"{" hidden" if chave != ORDEM_PAINEIS[0] else ""}>
      {article_atual() if chave == "atual" else article_v1() if chave == "1" else article_v2() if chave == "2" else article_v3()}
    </div>"""
    for chave in ORDEM_PAINEIS
)

ficha_body = f"""<main id="conteudo" class="shell principal-shell" tabindex="-1">
  <p class="proto-aviso-proto proto-aviso-ficha">{AVISO_FICHA}</p>
  {painel_html}
</main>"""

(BASE / "ficha.html").write_text(
    pagina("Ficha Técnica — 4 versões", ficha_body, com_abas=True),
    encoding="utf-8",
)

# --------------------------------------------------------------------------
# rodape.html
# --------------------------------------------------------------------------
rodape_body = f"""<main id="conteudo" tabindex="-1">
  <div class="proto-wrap proto-rodape-wrap">
    <div class="proto-cabecalho">
      <h1>Rodapé — atual e proposta</h1>
      <p class="intro">A mesma moldura escura do site. A proposta reorganiza a coluna de proveniência pedida pelo usuário e mantém Institucional e Transparência.</p>
    </div>
    <p class="proto-aviso-proto">{AVISO_RODAPE}</p>
  </div>
  <p class="proto-rodape-etiqueta">Atual</p>
  <div class="proto-rodape-demo">{rodape_antigo}</div>
  <p class="proto-rodape-etiqueta proto-rodape-etiqueta--nova">Proposta</p>
  <div class="proto-rodape-demo">{rodape_novo()}</div>
</main>"""

(BASE / "rodape.html").write_text(
    pagina("Rodapé — atual e proposta", rodape_body, com_barra=False),
    encoding="utf-8",
)

# --------------------------------------------------------------------------
# favicon e hub
# --------------------------------------------------------------------------
(BASE / "favicon.svg").write_text(FAVICON_SVG, encoding="utf-8")

hub = BASE / "index.html"
hub_texto = hub.read_text(encoding="utf-8")
if 'href="ficha.html"' not in hub_texto:
    hub_texto = hub_texto.replace(
        "</ul>\n  </div>\n</main>",
        """      <li><a href="ficha.html"><strong>Ficha Técnica — 4 versões</strong><span>Atual + 3 variantes estruturais da ficha (dossiê lateral, painel em grade e abas), com a seção Aparelhos em destaque, o campo de 46 px e o rodapé novo.</span></a></li>
      <li><a href="rodape.html"><strong>Rodapé — proposta</strong><span>Rodapé atual e proposta lado a lado: marca, PBE/INMETRO, fontes oficiais com link e o bloco da base de dados com opacidade 0.6.</span></a></li>
    </ul>
  </div>
</main>""",
    )
    hub.write_text(hub_texto, encoding="utf-8")

print("Protótipo gerado: ficha.html, rodape.html, ficha-base.css, favicon.svg")
