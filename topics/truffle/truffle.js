// Truffle topic interactions. No network, no storage. Every control has a visible state.
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mini film: a scene whose layers (data-in="1 2 3") show on the listed frames.
  // Starts paused; Play steps every few seconds and stops at the end.
  $$('[data-film]').forEach((f) => {
    const caps = $$('.caps li', f), n = caps.length, svg = $('svg', f);
    const play = $('[data-film-play]', f), prev = $('[data-film-prev]', f), next = $('[data-film-next]', f);
    const count = $('.n', f), dots = $('.dots', f);
    if (dots) dots.innerHTML = caps.map(() => '<i></i>').join('');
    let i = 0, timer = null;
    const show = (k) => {
      i = (k + n) % n;
      $$('[data-in]', svg).forEach((el) => { el.style.opacity = el.dataset.in.split(' ').includes(String(i + 1)) ? 1 : 0; });
      caps.forEach((c, j) => j === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
      if (dots) $$('i', dots).forEach((d, j) => d.classList.toggle('on', j <= i));
      if (count) count.textContent = `${i + 1} of ${n}`;
      prev.disabled = i === 0; prev.setAttribute('aria-disabled', String(i === 0));
    };
    const stop = () => { clearInterval(timer); timer = null; play.setAttribute('aria-pressed', 'false'); play.textContent = i === n - 1 ? 'Replay' : 'Play'; };
    play.addEventListener('click', () => {
      if (timer) return stop();
      if (i === n - 1) show(0);
      play.setAttribute('aria-pressed', 'true'); play.textContent = 'Pause';
      timer = setInterval(() => { if (i >= n - 1) return stop(); show(i + 1); if (i === n - 1) stop(); }, reduce ? 5000 : 3200);
    });
    prev.addEventListener('click', () => { stop(); show(i - 1); });
    next.addEventListener('click', () => { stop(); show(i + 1 >= n ? 0 : i + 1); });
    caps.forEach((c, j) => c.addEventListener('click', () => { stop(); show(j); }));
    show(0);
  });

  // Price of a shaving: grams x the cited per-kg range for the chosen species.
  const calc = $('[data-calc]');
  if (calc) {
    const g = $('#grams', calc), gv = $('#gv', calc);
    const out = { lo: $('#lo', calc), hi: $('#hi', calc), pl: $('#pl', calc) };
    let sp = 'white';
    const eur = (x) => '€' + (x < 10 ? x.toFixed(2) : Math.round(x).toLocaleString('en'));
    const paint = () => {
      const b = $(`[data-sp="${sp}"]`, calc), lo = +b.dataset.lo, hi = +b.dataset.hi, grams = +g.value;
      gv.textContent = `${grams} g`;
      out.lo.textContent = eur(grams * lo / 1000);
      out.hi.textContent = eur(grams * hi / 1000);
      out.pl.textContent = `€${lo.toLocaleString('en')} to ${hi.toLocaleString('en')}`;
    };
    $$('[data-sp]', calc).forEach((b) => b.addEventListener('click', () => {
      sp = b.dataset.sp; $$('[data-sp]', calc).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint();
    }));
    g.addEventListener('input', paint);
    paint();
  }
})();
