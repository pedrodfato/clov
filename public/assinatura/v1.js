// Assinatura Clov para o rodapé dos sites de clientes.
// Servida em clov.com.br/assinatura/v1.js. Este arquivo nunca muda depois de
// publicado: os sites carregam com integrity, e qualquer byte alterado faz o
// navegador recusar. Mudou o código? Publique como v2.js com hash novo.
//
//   <script src="https://clov.com.br/assinatura/v1.js" integrity="sha384-…" crossorigin="anonymous" defer></script>
//   <clov-sig build="a3f9c21" date="2026-12-02" stack="Next.js"></clov-sig>
//
// Versão discreta, só no DevTools: <clov-sig hidden ...></clov-sig>
// Cor do arco: --clov-accent no CSS do site (currentColor deixa monocromático).
(() => {
  if (customElements.get("clov-sig")) return;

  const SITE = "https://clov.com.br/";

  const TEXTOS = {
    pt: {
      por: "Construído por Clov",
      build: "Build",
      data: "Publicado",
      stack: "Stack",
      pagina: "Performance",
      medido: "Medição realizada neste navegador",
      falar: "Conheça a Clov",
      console: "Abriu o DevTools? Então a gente fala a mesma língua. Conversa direto com quem construiu:",
      ficha: "ficha da build",
    },
    en: {
      por: "Built by Clov",
      build: "Build",
      data: "Shipped",
      stack: "Stack",
      pagina: "Performance",
      medido: "Measured in this browser",
      falar: "Meet Clov",
      console: "Opened DevTools? Then we speak the same language. Talk directly to the people who built this:",
      ficha: "build sheet",
    },
  };

  // "clov" em blocos. O meio de cada linha é o quarto verde do "o" do logo.
  const C = [" ▄████▄ ", "██▀  ▀▀ ", "██      ", "██▄  ▄▄ ", " ▀████▀ "];
  const O = [[" ▄██", "██▄ "], ["██▀ ", " ▀██"], ["██    ██", ""], ["██▄  ▄██", ""], [" ▀████▀ ", ""]];
  const V = ["██      ██", "██      ██", "▀██    ██▀", " ▀██  ██▀ ", "   ▀██▀   "];
  const ARTE = C.map((c, i) => [c + "  ██  " + O[i][0], O[i][1], "  " + V[i]]);

  // Peso e tempo de carga reais da página, lidos da Performance API do
  // próprio navegador de quem está vendo. Nada sai daqui.
  function medir() {
    const nav = performance.getEntriesByType("navigation")[0];
    if (!nav || !nav.loadEventEnd) return null;
    const bytes = [nav, ...performance.getEntriesByType("resource")]
      .reduce((soma, e) => soma + (e.transferSize || e.encodedBodySize || 0), 0);
    return { kb: bytes / 1024, s: (nav.loadEventEnd - nav.startTime) / 1000 };
  }

  const idioma = (el) => ((el.closest("[lang]")?.lang || document.documentElement.lang || "").startsWith("pt") ? "pt" : "en");
  const num = (lang, n, casas) => new Intl.NumberFormat(lang, { maximumFractionDigits: casas, minimumFractionDigits: casas }).format(n);
  const dataLonga = (lang, iso) => {
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : new Intl.DateTimeFormat(lang, { day: "2-digit", month: "short", year: "numeric" }).format(d);
  };
  const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  let assinado = false;
  function assinarConsole(el) {
    if (assinado) return;
    assinado = true;
    const lang = idioma(el);
    const t = TEXTOS[lang];
    const url = SITE + "?ref=" + encodeURIComponent(location.hostname);
    const verde = "color:#00b86b";

    const escrever = () => {
      console.log(
        "\n" + ARTE.map((l) => `%c${l[0]}%c${l[1]}%c${l[2]}`).join("\n") + "\n",
        ...ARTE.flatMap(() => ["", verde, ""])
      );
      console.log(`%c${t.por}%c  ·  clov.com.br`, "font-weight:bold;" + verde, "");
      console.log(t.console, url);

      const m = medir();
      const ficha = {};
      if (el.getAttribute("build")) ficha[t.build] = el.getAttribute("build");
      if (el.getAttribute("date")) ficha[t.data] = dataLonga(lang, el.getAttribute("date"));
      if (el.getAttribute("stack")) ficha[t.stack] = el.getAttribute("stack");
      if (m) ficha[t.pagina] = `${num(lang, m.kb, 0)} KB · ${num(lang, m.s, 1)} s`;
      console.groupCollapsed(t.ficha);
      console.table(ficha);
      console.groupEnd();
    };

    // loadEventEnd só é preenchido depois que os handlers de load terminam.
    const depois = () => setTimeout(escrever, 0);
    document.readyState === "complete" ? depois() : addEventListener("load", depois, { once: true });
  }

  const CSS = `
    :host { position: relative; display: inline-block; vertical-align: middle; }
    :host([hidden]) { display: none; }
    button {
      display: inline-flex; align-items: center; gap: .4em;
      font: inherit; color: inherit; background: none; border: 0; margin: 0;
      padding: .3em .15em; cursor: pointer; opacity: .78; transition: opacity .2s;
    }
    button:hover, :host([open]) button { opacity: 1; }
    button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 4px; }
    .o { width: 1em; height: 1em; flex: none; overflow: visible; }
    .o circle { fill: none; stroke-width: 3.4; }
    .quarto { stroke: var(--clov-accent, #00ed9e); stroke-dasharray: 24 76; }
    .resto { stroke: currentColor; stroke-dasharray: 0 100; stroke-dashoffset: -26;
      transition: stroke-dasharray .55s cubic-bezier(.2,.7,.2,1); }
    :host([open]) .resto { stroke-dasharray: 72 100; }

    .ficha {
      position: absolute; bottom: calc(100% + 10px); right: 0; z-index: 2147483000;
      width: min(19rem, calc(100vw - 32px)); box-sizing: border-box;
      padding: 0 16px; border-radius: 12px;
      background: #0c100e; color: #e6ece8;
      border: 1px solid rgba(255,255,255,.09);
      box-shadow: 0 18px 48px -12px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.2);
      font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      text-align: left; letter-spacing: 0;
      opacity: 0; visibility: hidden; transform: translateY(6px) scale(.98); transform-origin: bottom right;
      transition: opacity .18s, transform .22s cubic-bezier(.2,.7,.2,1), visibility 0s .22s;
    }
    :host([data-lado="start"]) .ficha { right: auto; left: 0; transform-origin: bottom left; }
    :host([open]) .ficha { opacity: 1; visibility: visible; transform: none; transition-delay: 0s; }

    .topo { display: flex; align-items: center; gap: 10px; margin: 0; padding: 16px 0;
      border-bottom: 1px solid rgba(255,255,255,.08);
      font: 600 14px/1.2 system-ui, sans-serif; color: #fafafa; }
    .topo .o { width: 14px; height: 14px; color: #fafafa; }
    .topo .resto { stroke-dasharray: 72 100; transition: none; }
    .topo .quarto { stroke: #00ed9e; }
    dl { margin: 0; padding-top: 14px; display: grid; gap: 8px; }
    dl div { display: flex; justify-content: space-between; gap: 12px; }
    dt { color: #8d978f; font: 11.5px/1.5 system-ui, sans-serif; }
    dd { margin: 0; font-variant-numeric: tabular-nums; text-align: right; }
    .vivo dd { color: #00ed9e; }
    .nota { display: flex; align-items: center; gap: 6px; margin: 0; padding: 8px 0 14px; color: #6f7871;
      font: 10.5px/1.4 system-ui, sans-serif; }
    .pulso { width: 6px; height: 6px; border-radius: 50%; background: #00ed9e; flex: none;
      animation: pulso 2s ease-in-out infinite; }
    @keyframes pulso { 50% { opacity: .3; } }
    a { display: flex; justify-content: space-between; align-items: center;
      padding: 14px 0 16px; border-top: 1px solid rgba(255,255,255,.08);
      color: #fafafa; text-decoration: none; font: 600 14px/1.3 system-ui, sans-serif; }
    a span[aria-hidden] { color: #00ed9e; }
    a:hover { color: #00ed9e; }
    a:focus-visible { outline: 2px solid #00ed9e; outline-offset: 3px; border-radius: 3px; }

    @media (prefers-reduced-motion: reduce) {
      .resto, .ficha, button { transition: none !important; }
      .pulso { animation: none; }
    }
  `;

  const arco = `<svg class="o" viewBox="0 0 20 20" aria-hidden="true">
    <circle class="resto" cx="10" cy="10" r="7" pathLength="100" transform="rotate(-90 10 10)"/>
    <circle class="quarto" cx="10" cy="10" r="7" pathLength="100" transform="rotate(-90 10 10)"/></svg>`;

  class ClovSig extends HTMLElement {
    static arte = ARTE;

    connectedCallback() {
      if (this.shadowRoot) return;
      assinarConsole(this);

      const lang = idioma(this);
      const t = TEXTOS[lang];
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style>
        <button type="button" aria-expanded="false" aria-controls="ficha">${arco}<span>Clov</span></button>
        <div class="ficha" id="ficha" role="group">
          <p class="topo">${arco}<span class="por"></span></p>
          <dl></dl>
          <p class="nota" hidden><i class="pulso"></i><span></span></p>
          <a target="_blank" rel="noopener nofollow"><span></span><span aria-hidden="true">↗</span></a>
        </div>`;

      const $ = (s) => root.querySelector(s);
      this.botao = $("button");
      this.botao.setAttribute("aria-label", t.por);
      $(".ficha").setAttribute("aria-label", t.por);
      $(".por").textContent = t.por;
      $(".nota span").textContent = t.medido;
      $("a").href = SITE + "?ref=" + encodeURIComponent(location.hostname);
      $("a span").textContent = t.falar;

      const dl = $("dl");
      const linha = (dt, dd, vivo) => {
        const div = document.createElement("div");
        if (vivo) div.className = "vivo";
        div.append(Object.assign(document.createElement("dt"), { textContent: dt }));
        const el = Object.assign(document.createElement("dd"), { textContent: dd });
        div.append(el);
        dl.append(div);
        return el;
      };
      if (this.getAttribute("build")) linha(t.build, this.getAttribute("build"));
      this.medida = linha(t.pagina, "…", true);
      this.lang_ = lang;

      // Mouse abre ao passar; toque e teclado abrem no clique. Um estado só,
      // para o aria-expanded nunca mentir.
      this.fixo = false;
      this.sobre = false;
      this.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(this.saida);
        this.sobre = true;
        this.render();
      });
      this.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        this.sobre = false;
        this.saida = setTimeout(() => this.render(), 160);
      });
      this.botao.addEventListener("click", () => {
        // Aberto pelo mouse, o clique fixa; fixo, o clique fecha.
        if (this.sobre && !this.fixo) this.fixo = true;
        else {
          this.fixo = !this.fixo;
          this.sobre = false;
        }
        this.render();
      });
      this.fechar = (e) => {
        if (e.type === "keydown" && e.key !== "Escape") return;
        if (e.type === "pointerdown" && e.composedPath().includes(this)) return;
        const voltarFoco = e.type === "keydown" && this.hasAttribute("open");
        this.fixo = this.sobre = false;
        this.render();
        if (voltarFoco) this.botao.focus();
      };
      document.addEventListener("pointerdown", this.fechar);
      document.addEventListener("keydown", this.fechar);
    }

    disconnectedCallback() {
      document.removeEventListener("pointerdown", this.fechar);
      document.removeEventListener("keydown", this.fechar);
    }

    render() {
      const aberto = this.fixo || this.sobre;
      if (aberto === this.hasAttribute("open")) return;
      this.botao.setAttribute("aria-expanded", aberto);
      if (!aberto) return this.removeAttribute("open");

      // Abre para o lado que tem espaço.
      this.dataset.lado = this.getBoundingClientRect().right < 300 ? "start" : "end";
      this.toggleAttribute("open", true);
      this.mostrarMedida();
    }

    mostrarMedida() {
      const m = medir();
      const nota = this.shadowRoot.querySelector(".nota");
      nota.hidden = !m;
      this.medida.parentElement.hidden = !m;
      if (!m) return;

      const texto = (k) => `${num(this.lang_, k * m.kb, 0)} KB · ${num(this.lang_, k * m.s, 1)} s`;
      if (semMovimento()) return (this.medida.textContent = texto(1));
      const inicio = performance.now();
      const passo = (agora) => {
        const k = Math.min(1, (agora - inicio) / 450);
        this.medida.textContent = texto(1 - Math.pow(1 - k, 3));
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }
  }

  customElements.define("clov-sig", ClovSig);
})();
