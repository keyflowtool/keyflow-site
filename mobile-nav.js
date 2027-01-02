/* Phone menu: under 900 px the top links don't fit, so a ☰ button opens a panel with all of them
   (Modules, Pricing, Changelog, Buy). The links are cloned from the page's own .nav-links, so every
   page keeps its own targets and its highlighted item. Styles live in fonts.css (shared by every page). */
(() => {
  const nav = document.querySelector("header.nav");
  const links = nav && nav.querySelector(".nav-links");
  if (!links) return;
  const wrap = nav.querySelector(".wrap") || nav;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mnav-btn";
  btn.setAttribute("aria-label", "Menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "mnav-panel");
  // Two drawn icons with the same weight; the button swaps them (a rotated hamburger looked thin and off-center).
  btn.innerHTML = '<svg class="ic-menu" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
                  '<svg class="ic-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>';

  const panel = document.createElement("nav");
  panel.id = "mnav-panel";
  panel.className = "mnav-panel";
  panel.setAttribute("aria-label", "Menu");
  panel.hidden = true;
  links.querySelectorAll("a").forEach(a => {
    const c = a.cloneNode(true);
    c.removeAttribute("class");
    if (a.classList.contains("on")) c.className = "on";
    panel.appendChild(c);
  });

  wrap.appendChild(btn);
  nav.appendChild(panel);
  document.documentElement.classList.add("has-mnav");

  const setOpen = open => {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("mnav-open", open);
  };
  btn.addEventListener("click", e => { e.stopPropagation(); setOpen(panel.hidden); });
  panel.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("click", e => { if (!panel.hidden && !nav.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); } });
  matchMedia("(min-width: 901px)").addEventListener("change", m => { if (m.matches) setOpen(false); });
})();

/* Download menu (2027-01-02): every "Download trial" button asks Windows or Mac. The link in the page stays the Windows zip,
   so without JavaScript (or with a middle click) it still downloads. */
(() => {
  const BASE = "https://github.com/keyflowtool/keyflow-news/releases/latest/download/";
  const T = {
    en: ["Download for Windows", "Download for Mac", "Apple Silicon, M1 or newer"],
    es: ["Descargar para Windows", "Descargar para Mac", "Apple Silicon, M1 o más nueva"],
    pt: ["Baixar para Windows", "Baixar para Mac", "Apple Silicon, M1 ou mais novo"],
    fr: ["Télécharger pour Windows", "Télécharger pour Mac", "Apple Silicon, M1 ou plus récent"],
    ja: ["Windows 版をダウンロード", "Mac 版をダウンロード", "Apple Silicon、M1 以降"]
  }[(document.documentElement.lang || "en").slice(0, 2)] || null;
  const btns = [...document.querySelectorAll('a[href$="/KeyFlow_Maya_2024-2027.zip"]')];
  if (!T || !btns.length) return;
  const css = document.createElement("style");
  css.textContent = `
.kf-dl{position:fixed;z-index:60;min-width:236px;padding:6px;background:#181b17;border:1px solid var(--line-2,#2a2f28);
  border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.45)}
.kf-dl[hidden]{display:none}
.kf-dl a{display:block;padding:10px 12px;border-radius:8px;color:var(--fg,#eef1ea);text-decoration:none;font:500 14px/1.3 var(--body,sans-serif)}
.kf-dl a:hover,.kf-dl a:focus-visible{background:var(--panel-2,#1b1f1a);color:var(--lime,#b5e03a)}
.kf-dl small{display:block;margin-top:2px;font-size:12px;color:var(--muted,#9aa294)}`;
  document.head.appendChild(css);
  const menu = document.createElement("div");
  menu.className = "kf-dl";
  menu.hidden = true;
  menu.innerHTML = '<a href="' + BASE + 'KeyFlow_Maya_2024-2027.zip">' + T[0] + "</a>" +
    '<a href="' + BASE + 'KeyFlow_Mac_Maya_2024-2027.zip">' + T[1] + "<small>" + T[2] + "</small></a>";
  document.body.appendChild(menu);
  let from = null;
  const place = () => {                             // stays next to its button, also while the page scrolls
    if (!from) return;
    const r = from.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) { close(); return; }
    menu.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
    menu.style.top = (r.bottom + 8 + h > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8) + "px";
  };
  const close = () => { if (from) from.setAttribute("aria-expanded", "false"); menu.hidden = true; from = null; };
  btns.forEach(b => {
    b.setAttribute("aria-haspopup", "true");
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (from === b) { close(); return; }
      close();
      from = b;
      menu.hidden = false;
      b.setAttribute("aria-expanded", "true");
      place();
      if (!e.detail) menu.firstChild.focus();       // opened with the keyboard
    });
  });
  menu.addEventListener("click", () => setTimeout(close, 0));
  document.addEventListener("click", e => { if (!menu.contains(e.target)) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && from) { const b = from; close(); b.focus(); } });
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", place);
})();
