/* 2026-12-19 (user: "si", after the home): the home's animated gradient background + scroll reveal, for the
   module and tool pages, the FAQ and the changelog (2026-12-20). One file so all those pages stay the same.
   - Background: lime on the left, orange on the right, two layers drifting slowly (same as index.html).
   - Reveal: blocks BELOW the first screen fade up as they enter (70 ms apart). What is on screen at load is left
     alone, so nothing that was visible flashes, and the module pages keep their poster-ordered card fade-in.
   - No JS / reduced motion: nothing hidden, nothing moves. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = `
.fx-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;animation:fxBgIn .8s ease-out both}
.fx-bg::before,.fx-bg::after{content:"";position:absolute;will-change:transform}
.fx-bg::before{inset:-25% -20%;background:radial-gradient(1100px 850px at 22% 32%,rgba(163,203,60,.16),transparent 60%),radial-gradient(1100px 850px at 80% 50%,rgba(254,121,28,.12),transparent 60%),linear-gradient(105deg,rgba(163,203,60,.07),rgba(163,203,60,.02) 40%,rgba(254,121,28,.02) 60%,rgba(254,121,28,.06));animation:fxDriftA 30s ease-in-out infinite alternate}
.fx-bg::after{inset:0;background:radial-gradient(650px at 14% 70%,rgba(163,203,60,.07),transparent),radial-gradient(650px at 88% 20%,rgba(254,121,28,.07),transparent);animation:fxDriftB 25s ease-in-out infinite alternate-reverse}
@keyframes fxBgIn{from{opacity:0}}
@keyframes fxDriftA{to{transform:translate(24px,-18px) scale(1.02)}}
@keyframes fxDriftB{to{transform:translate(-18px,12px)}}
main,footer{position:relative;z-index:1}
.rv{opacity:0}
.rv.in{animation:fxIn .7s cubic-bezier(.22,.61,.36,1) var(--d,0ms) both}
.tool-card.rv:not(.in){animation:none}
.tool-card.rv.in{animation:fxIn .7s cubic-bezier(.22,.61,.36,1) var(--d,0ms) both}
.tool-card.kf-in.fx-done:not(.flash){animation:none}
@keyframes fxIn{from{opacity:0;translate:0 28px}to{opacity:1;translate:0 0}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const bg = document.createElement("div"); bg.className = "fx-bg"; bg.setAttribute("aria-hidden", "true");
  document.body.prepend(bg);
  if (reduced || !("IntersectionObserver" in window)) { document.documentElement.classList.remove("fx-pre"); return; }

  const SEL = [
    ".tool-card", ".pager", ".sib",                                  // module pages + tool pages footer
    ".tsec .wrap > h2", ".tsec .prose", ".tsec .lede", ".keys-tiles > *", ".gallery",
    ".sp", ".ty", ".ys", ".pick",                                     // Temp Controls page
    ".faq .qa", ".rel"                                                // FAQ questions + changelog versions (2026-12-20)
  ].join(",");
  const ALWAYS = ".faq .qa";
  const io = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        const el = e.target; io.unobserve(el);
        el.style.setProperty("--d", Math.min(i, el.matches(ALWAYS) ? 12 : 8) * 70 + "ms");
        el.classList.add("in");
        el.addEventListener("animationend", ev => {
          if (ev.animationName !== "fxIn") return;
          el.classList.remove("rv", "in"); el.style.removeProperty("--d");
          el.classList.add("fx-done");   // a tool card must not replay its own fade-in (kfCardIn)
        }, { once: false });
      });
  }, { rootMargin: "0px 0px -8% 0px" });
  const fold = innerHeight;
  document.querySelectorAll(SEL).forEach(el => {
    // on screen at load: leave it as it is, except ALWAYS (the FAQ list cascades in on load too, 2026-12-20 user)
    if (el.getBoundingClientRect().top < fold && !el.matches(ALWAYS)) return;
    el.classList.add("rv"); io.observe(el);
  });
  document.documentElement.classList.remove("fx-pre");   // the page's own pre-hide (faq.html head) hands over to .rv
})();
