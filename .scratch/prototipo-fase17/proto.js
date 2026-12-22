// PROTÓTIPO DESCARTAVEL — Fase 17. Troca de variantes por ?variant= e ?oferta=.
(() => {
  const params = new URLSearchParams(location.search);
  const paineis = Array.from(document.querySelectorAll("[data-proto-panel]"));
  if (paineis.length === 0) return;

  const chaves = paineis.map((p) => p.dataset.protoPanel);
  const nomeDe = (chave) =>
    paineis.find((p) => p.dataset.protoPanel === chave)?.dataset.protoNome ?? "";

  const ofertas = Array.from(
    document.querySelectorAll("[data-proto-oferta-variant]"),
  );
  const ofertaChaves = [...new Set(ofertas.map((o) => o.dataset.protoOfertaVariant))];
  const nomeDeOferta = (chave) =>
    ofertas.find((o) => o.dataset.protoOfertaVariant === chave)?.dataset
      .protoOfertaNome ?? "";

  let variante = chaves.includes(params.get("variant"))
    ? params.get("variant")
    : chaves[0];
  let oferta = ofertaChaves.includes(params.get("oferta"))
    ? params.get("oferta")
    : ofertaChaves[0];

  const rotulo = document.querySelector("[data-proto-rotulo]");
  const botoesVariante = Array.from(
    document.querySelectorAll("[data-proto-set-variant]"),
  );
  const botoesOferta = Array.from(
    document.querySelectorAll("[data-proto-set-oferta]"),
  );

  function aplicar(atualizarUrl) {
    for (const painel of paineis) {
      painel.hidden = painel.dataset.protoPanel !== variante;
    }
    for (const item of ofertas) {
      item.hidden = item.dataset.protoOfertaVariant !== oferta;
    }
    for (const botao of botoesVariante) {
      botao.setAttribute(
        "aria-pressed",
        String(botao.dataset.protoSetVariant === variante),
      );
    }
    for (const botao of botoesOferta) {
      botao.setAttribute(
        "aria-pressed",
        String(botao.dataset.protoSetOferta === oferta),
      );
    }
    if (rotulo) {
      const partes = [`Página: ${variante} — ${nomeDe(variante)}`];
      if (ofertaChaves.length > 0) {
        partes.push(`Oferta: ${oferta} — ${nomeDeOferta(oferta)}`);
      }
      rotulo.textContent = partes.join(" · ");
    }
    if (atualizarUrl) {
      const url = new URL(location.href);
      url.searchParams.set("variant", variante);
      if (ofertaChaves.length > 0) {
        url.searchParams.set("oferta", oferta);
      }
      history.replaceState(null, "", url);
    }
  }

  function mudar(delta) {
    const indice = chaves.indexOf(variante);
    variante = chaves[(indice + delta + chaves.length) % chaves.length];
    aplicar(true);
  }

  for (const botao of botoesVariante) {
    botao.addEventListener("click", () => {
      variante = botao.dataset.protoSetVariant;
      aplicar(true);
    });
  }
  for (const botao of botoesOferta) {
    botao.addEventListener("click", () => {
      oferta = botao.dataset.protoSetOferta;
      aplicar(true);
    });
  }
  for (const botao of document.querySelectorAll("[data-proto-prev]")) {
    botao.addEventListener("click", () => mudar(-1));
  }
  for (const botao of document.querySelectorAll("[data-proto-next]")) {
    botao.addEventListener("click", () => mudar(1));
  }
  document.addEventListener("keydown", (evento) => {
    const alvo = evento.target;
    if (
      alvo instanceof HTMLElement &&
      (alvo.matches("input, textarea, select") || alvo.isContentEditable)
    ) {
      return;
    }
    if (evento.key === "ArrowLeft") mudar(-1);
    if (evento.key === "ArrowRight") mudar(1);
  });

  aplicar(false);
})();
