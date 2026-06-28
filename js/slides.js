/* ============================================================
   Slide engine — navigation, transitions, reveal & count-up
   ============================================================ */
(function () {
  "use strict";

  const deck = document.getElementById("deck");
  const slides = Array.from(deck.querySelectorAll(".slide"));
  const total = slides.length;

  const progressBar = document.getElementById("progressBar");
  const curNum = document.getElementById("curNum");
  const totalNum = document.getElementById("totalNum");
  const dotsWrap = document.getElementById("dots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const fsBtn = document.getElementById("fsBtn");
  const hint = document.getElementById("hint");

  let current = 0;
  let animating = false;

  const pad = (n) => String(n + 1).padStart(2, "0");

  /* ---- build dot navigation ---- */
  slides.forEach((s, i) => {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.setAttribute("aria-label", (s.dataset.title || "Slide " + (i + 1)));
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  totalNum.textContent = String(total).padStart(2, "0");

  /* ---- count-up animation ---- */
  function runCountUp(slide) {
    slide.querySelectorAll("[data-count]").forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      if (isNaN(target)) return;
      const dur = 900;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      el.textContent = "0";
      requestAnimationFrame(step);
    });
  }

  /* ---- render a transition to index i ---- */
  function goTo(i, instant) {
    if (i < 0 || i >= total || (i === current && !instant)) return;
    const dir = i > current ? 1 : -1;

    slides.forEach((s, idx) => {
      s.classList.remove("active", "past", "future", "in");
      if (idx === i) {
        s.classList.add("active");
      } else if (idx < i) {
        s.classList.add("past");
      } else {
        s.classList.add("future");
      }
    });

    current = i;

    // Pulse the neural field so it visibly "activates" on each move.
    if (typeof window.__bgPulse === "function") window.__bgPulse();

    // Trigger reveals on the now-active slide (next frame so transition catches).
    const active = slides[i];
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        active.classList.add("in");
        runCountUp(active);
      });
    });

    // UI sync
    progressBar.style.width = ((i + 1) / total) * 100 + "%";
    curNum.textContent = pad(i);
    dots.forEach((d, idx) => d.classList.toggle("active", idx === i));
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === total - 1;

    if (history.replaceState) history.replaceState(null, "", "#" + (i + 1));

    void dir;
  }

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  /* ---- keyboard ---- */
  window.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
      case "Spacebar":
        e.preventDefault(); next(); dismissHint(); break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault(); prev(); dismissHint(); break;
      case "ArrowDown":
        e.preventDefault(); next(); break;
      case "ArrowUp":
        e.preventDefault(); prev(); break;
      case "Home":
        e.preventDefault(); goTo(0); break;
      case "End":
        e.preventDefault(); goTo(total - 1); break;
      case "f":
      case "F":
        toggleFullscreen(); break;
      default: break;
    }
  });

  /* ---- buttons ---- */
  nextBtn.addEventListener("click", () => { next(); dismissHint(); });
  prevBtn.addEventListener("click", () => { prev(); dismissHint(); });
  fsBtn.addEventListener("click", toggleFullscreen);

  /* ---- wheel (debounced) ---- */
  let wheelLock = false;
  window.addEventListener("wheel", (e) => {
    if (wheelLock) return;
    if (Math.abs(e.deltaY) < 24 && Math.abs(e.deltaX) < 24) return;
    wheelLock = true;
    setTimeout(() => (wheelLock = false), 650);
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (d > 0) next(); else prev();
    dismissHint();
  }, { passive: true });

  /* ---- touch swipe ---- */
  let tsx = 0, tsy = 0;
  window.addEventListener("touchstart", (e) => {
    tsx = e.changedTouches[0].clientX;
    tsy = e.changedTouches[0].clientY;
  }, { passive: true });
  window.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tsx;
    const dy = e.changedTouches[0].clientY - tsy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(); else prev();
      dismissHint();
    }
  }, { passive: true });

  /* ---- fullscreen ---- */
  function toggleFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document);
    }
  }

  /* ---- hint auto-hide ---- */
  let hintTimer = setTimeout(dismissHint, 5200);
  function dismissHint() {
    if (!hint) return;
    hint.classList.add("gone");
    clearTimeout(hintTimer);
  }

  /* ---- init from hash ---- */
  function initialIndex() {
    const h = parseInt((location.hash || "").replace("#", ""), 10);
    if (!isNaN(h) && h >= 1 && h <= total) return h - 1;
    return 0;
  }

  goTo(initialIndex(), true);

  // Expose minimal API for debugging / external triggers.
  window.__deck = { goTo, next, prev, get current() { return current; }, total };
})();
