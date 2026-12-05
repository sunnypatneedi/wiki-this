// Universe topic widgets. Each widget is a [data-w] element; everything works offline, sends
// nothing, and shows a still, readable state under prefers-reduced-motion.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (k) => getComputedStyle(document.documentElement).getPropertyValue("--" + k).trim() || "#888";
  const fmt = (n, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
  const txt = (parent, x, y, s, attrs = {}) => { const t = el("text", Object.assign({ x, y, "font-size": 12 }, attrs), parent); t.textContent = s; return t; };
  const segBind = (root, cb) => $$("button", root).forEach((b) => b.addEventListener("click", () => { $$("button", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); cb(b); }));
  // Canvas sized to its box at device pixel ratio.
  const fit = (c, h) => { const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = Math.round(r.width * d); c.height = Math.round(h * d); c.style.height = h + "px"; const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); return { x, w: r.width, h }; };
  const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const W = {};

  // ---- Start page hero: a slow starfield (still under reduced motion) ----
  W.stars = (root) => {
    const c = $("canvas", root); let t = 0, raf;
    const r = rnd(7), S = Array.from({ length: 420 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, b: r() }));
    const draw = () => {
      const { x, w, h } = fit(c, root.offsetHeight);
      x.fillStyle = "#05060a"; x.fillRect(0, 0, w, h);
      S.forEach((s) => { const px = ((s.x + t * 0.00004 * s.z) % 1) * w, py = s.y * h; x.globalAlpha = 0.35 + 0.65 * s.b * s.z; x.fillStyle = s.b > 0.93 ? "#cfe6ff" : s.b < 0.06 ? "#ffd9b0" : "#ffffff"; x.fillRect(px, py, s.z * 1.6, s.z * 1.6); });
      x.globalAlpha = 1;
    };
    const loop = () => { t++; draw(); raf = requestAnimationFrame(loop); };
    draw(); if (!RM) loop();
    addEventListener("resize", draw);
    document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden && !RM) loop(); });
  };

  // ---- Scale: powers of ten zoom ----
  W.scale = (root) => {
    const O = [
      ["You", 1.7, "About 1.7 m tall."],
      ["Mount Everest", 8.8e3, "8.8 km high."],
      ["Earth", 1.2742e7, "12,742 km across."],
      ["The Moon's orbit", 7.7e8, "The Moon circles 384,400 km away."],
      ["The Sun", 1.39e9, "1.39 million km across: 109 Earths side by side."],
      ["Earth's orbit", 2.99e11, "1 astronomical unit (150 million km) from the Sun, on each side."],
      ["Neptune's orbit", 9.0e12, "The planets end about 30 au out."],
      ["To the nearest star", 4.0e16, "Proxima Centauri, 4.24 light-years away."],
      ["The Milky Way", 9.5e20, "About 100,000 light-years across."],
      ["The Local Group", 9.5e22, "Our galaxy, Andromeda and dozens of small galaxies: about 10 million light-years."],
      ["Laniakea supercluster", 4.9e24, "About 520 million light-years across, roughly 100,000 galaxies."],
      ["Observable universe", 8.8e26, "About 93 billion light-years across."]
    ];
    const s = $("input", root), out = $(".readout", root), svg = $("svg", root);
    s.max = O.length - 1;
    const sz = (m) => { const ly = m / 9.461e15; if (ly >= 1e9) return fmt(ly / 1e9, 0) + " billion light-years"; if (ly >= 1e6) return fmt(ly / 1e6, 0) + " million light-years"; if (ly >= 1) return fmt(ly < 10 ? ly : Math.round(ly), ly < 10 ? 1 : 0) + " light-years"; if (m >= 1e9) return fmt(m / 1e3 / 1e6, 0) + " million km"; if (m >= 1e3) return fmt(m / 1e3, 0) + " km"; return fmt(m, 1) + " m"; };
    const paint = () => {
      const i = +s.value, [n, m, note] = O[i];
      svg.innerHTML = "";
      const W0 = 720, H0 = 260, R = 110;
      el("circle", { cx: W0 / 2, cy: H0 / 2, r: R, class: "st", "stroke-width": 1.5 }, svg);
      txt(svg, W0 / 2, H0 / 2 + 5, n, { "text-anchor": "middle", "font-size": 16, class: "ink" });
      if (i > 0) {
        const pr = O[i - 1][1] / m * R;
        const cx = W0 / 2 + R - Math.max(pr, 1.5) - 18, cy = H0 / 2;
        el("circle", { cx, cy, r: Math.max(pr, 1.5), class: "acf" }, svg);
        txt(svg, W0 / 2 + R + 16, H0 / 2 + 4, "← " + O[i - 1][0] + (pr < 1.5 ? " (too small to draw)" : ""), { "font-size": 12 });
      }
      const ratio = i > 0 ? m / O[i - 1][1] : 0;
      out.innerHTML = `<span class="big">${n} · ${sz(m)}</span><span class="sm">${note}${i > 0 ? ` That is about ${ratio >= 100 ? fmt(Math.round(ratio / (ratio > 1e4 ? 1000 : 10)) * (ratio > 1e4 ? 1000 : 10)) : fmt(ratio, ratio < 10 ? 1 : 0)} times the previous step.` : ""}</span>`;
      const sup = (n) => String(n).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join(""); $("output", root).textContent = "10" + sup(Math.round(Math.log10(m))) + " m";
    };
    s.addEventListener("input", paint); paint();
  };

  // ---- Light: how old is the light you see? ----
  W.light = (root) => {
    const O = {
      moon: ["The Moon", 1.28, "1.3 seconds ago", "You blinked."],
      sun: ["The Sun", 499, "8 minutes 19 seconds ago", "If the Sun vanished, you would not know for 8 minutes."],
      neptune: ["Neptune", 15000, "about 4 hours ago", "Signals to the Voyager probes, farther still, take about a day."],
      proxima: ["Proxima Centauri", 4.24 * 3.156e7, "4.24 years ago", "The nearest star after the Sun."],
      center: ["The galaxy's centre", 26000 * 3.156e7, "about 26,000 years ago", "Ice sheets covered much of the northern continents."],
      andromeda: ["Andromeda", 2.5e6 * 3.156e7, "about 2.5 million years ago", "The earliest members of our genus, Homo, were just appearing."],
      udf: ["The faintest Hubble galaxies", 13e9 * 3.156e7, "about 13 billion years ago", "Earth would not form for another 8 billion years."],
      cmb: ["The microwave background", 13.787e9 * 3.156e7, "about 13.8 billion years ago", "No stars yet: just a glowing fog of hydrogen and helium."]
    };
    const out = $(".readout", root), bar = $("svg", root);
    const paint = (k) => {
      const [n, sec, ago, then] = O[k];
      out.innerHTML = `<span class="big">${n}: light left ${ago}</span><span class="sm">${then}</span>`;
      bar.innerHTML = "";
      const x0 = 16, x1 = 704, lmin = 0, lmax = Math.log10(4.4e17);
      el("line", { x1: x0, y1: 40, x2: x1, y2: 40, class: "sm", "stroke-width": 1 }, bar);
      [["1 s", 1], ["1 hour", 3600], ["1 year", 3.156e7], ["1,000 years", 3.156e10], ["1 million", 3.156e13], ["1 billion years", 3.156e16]].forEach(([l, v]) => { const x = x0 + (Math.log10(v) - lmin) / (lmax - lmin) * (x1 - x0); el("line", { x1: x, y1: 34, x2: x, y2: 46, class: "sm" }, bar); txt(bar, x, 66, l, { "text-anchor": "middle" }); });
      const x = x0 + (Math.log10(sec) - lmin) / (lmax - lmin) * (x1 - x0);
      el("circle", { cx: x, cy: 40, r: 7, class: "acf" }, bar);
      txt(bar, Math.min(Math.max(x, 60), 660), 20, n, { "text-anchor": "middle", class: "ink", "font-size": 12 });
    };
    segBind($(".seg", root), (b) => paint(b.dataset.k));
    paint($(".seg [aria-pressed=true]", root).dataset.k);
  };

  // ---- Cosmic calendar: 13.787 billion years squeezed into one year ----
  W.calendar = (root) => {
    const AGE = 13.787e9, YEAR_MIN = 365.25 * 24 * 60;
    const E = [
      ["Big Bang", AGE],
      ["Oldest light (CMB) released", AGE - 380000],
      ["Most distant galaxy seen so far", AGE - 280e6],
      ["Sun and Earth form", 4.57e9],
      ["Earliest signs of life", 3.7e9],
      ["Dinosaurs die out", 66e6],
      ["Homo sapiens appears", 300000],
      ["Writing is invented", 5200],
      ["A human lifetime begins", 80]
    ];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const when = (ago) => {
      const f = 1 - ago / AGE, min = f * YEAR_MIN, d = new Date(Date.UTC(2023, 0, 1) + min * 60000);
      const left = ago / AGE * YEAR_MIN * 60; // seconds before midnight Dec 31
      const date = `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
      const rel = left < 60 ? `${fmt(left, left < 1 ? 2 : 0)} seconds before midnight on Dec 31` : left < 86400 ? `${fmt(left / 60, 0)} minutes before midnight on Dec 31` : f < 0.01 ? `${fmt(min, 0)} minutes after midnight on Jan 1` : date;
      return { f, rel };
    };
    const real = (ago) => ago >= 1e9 ? fmt(ago / 1e9, 2) + " billion years ago" : ago >= 1e6 ? fmt(ago / 1e6, 0) + " million years ago" : fmt(ago) + " years ago";
    const svg = $("svg", root), out = $(".readout", root), seg = $(".seg", root);
    seg.innerHTML = E.map((e, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 3}">${e[0]}</button>`).join("");
    const paint = (i) => {
      const [n, ago] = E[i], w = when(ago);
      svg.innerHTML = "";
      const x0 = 16, x1 = 704, cw = (x1 - x0) / 12;
      months.forEach((m, k) => { el("rect", { x: x0 + k * cw, y: 24, width: cw - 2, height: 32, class: "sm", "stroke-width": 1 }, svg); txt(svg, x0 + k * cw + cw / 2, 76, m, { "text-anchor": "middle" }); });
      E.forEach(([, a], k) => { const x = x0 + when(a).f * (x1 - x0); el("line", { x1: x, y1: 24, x2: x, y2: 56, class: k === i ? "ac" : "sm", "stroke-width": k === i ? 3 : 1 }, svg); });
      const x = x0 + w.f * (x1 - x0);
      el("circle", { cx: x, cy: 16, r: 5, class: "acf" }, svg);
      out.innerHTML = `<span class="big">${n}: ${w.rel}</span><span class="sm">In real time: ${real(ago)}. On this calendar one day is about 37.7 million years, and one second is about 437 years.</span>`;
    };
    segBind(seg, (b) => paint(+b.dataset.i)); paint(3);
  };

  // ---- Hubble's law: speed vs distance, and the age it implies ----
  W.hubble = (root) => {
    const s = $("input", root), svg = $("svg", root), out = $(".readout", root);
    const r = rnd(11), G = Array.from({ length: 26 }, () => { const d = 20 + r() * 430; return [d, d * 70 * (0.88 + r() * 0.24)]; });
    const paint = () => {
      const H = +s.value; svg.innerHTML = "";
      const X = (d) => 60 + d / 500 * 620, Y = (v) => 230 - v / 40000 * 200;
      el("line", { x1: 60, y1: 230, x2: 690, y2: 230, class: "sm" }, svg); el("line", { x1: 60, y1: 20, x2: 60, y2: 230, class: "sm" }, svg);
      [0, 100, 200, 300, 400, 500].forEach((d) => txt(svg, X(d), 248, String(d), { "text-anchor": "middle" }));
      [0, 10000, 20000, 30000, 40000].forEach((v) => txt(svg, 52, Y(v) + 4, fmt(v), { "text-anchor": "end" }));
      txt(svg, 375, 266, "Distance (megaparsecs; 1 Mpc ≈ 3.26 million light-years)", { "text-anchor": "middle" });
      txt(svg, 64, 14, "Speed away from us (km/s)");
      G.forEach(([d, v]) => el("circle", { cx: X(d), cy: Y(v), r: 4, class: "fi" }, svg));
      el("line", { x1: X(0), y1: Y(0), x2: X(Math.min(500, 40000 / H)), y2: Y(Math.min(500 * H, 40000)), class: "ac", "stroke-width": 2.5 }, svg);
      $("output", root).textContent = H + " km/s/Mpc";
      out.innerHTML = `<span class="big">Rough age: ${fmt(977.8 / H, 1)} billion years</span><span class="sm">Run the expansion backwards: if galaxies always moved this fast, they were together 1/H₀ ago. Measured today: about 67 (early universe) or about 73 (nearby stars). The careful answer, with changing expansion, is 13.8 billion years.</span>`;
    };
    s.addEventListener("input", paint); paint();
  };

  // ---- Expansion: every galaxy sees the others rush away ----
  W.expand = (root) => {
    const c = $("canvas", root), btn = $("[data-play]", root), seg = $(".seg", root);
    const r = rnd(5), P = Array.from({ length: 120 }, () => [(r() * 2 - 1) * 3, (r() * 2 - 1) * 1.2]);
    const near = (x, y) => P.reduce((b, p, i) => Math.hypot(p[0] - x, p[1] - y) < Math.hypot(P[b][0] - x, P[b][1] - y) ? i : b, 0);
    const HOMES = [near(0, 0), near(1.4, 0.4), near(-1.6, -0.5)];
    $$("button", seg).forEach((b, i) => { b.dataset.h = HOMES[i]; });
    let a = 0.45, home = HOMES[0], raf = null, dir = 1;
    const draw = () => {
      const { x, w, h } = fit(c, 280), ink = css("ink"), acc = css("acc"), mute = css("mute");
      x.clearRect(0, 0, w, h);
      const hx = P[home][0], hy = P[home][1], cx = w / 2, cy = h / 2, k = h * 0.9;
      P.forEach(([px, py], i) => {
        const X = cx + (px - hx) * a * k, Y = cy + (py - hy) * a * k;
        if (X < -10 || X > w + 10 || Y < -10 || Y > h + 10) return;
        if (i !== home) { x.strokeStyle = mute; x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (X - cx) * 0.07, Y + (Y - cy) * 0.07); x.stroke(); }
        x.fillStyle = i === home ? acc : ink; x.beginPath(); x.arc(X, Y, i === home ? 6 : 3, 0, 7); x.fill();
      });
      x.font = "12px " + getComputedStyle(document.body).fontFamily;
      const lab = (s, y) => { x.fillStyle = css("panel"); x.fillRect(4, y - 14, x.measureText(s).width + 16, 20); x.fillStyle = ink; x.fillText(s, 12, y); };
      lab("You are here: the teal dot", 20); lab("Scale of the universe: " + fmt(a / 0.45, 2) + "×", h - 12);
    };
    const step = () => { a *= 1 + 0.004 * dir; if (a > 1.6) dir = -1; if (a < 0.45) dir = 1; draw(); raf = requestAnimationFrame(step); };
    const stop = () => { cancelAnimationFrame(raf); raf = null; btn.textContent = RM ? "Stretch space" : "Play"; btn.setAttribute("aria-pressed", "false"); };
    btn.addEventListener("click", () => {
      if (RM) { a = a > 1.2 ? 0.45 : a * 1.5; draw(); return; }
      if (raf) stop(); else { btn.textContent = "Pause"; btn.setAttribute("aria-pressed", "true"); step(); }
    });
    segBind(seg, (b) => { home = +b.dataset.h; draw(); });
    if (RM) btn.textContent = "Stretch space";
    addEventListener("resize", draw); draw();
  };

  // ---- Newton's cannon: fall, orbit or escape ----
  W.cannon = (root) => {
    const c = $("canvas", root), s = $("input", root), out = $(".readout", root), go = $("[data-go]", root);
    const GM = 3.986e14, R = 6.371e6, alt = 2.0e5;
    let raf = null, last = null;
    const sim = (v) => {
      let x = 0, y = R + alt, vx = v * 1000, vy = 0, dt = 4; const pts = [[x, y]]; let fate = "orbit";
      for (let i = 0; i < 9000; i++) {
        const r = Math.hypot(x, y), a = -GM / (r * r * r);
        vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt;
        if (i % 3 === 0) pts.push([x, y]);
        if (Math.hypot(x, y) < R) { fate = "fall"; break; }
        if (Math.hypot(x, y) > 9 * R) { fate = "escape"; break; }
        if (i > 200 && Math.abs(Math.atan2(x, y)) < 0.02 && x > 0 && i * dt > 3000) { pts.push([x, y]); break; }
      }
      const r0 = R + alt, vm = v * 1000, en = vm * vm / 2 - GM / r0;
      if (en >= 0) fate = "escape";
      else { const a = -GM / (2 * en), peri = vm * vm < GM / r0 ? 2 * a - r0 : r0; fate = peri < R ? "fall" : "orbit"; }
      return { pts, fate };
    };
    const draw = (pts, n) => {
      const { x, w, h } = fit(c, 360), ink = css("ink"), acc = css("acc"), mute = css("mute");
      x.clearRect(0, 0, w, h);
      const sc = Math.min(w, h) / (2 * R) * 0.62, cx = w / 2, cy = h / 2;
      x.strokeStyle = ink; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R * sc, 0, 7); x.stroke();
      x.fillStyle = mute; x.font = "12px " + getComputedStyle(document.body).fontFamily; x.fillText("Earth", cx - 16, cy + 4);
      x.fillStyle = ink; x.fillRect(cx - 2, cy - (R + alt) * sc - 8, 4, 8);
      if (pts) { x.strokeStyle = acc; x.lineWidth = 2.5; x.beginPath(); pts.slice(0, n).forEach(([px, py], i) => { const X = cx + px * sc, Y = cy - py * sc; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }
    };
    const label = (v, fate) => {
      const m = { fall: ["It falls back to Earth", "Too slow: the ground curves away less than the ball drops."], orbit: ["It orbits", "Fast enough that it keeps falling around the Earth and missing. The space station does this at about 7.7 km/s."], escape: ["It escapes", "At about 11 km/s and up, Earth's pull can never bring it back."] }[fate];
      const oval = fate === "orbit" && v > 8.5; out.innerHTML = `<span class="big">${fmt(v, 1)} km/s · ${oval ? "A long oval orbit" : m[0]}</span><span class="sm">${oval ? "Faster than a circular orbit but slower than escape: it swings far out, then falls back around." : m[1]}</span>`;
    };
    const fire = () => {
      cancelAnimationFrame(raf); const v = +s.value, { pts, fate } = sim(v); last = pts;
      if (RM) { draw(pts, pts.length); label(v, fate); return; }
      let n = 2; out.innerHTML = `<span class="big">${fmt(v, 1)} km/s · flying…</span><span class="sm">Watch where it goes.</span>`;
      const step = () => { n += Math.max(2, pts.length / 120); draw(pts, n); if (n < pts.length) raf = requestAnimationFrame(step); else label(v, fate); };
      step();
    };
    s.addEventListener("input", () => { $("output", root).textContent = fmt(+s.value, 1) + " km/s"; });
    go.addEventListener("click", fire);
    $("output", root).textContent = fmt(+s.value, 1) + " km/s";
    addEventListener("resize", () => draw(last, last ? last.length : 0));
    draw(null, 0);
    out.innerHTML = `<span class="big">Pick a speed, then fire</span><span class="sm">The cannon sits on a mountain 200 km high, above the air.</span>`;
  };

  // ---- Star life: what happens depends on mass ----
  W.starlife = (root) => {
    const L = {
      "0.2": ["Red dwarf", [["Red dwarf", 6, "#ff9a6b"], ["Slowly fades to a white dwarf", 3, "#f3f1ec"]], "Trillions of years: longer than the universe has existed. None has died yet."],
      "1": ["A Sun-like star", [["Main sequence", 10, "#fff2c4"], ["Red giant", 34, "#ffb46b"], ["Planetary nebula", 26, "none"], ["White dwarf", 3, "#f3f1ec"]], "About 10 billion years. The Sun is about 4.6 billion years in."],
      "10": ["A massive star", [["Main sequence", 16, "#cfe0ff"], ["Red supergiant", 44, "#ff8a5b"], ["Supernova", 40, "none"], ["Neutron star", 2, "#e8eef9"]], "About 20 to 30 million years. Live fast, die young."],
      "30": ["A very massive star", [["Main sequence", 20, "#b9d2ff"], ["Supergiant", 46, "#ffd0a0"], ["Supernova", 44, "none"], ["Black hole", 6, "#000"]], "A few million years. The core collapses past the neutron star limit."]
    };
    const svg = $("svg", root), out = $(".readout", root);
    const paint = (k) => {
      const [n, stages, life] = L[k]; svg.innerHTML = "";
      const gap = 680 / stages.length;
      stages.forEach(([s, r, col], i) => {
        const cx = 40 + gap * i + gap / 2 - 20, cy = 80;
        if (col === "none") { for (let j = 0; j < 3; j++) el("circle", { cx, cy, r: r - j * 9, class: j ? "sm" : "ac", "stroke-width": 1.5, "stroke-dasharray": "3 4" }, svg); }
        else { el("circle", { cx, cy, r, fill: col, class: "st", "stroke-width": col === "#000" ? 2 : 1, style: "fill:" + col }, svg); }
        txt(svg, cx, 150, s, { "text-anchor": "middle" });
        if (i < stages.length - 1) txt(svg, cx + gap / 2, 84, "→", { "text-anchor": "middle", class: "ink", "font-size": 16 });
      });
      out.innerHTML = `<span class="big">${n} (${k}× the Sun's mass)</span><span class="sm">Lifetime: ${life}</span>`;
    };
    segBind($(".seg", root), (b) => paint(b.dataset.m)); paint("1");
  };

  // ---- Star colour is temperature ----
  W.temp = (root) => {
    const s = $("input", root), sw = $("[data-swatch]", root), out = $(".readout", root);
    // Approximate blackbody colour (Tanner Helland's fit), fine for illustration.
    const bb = (k) => { const t = k / 100; let r, g, b; r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332); g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -0.0755); b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305; const c = (v) => Math.max(0, Math.min(255, Math.round(v))); return `rgb(${c(r)},${c(g)},${c(b)})`; };
    const name = (k) => k < 3700 ? "Cool red star, like Betelgeuse or a red dwarf" : k < 5200 ? "Orange star" : k < 6000 ? "Yellow-white, like the Sun (about 5,800 K)" : k < 7500 ? "White star" : k < 10000 ? "Blue-white, like Sirius (about 9,900 K)" : "Hot blue star, like Rigel";
    const paint = () => { const k = +s.value; sw.style.background = bb(k); $("output", root).textContent = fmt(k) + " K"; out.innerHTML = `<span class="big">${name(k)}</span><span class="sm">Hotter stars glow bluer; cooler stars glow redder. A star's colour is a thermometer you can read from light-years away.</span>`; };
    s.addEventListener("input", paint); paint();
  };

  // ---- Galaxy rotation: what we expected vs what we see ----
  W.rotation = (root) => {
    const svg = $("svg", root), out = $(".readout", root);
    const paint = (mode) => {
      svg.innerHTML = "";
      const X = (r) => 60 + r / 50 * 620, Y = (v) => 230 - v / 300 * 200;
      el("line", { x1: 60, y1: 230, x2: 690, y2: 230, class: "sm" }, svg); el("line", { x1: 60, y1: 20, x2: 60, y2: 230, class: "sm" }, svg);
      [0, 10, 20, 30, 40, 50].forEach((r) => txt(svg, X(r), 248, r + "k", { "text-anchor": "middle" }));
      [0, 100, 200, 300].forEach((v) => txt(svg, 52, Y(v) + 4, String(v), { "text-anchor": "end" }));
      txt(svg, 375, 266, "Distance from the centre (thousands of light-years)", { "text-anchor": "middle" });
      txt(svg, 64, 14, "Orbital speed (km/s)");
      const exp = [], obs = [], halo = [];
      for (let r = 0.5; r <= 50; r += 0.5) {
        const vis = 240 * Math.sqrt((1 - Math.exp(-r / 4) * (1 + r / 4)) / (r / 12)) * 0.62;
        const vh = 200 * Math.sqrt(1 - Math.atan(r / 8) / (r / 8));
        exp.push([X(r), Y(vis)]); halo.push([X(r), Y(vh)]); obs.push([X(r), Y(Math.sqrt(vis * vis + vh * vh))]);
      }
      const path = (p, cls, dash) => el("path", { d: "M" + p.map((q) => q.join(",")).join("L"), class: cls, "stroke-width": 2.5, "stroke-dasharray": dash || "" }, svg);
      path(exp, "st", "6 5");
      if (mode !== "expected") path(obs, "ac");
      if (mode === "halo") path(halo, "sm", "2 4");
      const r = rnd(3); if (mode !== "expected") for (let k = 6; k < obs.length; k += 7) el("circle", { cx: obs[k][0], cy: obs[k][1] + (r() - 0.5) * 10, r: 3.5, class: "fi" }, svg);
      out.innerHTML = { expected: `<span class="big">Expected: outer stars should slow down</span><span class="sm">Most visible mass sits near the centre, so like planets around the Sun, distant stars should orbit more slowly.</span>`, observed: `<span class="big">Observed: they don't slow down</span><span class="sm">Vera Rubin and Kent Ford measured flat curves in the 1970s. Something unseen adds gravity far from the centre.</span>`, halo: `<span class="big">Add a dark matter halo and it fits</span><span class="sm">A big, invisible cloud of mass around the galaxy (dotted line) supplies the missing pull.</span>` }[mode];
    };
    segBind($(".seg", root), (b) => paint(b.dataset.m)); paint("expected");
  };

  // ---- Cosmic web: a generated picture of filaments and voids ----
  W.web = (root) => {
    const c = $("canvas", root);
    const draw = () => {
      const { x, w, h } = fit(c, 300); const r = rnd(42);
      x.fillStyle = "#05060a"; x.fillRect(0, 0, w, h);
      const nodes = Array.from({ length: 26 }, () => [r() * w, r() * h]);
      const edges = [];
      nodes.forEach((a, i) => { nodes.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).sort((p, q) => p[0] - q[0]).slice(1, 4).forEach(([, j]) => { if (i < j) edges.push([a, nodes[j]]); }); });
      edges.forEach(([a, b]) => { for (let k = 0; k < 260; k++) { const t = r(), sp = 6 + 10 * Math.sin(t * Math.PI); const px = a[0] + (b[0] - a[0]) * t + (r() - 0.5) * sp, py = a[1] + (b[1] - a[1]) * t + (r() - 0.5) * sp; x.globalAlpha = 0.25 + r() * 0.6; x.fillStyle = r() > 0.85 ? "#bcd7ff" : "#f2efe8"; x.fillRect(px, py, 1.3, 1.3); } });
      nodes.forEach(([px, py]) => { const g = x.createRadialGradient(px, py, 0, px, py, 16); g.addColorStop(0, "rgba(255,244,220,.9)"); g.addColorStop(1, "rgba(255,244,220,0)"); x.globalAlpha = 1; x.fillStyle = g; x.beginPath(); x.arc(px, py, 16, 0, 7); x.fill(); });
      x.globalAlpha = 1;
    };
    addEventListener("resize", draw); draw();
  };

  // ---- Drake equation ----
  W.drake = (root) => {
    const ins = $$("input", root), out = $(".readout", root);
    const paint = () => {
      let n = 1;
      ins.forEach((i) => { const v = +i.value, scale = i.dataset.log ? Math.pow(10, v) : v; i.closest("label").querySelector("output").textContent = i.dataset.log ? (scale >= 1 ? fmt(scale) : scale.toPrecision(1)) : fmt(scale, scale < 1 ? 2 : 0); n *= scale; });
      out.innerHTML = `<span class="big">${n < 1 ? "Fewer than one: we may be alone in the galaxy" : "About " + fmt(n) + " civilizations we could hear from"}</span><span class="sm">Move the guesses. The first three are now measured fairly well; the last four are almost pure guesswork, which is the real lesson.</span>`;
    };
    ins.forEach((i) => i.addEventListener("input", paint)); paint();
  };

  document.addEventListener("DOMContentLoaded", () => {
    $$("[data-w]").forEach((root) => { const f = W[root.dataset.w]; if (f) try { f(root); } catch (e) { console.warn("widget", root.dataset.w, e); } });
    // depth filter: dim what is outside the chosen layer (core or rabbit holes)
    const prev = window.onFilter;
    window.onFilter = (src) => { prev && prev(src); $$("[data-depth]").forEach((e) => e.classList.toggle("dim", !!src && e.dataset.depth !== src)); };
    const s0 = new URLSearchParams(location.search).get("src") || "";
    window.onFilter(s0);
  });
})();
