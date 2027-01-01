/* KeyFlow — End-of-year splash (25% off, code ENDOFYEAR).
   Self-contained: injects its own CSS and the overlay.
   Blocking modal: the visitor must close it to keep browsing.
   Shows once per browser session. Auto-hides after END (no need to touch the site).
   To remove the promo entirely: delete the <script src=".../promo.js"> line from the pages
   (and delete the ENDOFYEAR code in Gumroad). */
(function () {
  "use strict";

  // --- When the promo ends (local time). After this, the splash never shows. ---
  var END = new Date(2027, 0, 3, 23, 59, 59).getTime(); // Jan 3, 2027 23:59:59
  if (Date.now() > END) return;

  // Once per session.
  var KEY = "kf_promo_endofyear";
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  var BUY = "https://fenixanimator.gumroad.com/l/KeyflowTool/ENDOFYEAR";

  var T = {
    en: { badge: "END OF YEAR", off: "25% OFF", title: "KeyFlow",
          sub: "One payment, yours forever \u2014 works offline for good. 25% off until January 3.",
          cta: "Get 25% off", dismiss: "No thanks, keep browsing",
          codeLabel: "USE CODE", copied: "Copied!", note: "Applied automatically at checkout.",
          ends: "Ends in", u: ["Days", "Hrs", "Min", "Sec"], close: "Close" },
    es: { badge: "FIN DE A\u00d1O", off: "25% OFF", title: "KeyFlow",
          sub: "Un solo pago, tuyo para siempre \u2014 funciona sin internet. 25% de descuento hasta el 3 de enero.",
          cta: "Quiero el 25%", dismiss: "No, gracias \u2014 seguir navegando",
          codeLabel: "USA EL C\u00d3DIGO", copied: "\u00a1Copiado!", note: "Se aplica solo al pagar.",
          ends: "Termina en", u: ["D\u00edas", "Hrs", "Min", "Seg"], close: "Cerrar" },
    pt: { badge: "FIM DE ANO", off: "25% OFF", title: "KeyFlow",
          sub: "Um \u00fanico pagamento, seu para sempre \u2014 funciona offline. 25% de desconto at\u00e9 3 de janeiro.",
          cta: "Quero 25% de desconto", dismiss: "N\u00e3o, obrigado \u2014 continuar",
          codeLabel: "USE O C\u00d3DIGO", copied: "Copiado!", note: "Aplicado automaticamente no checkout.",
          ends: "Termina em", u: ["Dias", "Hrs", "Min", "Seg"], close: "Fechar" },
    fr: { badge: "FIN D'ANN\u00c9E", off: "-25%", title: "KeyFlow",
          sub: "Un seul paiement, \u00e0 vous pour toujours \u2014 fonctionne hors ligne. 25% de r\u00e9duction jusqu'au 3 janvier.",
          cta: "Profiter des 25%", dismiss: "Non merci, continuer",
          codeLabel: "CODE", copied: "Copi\u00e9 !", note: "Appliqu\u00e9e automatiquement au paiement.",
          ends: "Se termine dans", u: ["Jours", "Hrs", "Min", "Sec"], close: "Fermer" },
    ja: { badge: "\u5e74\u672b\u30bb\u30fc\u30eb", off: "25% OFF", title: "KeyFlow",
          sub: "\u4e00\u5ea6\u306e\u8cfc\u5165\u3067\u6c38\u4e45\u306b\u4f7f\u3048\u307e\u3059\u2014\u30aa\u30d5\u30e9\u30a4\u30f3\u3067\u3082\u52d5\u4f5c\u30021\u67083\u65e5\u307e\u306725%\u30aa\u30d5\u3002",
          cta: "25%\u30aa\u30d5\u3067\u8cfc\u5165", dismiss: "\u9589\u3058\u3066\u898b\u308b",
          codeLabel: "\u30af\u30fc\u30dd\u30f3\u30b3\u30fc\u30c9", copied: "\u30b3\u30d4\u30fc\u3057\u307e\u3057\u305f", note: "\u30c1\u30a7\u30c3\u30af\u30a2\u30a6\u30c8\u6642\u306b\u81ea\u52d5\u9069\u7528\u3002",
          ends: "\u7d42\u4e86\u307e\u3067", u: ["\u65e5", "\u6642", "\u5206", "\u79d2"], close: "\u9589\u3058\u308b" }
  };
  var lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  var t = T[lang] || T.en;

  function css() {
    var s = document.createElement("style");
    s.id = "kf-promo-style";
    s.textContent = [
      "#kf-promo{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;",
        "padding:20px;background:rgba(8,9,8,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);",
        "font-family:\"Figtree\",\"Segoe UI\",system-ui,sans-serif;opacity:0;transition:opacity .25s ease}",
      "#kf-promo.kf-in{opacity:1}",
      "#kf-promo .kf-card{position:relative;width:min(460px,100%);background:#171a17;color:#f2f4ee;",
        "border:1px solid #2a2f29;border-radius:16px;padding:40px 34px 28px;text-align:center;",
        "box-shadow:0 40px 100px -20px rgba(0,0,0,.8);transform:translateY(12px) scale(.98);transition:transform .25s ease}",
      "#kf-promo.kf-in .kf-card{transform:none}",
      "#kf-promo .kf-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border:0;cursor:pointer;",
        "border-radius:9px;background:#1e221e;color:#9ca295;font-size:20px;line-height:1;transition:background .15s,color .15s}",
      "#kf-promo .kf-x:hover{background:#2a2f29;color:#f2f4ee}",
      "#kf-promo .kf-badge{display:inline-block;font-weight:800;font-size:14px;letter-spacing:.18em;",
        "color:#1a0f06;background:#fe791c;border:0;padding:9px 22px;border-radius:999px;margin-bottom:18px;",
        "box-shadow:0 8px 24px -6px rgba(254,121,28,.75);text-transform:uppercase}",
      "#kf-promo .kf-off{font-family:\"Fredoka\",\"Varela Round\",\"Nunito\",system-ui,sans-serif;font-weight:600;",
        "font-size:clamp(46px,12vw,64px);line-height:1;color:#a3cb3c;letter-spacing:-.02em;margin:0}",
      "#kf-promo .kf-prod{font-family:\"Fredoka\",\"Varela Round\",system-ui,sans-serif;font-weight:600;",
        "font-size:19px;margin:10px 0 0;color:#f2f4ee}",
      "#kf-promo .kf-sub{color:#9ca295;font-size:15px;line-height:1.55;margin:14px auto 20px;max-width:34ch}",
      "#kf-promo .kf-ends{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#9ca295;margin:0 0 9px}",
      "#kf-promo .kf-count{display:flex;gap:8px;justify-content:center;margin:0 auto 20px}",
      "#kf-promo .kf-cbox{min-width:60px;background:#1e221e;border:1px solid #2a2f29;border-radius:10px;padding:9px 6px}",
      "#kf-promo .kf-cnum{font-family:\"Fredoka\",\"Varela Round\",system-ui,sans-serif;font-weight:600;",
        "font-size:27px;line-height:1;color:#f2f4ee;font-variant-numeric:tabular-nums}",
      "#kf-promo .kf-cap{display:block;margin-top:5px;font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:#6d7368}",
      "#kf-promo .kf-code{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;",
        "margin:0 auto 20px;padding:13px 18px;border:2px dashed #fe791c;background:rgba(254,121,28,.1);",
        "border-radius:12px;cursor:pointer;transition:background .15s}",
      "#kf-promo .kf-code:hover{background:rgba(254,121,28,.2)}",
      "#kf-promo .kf-code-label{font-size:11px;font-weight:700;letter-spacing:.14em;color:#9ca295}",
      "#kf-promo .kf-code-val{font-family:\"JetBrains Mono\",ui-monospace,Consolas,monospace;font-size:23px;",
        "font-weight:700;letter-spacing:.1em;color:#a3cb3c}",
      "#kf-promo .kf-cta{display:block;width:100%;background:#a3cb3c;color:#101210;font-weight:700;font-size:17px;",
        "text-decoration:none;padding:15px 20px;border-radius:12px;transition:filter .15s,transform .1s}",
      "#kf-promo .kf-cta:hover{filter:brightness(1.07)}",
      "#kf-promo .kf-cta:active{transform:translateY(1px)}",
      "#kf-promo .kf-dismiss{display:inline-block;margin-top:16px;background:none;border:0;cursor:pointer;",
        "color:#6d7368;font-size:13.5px;text-decoration:underline;text-underline-offset:3px}",
      "#kf-promo .kf-dismiss:hover{color:#9ca295}",
      "#kf-promo .kf-note{margin:16px 0 0;color:#6d7368;font-size:12px}",
      "#kf-promo .kf-note b{color:#9ca295;font-weight:600;letter-spacing:.04em}",
      "@media (max-width:420px){#kf-promo .kf-card{padding:34px 22px 24px}}"
    ].join("");
    document.head.appendChild(s);
  }

  function esc(x) { return String(x).replace(/[&<>\"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function open() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    css();
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    var tick;

    var o = document.createElement("div");
    o.id = "kf-promo";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", esc(t.badge) + " " + esc(t.off));
    o.innerHTML =
      '<div class="kf-card">' +
        '<button class="kf-x" type="button" aria-label="' + esc(t.close) + '">\u00d7</button>' +
        '<span class="kf-badge">' + esc(t.badge) + '</span>' +
        '<p class="kf-off">' + esc(t.off) + '</p>' +
        '<p class="kf-prod">' + esc(t.title) + '</p>' +
        '<p class="kf-sub">' + esc(t.sub) + '</p>' +
        '<p class="kf-ends">' + esc(t.ends) + '</p>' +
        '<div class="kf-count">' +
          '<div class="kf-cbox"><span class="kf-cnum" data-u="d">00</span><span class="kf-cap">' + esc(t.u[0]) + '</span></div>' +
          '<div class="kf-cbox"><span class="kf-cnum" data-u="h">00</span><span class="kf-cap">' + esc(t.u[1]) + '</span></div>' +
          '<div class="kf-cbox"><span class="kf-cnum" data-u="m">00</span><span class="kf-cap">' + esc(t.u[2]) + '</span></div>' +
          '<div class="kf-cbox"><span class="kf-cnum" data-u="s">00</span><span class="kf-cap">' + esc(t.u[3]) + '</span></div>' +
        '</div>' +
        '<div class="kf-code" role="button" tabindex="0" aria-label="ENDOFYEAR">' +
          '<span class="kf-code-label">' + esc(t.codeLabel) + '</span>' +
          '<span class="kf-code-val">ENDOFYEAR</span>' +
        '</div>' +
        '<a class="kf-cta" href="' + BUY + '" target="_blank" rel="noopener">' + esc(t.cta) + ' \u2192</a>' +
        '<br><button class="kf-dismiss" type="button">' + esc(t.dismiss) + '</button>' +
        '<p class="kf-note">' + esc(t.note) + '</p>' +
      '</div>';
    document.body.appendChild(o);
    requestAnimationFrame(function () { o.classList.add("kf-in"); });

    function close() {
      clearInterval(tick);
      o.classList.remove("kf-in");
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 250);
    }
    function onKey(e) { if (e.key === "Escape") close(); }

    o.querySelector(".kf-x").addEventListener("click", close);
    o.querySelector(".kf-dismiss").addEventListener("click", close);
    o.querySelector(".kf-cta").addEventListener("click", function () { setTimeout(close, 100); });
    o.addEventListener("click", function (e) { if (e.target === o) close(); });

    var codeEl = o.querySelector(".kf-code");
    var valEl = o.querySelector(".kf-code-val");
    var copyTimer;
    function copyCode() {
      try { if (navigator.clipboard) navigator.clipboard.writeText("ENDOFYEAR"); } catch (e) {}
      valEl.textContent = t.copied;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { valEl.textContent = "ENDOFYEAR"; }, 1200);
    }
    codeEl.addEventListener("click", copyCode);
    codeEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copyCode(); }
    });

    document.addEventListener("keydown", onKey);

    var dEl = o.querySelector('[data-u="d"]'), hEl = o.querySelector('[data-u="h"]'),
        mEl = o.querySelector('[data-u="m"]'), sEl = o.querySelector('[data-u="s"]');
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function upd() {
      var left = END - Date.now();
      if (left <= 0) { close(); return; }
      var s = Math.floor(left / 1000);
      dEl.textContent = pad(Math.floor(s / 86400));
      hEl.textContent = pad(Math.floor((s % 86400) / 3600));
      mEl.textContent = pad(Math.floor((s % 3600) / 60));
      sEl.textContent = pad(s % 60);
    }
    upd();
    tick = setInterval(upd, 1000);

    setTimeout(function () { var x = o.querySelector(".kf-x"); if (x) x.focus(); }, 60);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", open);
  } else {
    open();
  }
})();
