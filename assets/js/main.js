/* Bestiary of Whys — shared behaviour */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal, .curve").forEach((el) => io.observe(el));

  /* ---------- Cursor-following glow on cards ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (ev) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      card.style.setProperty("--my", `${ev.clientY - r.top}px`);
    });
  });

  /* ---------- Reading progress ---------- */
  const bar = document.querySelector(".progress");
  if (bar) {
    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    };
    document.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Spore particles ---------- */
  const canvas = document.getElementById("spores");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    const colors = ["166,255,110", "155,123,255", "111,211,255", "236,230,216"];
    let w, h, dpr, spores = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000));
      spores = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.8 + 0.4,
      vy: -(Math.random() * 0.25 + 0.05),
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.01 + 0.003,
      c: colors[(Math.random() * colors.length) | 0],
      a: Math.random() * 0.5 + 0.2,
    });

    let running = true;
    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < spores.length; i++) {
        const s = spores[i];
        s.sway += s.swaySpeed;
        s.y += s.vy;
        s.x += Math.sin(s.sway) * 0.25;
        if (s.y < -10) spores[i] = spawn(false);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
        g.addColorStop(0, `rgba(${s.c},${s.a})`);
        g.addColorStop(1, `rgba(${s.c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(tick);
    });
    requestAnimationFrame(tick);
  }
})();

/* ==========================================================
   Slime renderer — a procedurally drawn blob that jiggles.
   Used on the home hero and the slime essay.
   ========================================================== */
window.Slime = (() => {
  const TAU = Math.PI * 2;

  // Closed Catmull-Rom spline through points -> SVG path
  function smoothPath(pts) {
    const n = pts.length;
    let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
    }
    return d + "Z";
  }

  /**
   * Body outline. cx/cy is the centre, r the radius, base the y of the floor.
   * t = time (s), threat = 0..1 spikiness, squash = vertical squash factor.
   */
  function body({ cx = 100, cy = 110, r = 70, base = 160, t = 0, threat = 0, squash = 0, n = 120 }) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2;
      const wobble = Math.sin(t * 2.2 + a * 3) * 2.2 + Math.sin(t * 3.1 - a * 5) * 1.1;
      const spike = Math.pow(Math.max(0, Math.cos(a * 9 + 0.3)), 8) * threat * r * 0.42;
      const rr = r + wobble * (1 - threat * 0.6) + spike;
      let x = cx + Math.cos(a) * rr * (1 + squash * 0.5);
      let y = cy + Math.sin(a) * rr * (1 - squash);
      if (y > base) y = base + (y - base) * 0.08; // flatten onto the floor
      pts.push([x, y]);
    }
    return smoothPath(pts);
  }

  /** Builds the inner markup of a slime SVG (viewBox 0 0 200 200). */
  function markup(id, hue = 100) {
    return `
      <defs>
        <radialGradient id="${id}-g" cx="38%" cy="30%" r="80%">
          <stop offset="0" stop-color="hsl(${hue} 100% 82%)" class="s0"/>
          <stop offset=".55" stop-color="hsl(${hue} 90% 58%)" class="s1"/>
          <stop offset="1" stop-color="hsl(${hue} 80% 30%)" class="s2"/>
        </radialGradient>
        <radialGradient id="${id}-sh" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#000" stop-opacity=".55"/>
          <stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="166" rx="78" ry="10" fill="url(#${id}-sh)" class="shadow"/>
      <path class="body" fill="url(#${id}-g)"/>
      <path class="gloss" fill="#fff" opacity=".55" d="M62 78c6-14 22-24 36-24 4 0 4 4 0 5-12 3-24 11-30 22-2 4-8 2-6-3z"/>
      <circle cx="132" cy="74" r="4" fill="#fff" opacity=".5" class="gloss2"/>
      <g class="face">
        <g class="brows" stroke="#0b0a12" stroke-width="5" stroke-linecap="round" opacity="0">
          <line class="bl" x1="68" y1="94" x2="90" y2="102"/>
          <line class="br" x1="132" y1="94" x2="110" y2="102"/>
        </g>
        <ellipse class="eye el" cx="80" cy="112" rx="7" ry="10" fill="#0b0a12"/>
        <ellipse class="eye er" cx="120" cy="112" rx="7" ry="10" fill="#0b0a12"/>
        <circle class="spark" cx="82.5" cy="108" r="2.6" fill="#fff"/>
        <circle class="spark" cx="122.5" cy="108" r="2.6" fill="#fff"/>
        <path class="mouth" fill="none" stroke="#0b0a12" stroke-width="4" stroke-linecap="round"/>
        <path class="teeth" fill="#fff" opacity="0"/>
      </g>`;
  }

  /** Attach an animated slime to an <svg>. Returns a controller. */
  function mount(svg, opts = {}) {
    const id = "s" + Math.random().toString(36).slice(2, 8);
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.innerHTML = markup(id, opts.hue ?? 100);
    const $ = (s) => svg.querySelector(s);
    const bodyEl = $(".body"), mouth = $(".mouth"), teeth = $(".teeth"), brows = $(".brows");
    const eyes = svg.querySelectorAll(".eye"), sparks = svg.querySelectorAll(".spark");
    const stops = [$(".s0"), $(".s1"), $(".s2")];
    const face = $(".face");

    const state = { threat: opts.threat ?? 0, bounce: 0, hue: opts.hue ?? 100, blinkAt: 2 };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function setHue(h, sat = 1) {
      stops[0].setAttribute("stop-color", `hsl(${h} ${100 * sat}% 82%)`);
      stops[1].setAttribute("stop-color", `hsl(${h} ${90 * sat}% 58%)`);
      stops[2].setAttribute("stop-color", `hsl(${h} ${80 * sat}% 30%)`);
    }

    function draw(t) {
      const th = state.threat;
      // Squash & stretch: idle breathing plus a decaying bounce when poked
      state.bounce *= 0.93;
      const squash = Math.sin(t * 2.4) * 0.035 + Math.sin(t * 18) * state.bounce;
      bodyEl.setAttribute("d", body({ t, threat: th, squash, r: 68 - th * 4 }));
      face.setAttribute("transform", `translate(0 ${(squash * 40).toFixed(2)})`);

      // Expression
      const blink = t > state.blinkAt && t < state.blinkAt + 0.12;
      if (t > state.blinkAt + 0.12) state.blinkAt = t + 2 + Math.random() * 3;
      const ry = blink ? 1 : 10 - th * 5.5;
      eyes.forEach((e) => e.setAttribute("ry", ry.toFixed(2)));
      sparks.forEach((s) => s.setAttribute("opacity", blink ? 0 : (1 - th).toFixed(2)));
      brows.setAttribute("opacity", Math.max(0, th * 1.6 - 0.3).toFixed(2));

      const curve = 14 - th * 26; // smile -> snarl
      mouth.setAttribute("d", `M84 134 Q100 ${134 + curve} 116 134`);
      const tOp = Math.max(0, (th - 0.55) / 0.45);
      teeth.setAttribute("opacity", tOp.toFixed(2));
      teeth.setAttribute("d", "M86 134 L90 140 L94 134 L98 141 L102 134 L106 141 L110 134 L114 140 L116 134 Z");

      if (opts.followThreatHue) setHue(100 - th * 100, 1);
    }

    let start = performance.now();
    let raf;
    const loop = (now) => {
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    svg.addEventListener("pointerdown", () => {
      state.bounce = 0.09;
      if (reduce) draw(0);
    });

    return {
      setThreat(v) { state.threat = v; if (reduce) draw(0); },
      setHue,
      poke() { state.bounce = 0.09; },
      stop() { cancelAnimationFrame(raf); },
    };
  }

  return { mount, body, markup };
})();

/* Auto-mount any <svg data-slime> on the page */
document.querySelectorAll("svg[data-slime]").forEach((svg) => {
  window.Slime.mount(svg, { hue: Number(svg.dataset.hue || 100) });
});

/* ==========================================================
   Official video embeds — click to load.
   Usage: <div class="video" data-youtube="VIDEO_ID" data-start="83"
               data-title="Official trailer: Game name"></div>
   Nothing loads from YouTube until the reader clicks play, and the
   player uses the privacy-enhanced youtube-nocookie.com domain.
   ========================================================== */
document.querySelectorAll(".video[data-youtube]").forEach((el) => {
  const id = el.dataset.youtube;
  if (!/^[\w-]{11}$/.test(id)) return; // not a real YouTube ID yet
  const start = Math.max(0, parseInt(el.dataset.start || "0", 10) || 0);
  const title = el.dataset.title || "Official video";
  const mmss = `${Math.floor(start / 60)}:${String(start % 60).padStart(2, "0")}`;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "video-play";
  btn.setAttribute("aria-label", `Play video: ${title}`);
  btn.innerHTML = `
    <span class="play-icon" aria-hidden="true"></span>
    <span class="video-title"></span>
    <span class="video-note">Plays from YouTube${start ? ` · starts at ${mmss}` : ""}</span>`;
  btn.querySelector(".video-title").textContent = title;
  el.replaceChildren(btn);

  btn.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&start=${start}`;
    iframe.title = title;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    el.replaceChildren(iframe);
  });
});
