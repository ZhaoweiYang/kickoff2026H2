/* ============================================================
   Neural-constellation background
   A slow-drifting particle network that persists across every
   slide (one continuous space). Cyan→violet connecting lines,
   a pointer attractor, and a subtle "activate" pulse on nav.
   ============================================================ */
(function () {
  "use strict";

  const canvas = document.getElementById("bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LINK_DIST = 150;
  const POINTER_DIST = 200;
  const NODE_RGB = "191, 233, 255"; // #BFE9FF
  const CYAN = [34, 211, 238];
  const VIOLET = [139, 92, 246];

  let w = 0, h = 0, dpr = 1;
  let nodes = [];
  let pointer = { x: -9999, y: -9999, active: false };
  let alphaMul = 0.35;        // base line-alpha multiplier
  let pulse = 0;              // transient boost on slide change
  let rafId = null;

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
  }

  function buildNodes() {
    const N = Math.max(40, Math.min(110, Math.floor((w * h) / 14000)));
    nodes = [];
    for (let i = 0; i < N; i++) {
      nodes.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-0.15, 0.15),
        vy: rand(-0.15, 0.15),
        r: rand(1.5, 2.5),
      });
    }
  }

  function lerpColor(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  function drawFrame() {
    ctx.clearRect(0, 0, w, h);

    // integrate + bounce
    if (!reduceMotion) {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x <= 0 || n.x >= w) n.vx *= -1;
        if (n.y <= 0 || n.y >= h) n.vy *= -1;
        n.x = Math.max(0, Math.min(w, n.x));
        n.y = Math.max(0, Math.min(h, n.y));
      }
    }

    const mul = alphaMul + pulse;

    // connecting lines
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const t = dist / LINK_DIST;
          const c = lerpColor(CYAN, VIOLET, t);
          ctx.strokeStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + ((1 - t) * mul).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // pointer attractor links
    if (pointer.active) {
      for (const n of nodes) {
        const dx = n.x - pointer.x, dy = n.y - pointer.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < POINTER_DIST) {
          const t = dist / POINTER_DIST;
          ctx.strokeStyle = "rgba(34,211,238," + ((1 - t) * 0.5).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    // nodes
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(34,211,238,0.8)";
    for (const n of nodes) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + NODE_RGB + ",0.9)";
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // decay pulse
    if (pulse > 0) pulse = Math.max(0, pulse - 0.01);
  }

  function loop() {
    drawFrame();
    rafId = requestAnimationFrame(loop);
  }

  // ---- pointer ----
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  });
  window.addEventListener("pointerleave", () => { pointer.active = false; });

  // ---- resize (debounced) ----
  let rt = null;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(resize, 150);
  });

  // ---- pause when hidden ----
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    } else if (!reduceMotion && !rafId) {
      loop();
    }
  });

  // ---- "network activates" pulse on slide change ----
  window.__bgPulse = function () { pulse = 0.28; };

  // ---- init ----
  resize();
  if (reduceMotion) {
    drawFrame(); // single static frame, no loop
  } else {
    loop();
  }
})();
