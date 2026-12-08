/* Language menu: a small globe + the current language code in the top bar. It only appears on pages that
   list their translations with <link rel="alternate" hreflang="…"> (written by i18n/build_i18n.py), and
   it links straight to the same page in the other language. No redirect, no cookie, nothing sent. */
(() => {
  let alts = [...document.querySelectorAll('link[rel="alternate"][hreflang]')]
    .filter(l => l.hreflang !== "x-default");
  // 2026-12-08 (user: on the Changelog the language button disappeared): a page that stays in English only (release notes)
  // carries <meta name="kf-lang-homes">; its menu shows English (this page) + the HOME page of every other language.
  if (alts.length < 2 && document.querySelector('meta[name="kf-lang-homes"]')) {
    const homes = { en: location.pathname, es: "/es/", pt: "/pt/", fr: "/fr/", ja: "/ja/" };
    alts = Object.keys(homes).map(k => ({ hreflang: k, getAttribute: () => homes[k] }));
  }
  const wrap = document.querySelector("header.nav .wrap");
  const navReady = () => { const h = document.querySelector("header.nav"); if (h) h.classList.add("kf-ready"); };  // 2026-12-07: the top bar fades in whole once this button is in place (fonts.css)
  if (alts.length < 2 || !wrap) { navReady(); return; }
  const NAMES = { en: "English", es: "Español", pt: "Português", fr: "Français", ja: "日本語", zh: "中文" };
  const cur = (document.documentElement.lang || "en").slice(0, 2);

  const css = document.createElement("style");
  css.textContent = `
.kf-lang{position:relative;flex:none}
.kf-lang-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 11px;border-radius:999px;
  background:transparent;border:1px solid var(--line-2,#2a2f28);color:var(--muted,#9aa294);cursor:pointer;
  font:600 12px/1 var(--mono,monospace);letter-spacing:.04em;transition:color .15s,background .15s,border-color .15s}
.kf-lang-btn:hover,.kf-lang.open .kf-lang-btn{color:var(--fg,#eef1ea);background:var(--panel-2,#1b1f1a)}
.kf-lang-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6}
.kf-lang-menu{position:absolute;right:0;top:calc(100% + 8px);min-width:160px;margin:0;padding:6px;list-style:none;
  background:#181b17;border:1px solid var(--line-2,#2a2f28);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.45);z-index:40}
.kf-lang-menu[hidden]{display:none}
.kf-lang-menu a{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 12px;border-radius:8px;
  color:var(--fg,#eef1ea);text-decoration:none;font:500 14px/1.2 var(--body,sans-serif)}
.kf-lang-menu a:hover{background:var(--panel-2,#1b1f1a)}
.kf-lang-menu a small{font:600 11px var(--mono,monospace);color:var(--muted,#9aa294)}
.kf-lang-menu a[aria-current] {color:var(--lime,#b5e03a)}
.kf-lang-menu a[aria-current] small{color:var(--lime,#b5e03a)}
@media (max-width:900px){.kf-lang{margin-left:auto}}
@media (max-width:560px){.kf-lang-btn{padding:0 9px}.kf-lang-btn span{display:none}}`;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "kf-lang notranslate";
  // 2026-12-08 (user: after Chrome's automatic "translate to Spanish", the menu showed "Español" twice): the browser
  // translator rewrote the language NAMES too ("English" -> "Español"/"Inglés"). Language names are never translated.
  box.setAttribute("translate", "no");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "kf-lang-btn";
  btn.setAttribute("aria-haspopup", "true");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", ((cur === "es" || cur === "pt") ? "Idioma: " : cur === "fr" ? "Langue : " : cur === "ja" ? "言語: " : "Language: ") + (NAMES[cur] || cur));
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' +
    '<path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>' +
    "<span>" + cur.toUpperCase() + "</span>";
  const menu = document.createElement("ul");
  menu.className = "kf-lang-menu";
  menu.hidden = true;
  alts.forEach(l => {
    const code = l.hreflang.slice(0, 2);
    const li = document.createElement("li");
    const a = document.createElement("a");
    let href = l.getAttribute("href");
    try { href = new URL(href).pathname + location.hash; } catch (e) {}
    a.href = href;
    a.hreflang = code;
    a.lang = code;
    a.innerHTML = (NAMES[code] || code) + "<small>" + code.toUpperCase() + "</small>";
    if (code === cur) a.setAttribute("aria-current", "true");
    li.appendChild(a);
    menu.appendChild(li);
  });
  box.append(btn, menu);
  const trial = wrap.querySelector(".btn");
  wrap.insertBefore(box, trial || null);
  navReady();

  const open = on => {
    menu.hidden = !on;
    btn.setAttribute("aria-expanded", String(on));
    box.classList.toggle("open", on);
  };
  btn.addEventListener("click", e => { e.stopPropagation(); open(menu.hidden); });
  document.addEventListener("click", e => { if (!box.contains(e.target)) open(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") open(false); });
})();
