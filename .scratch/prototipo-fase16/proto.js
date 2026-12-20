/**
 * PROTÓTIPO — Fase 16 (descartável).
 * Ativa a variante A/B/C por ?proto=, injeta logo + título da marca e a barra
 * flutuante. Sem ?proto (e sem sessão ativa), não faz nada.
 */
(() => {
  const CHAVE = "proto-fase16";
  const VARIANTES = {
    A: { nome: "Ciano Profundo", pista: "paleta enviada · Manrope" },
    B: { nome: "Brisa Suave", pista: "azul-gelo · Source Serif" },
    C: { nome: "Gelo Elétrico", pista: "navy + ciano · Instrument Sans" },
  };
  const ORDEM = ["A", "B", "C"];

  const normalizar = (valor) => {
    if (!valor) return null;
    const chave = String(valor).trim().toUpperCase();
    if (chave === "1") return "A";
    if (chave === "2") return "B";
    if (chave === "3") return "C";
    return VARIANTES[chave] ? chave : null;
  };

  // A home redireciona qualquer querystring para /aparelhos/, então o
  // protótipo vive no hash: #proto=A|B|C. O query também é aceito nas demais
  // rotas, mas a barra sempre grava o hash.
  const doHash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const parametros = new URLSearchParams(window.location.search);
  const daUrl =
    normalizar(doHash.get("proto")) ?? normalizar(parametros.get("proto"));
  const daSessao = normalizar(window.sessionStorage.getItem(CHAVE));
  const atual = daUrl ?? daSessao;
  if (!atual) {
    // Se a página abriu sem variante e alguém acrescentar #proto=A na barra de
    // endereços, recarrega para ativar o protótipo.
    window.addEventListener("hashchange", () => {
      const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      if (normalizar(h.get("proto"))) window.location.reload();
    });
    return;
  }

  const raiz = document.documentElement;
  raiz.dataset.proto = atual;
  if (daUrl) window.sessionStorage.setItem(CHAVE, daUrl);

  // Remove o estado de capa do cabeçalho: na variante ele é sempre escuro.
  raiz.removeAttribute("data-capa");

  const LOGO = `
    <svg class="marca-logo-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="proto-ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#67E8F9"/>
          <stop offset="100%" stop-color="#22D3EE"/>
        </linearGradient>
        <mask id="proto-left" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect width="48" height="48" fill="#fff"/>
          <g fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round">
            <path d="M8 16.5h7.2a2.2 2.2 0 1 0 0-4.4"/>
            <path d="M7.2 24h12"/>
            <path d="M8 31.5h8a2.2 2.2 0 1 1 0 4.4"/>
          </g>
        </mask>
        <mask id="proto-right" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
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
      <path d="M23.2 4H14Q4 4 4 14V34Q4 44 14 44H23.2Z" fill="#FFFFFF" mask="url(#proto-left)"/>
      <path d="M24.8 4H34Q44 4 44 14V34Q44 44 34 44H24.8Z" fill="url(#proto-ice)" mask="url(#proto-right)"/>
    </svg>`;

  const trocarMarca = () => {
    const marca = document.querySelector(".site-header .marca");
    if (!marca) return;
    marca.innerHTML = `${LOGO}<span class="marca-nome"><span>Especialista</span> <span class="marca-do-ar">do Ar</span></span>`;
  };

  const construirBarra = () => {
    if (document.querySelector(".proto-switcher")) return;
    const barra = document.createElement("div");
    barra.className = "proto-switcher";
    barra.setAttribute("role", "region");
    barra.setAttribute("aria-label", "Protótipo da Fase 16");
    barra.innerHTML = `
      <button type="button" class="proto-seta" data-proto-anterior aria-label="Variante anterior">←</button>
      <span class="proto-rotulo">
        <span class="proto-tag">Protótipo F16</span>
        <span class="proto-nome" data-proto-nome></span>
      </span>
      <button type="button" class="proto-seta" data-proto-proxima aria-label="Próxima variante">→</button>
      <span class="proto-dots" role="group" aria-label="Escolher variante">
        ${ORDEM.map((k) => `<button type="button" data-proto-set="${k}" aria-label="Variante ${k}: ${VARIANTES[k].nome}" aria-pressed="false">${k}</button>`).join("")}
      </span>
      <button type="button" class="proto-sair" data-proto-sair title="Voltar ao site sem o protótipo">Original</button>`;

    const nome = barra.querySelector("[data-proto-nome]");
    const botoes = [...barra.querySelectorAll("[data-proto-set]")];

    const aplicar = (chave) => {
      raiz.dataset.proto = chave;
      window.sessionStorage.setItem(CHAVE, chave);
      nome.textContent = `${chave} · ${VARIANTES[chave].nome}`;
      nome.title = VARIANTES[chave].pista;
      for (const botao of botoes) {
        botao.setAttribute("aria-pressed", String(botao.dataset.protoSet === chave));
      }
    };

    const pintar = (chave) => {
      aplicar(chave);
      const url = new URL(window.location.href);
      url.hash = `proto=${chave}`;
      window.history.replaceState({}, "", url);
    };

    const trocar = (passo) => {
      const indice = ORDEM.indexOf(raiz.dataset.proto);
      pintar(ORDEM[(indice + passo + ORDEM.length) % ORDEM.length]);
    };

    barra.querySelector("[data-proto-anterior]").addEventListener("click", () => trocar(-1));
    barra.querySelector("[data-proto-proxima]").addEventListener("click", () => trocar(1));
    for (const botao of botoes) {
      botao.addEventListener("click", () => pintar(botao.dataset.protoSet));
    }
    barra.querySelector("[data-proto-sair]").addEventListener("click", () => {
      window.sessionStorage.removeItem(CHAVE);
      const url = new URL(window.location.href);
      url.hash = "";
      url.searchParams.delete("proto");
      window.location.assign(url);
    });

    document.addEventListener("keydown", (evento) => {
      if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
      const alvo = evento.target;
      if (
        alvo instanceof HTMLElement &&
        (alvo.matches("input, textarea, select") || alvo.isContentEditable)
      ) {
        return;
      }
      evento.preventDefault();
      trocar(evento.key === "ArrowLeft" ? -1 : 1);
    });

    // Editar o hash na barra de endereços (ou abrir outro link #proto=B)
    // troca a variante sem recarregar, sem disparar o redirecionamento da home.
    window.addEventListener("hashchange", () => {
      const doHashAtual = new URLSearchParams(
        window.location.hash.replace(/^#/, ""),
      );
      const chave = normalizar(doHashAtual.get("proto"));
      if (chave && chave !== raiz.dataset.proto) aplicar(chave);
    });

    pintar(raiz.dataset.proto || atual);
    document.body.append(barra);
  };

  const iniciar = () => {
    trocarMarca();
    construirBarra();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();
