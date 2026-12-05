// Builds the Universe topic pages from the content below into this folder.
// Usage (from the repo root): node topics/universe/build.mjs
// Pages are plain HTML that open straight from disk; the shared shell is loaded from ../../assets.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const S = "../../assets/shell/";

const CORE = [
  ["scale", "How big is it?", "Space is mostly empty and almost unimaginably big."],
  ["light", "Light is a time machine", "Light takes time to travel, so looking out is looking back."],
  ["big-bang", "The Big Bang", "Space has been stretching for 13.8 billion years from a hot, dense start."],
  ["gravity", "Gravity builds everything", "Gravity pulls matter together into planets, stars and galaxies."],
  ["stars", "Stars make the elements", "Stars are fusion engines that forged most of the atoms in you."],
  ["galaxies", "Galaxies and the cosmic web", "Stars live in galaxies, and galaxies trace a giant web."],
  ["dark-universe", "The dark universe", "95% of the universe is dark matter and dark energy we cannot see."]
];

const t = (id, label) => `<a class="dt" data-t="${id}" href="glossary.html?term=${id}">${label}</a>`;
const ln = (href, name) => `<a class="link" href="${href}" target="_blank" rel="noopener noreferrer">${name}</a>`;
const sources = (list) => `<details class="more src"><summary>Sources</summary><div class="body"><ul>${list.map(([h, n]) => `<li>${ln(h, n)}</li>`).join("")}</ul><p>Numbers are rounded. Checked December 2026.</p></div></details>`;
const quiz = (name, q, opts, why) => `<section class="chk q" aria-labelledby="${name}-h"><h2 id="${name}-h">Quick check</h2><fieldset data-why="${why}"><legend>${q}</legend>${opts.map(([o, ok]) => `<label><input type="radio" name="${name}"${ok ? ' data-ok="true"' : ""}> ${o}</label>`).join("")}<p class="fb" hidden></p></fieldset></section>`;
const stats = (list) => `<div class="stats">${list.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>`;
const key = (s) => `<div class="key"><div class="lbl">If you remember one thing</div><p>${s}</p></div>`;

const ICON = {
  scale: '<circle cx="20" cy="20" r="16"/><circle cx="30" cy="20" r="5"/><circle cx="34" cy="20" r="1"/>',
  light: '<circle cx="8" cy="20" r="4"/><path d="M14 20h22M30 14l6 6-6 6"/>',
  "big-bang": '<circle cx="20" cy="20" r="2"/><circle cx="20" cy="20" r="9"/><circle cx="20" cy="20" r="16" stroke-dasharray="3 3"/>',
  gravity: '<circle cx="20" cy="20" r="5"/><ellipse cx="20" cy="20" rx="16" ry="8"/>',
  stars: '<circle cx="20" cy="20" r="7"/><path d="M20 4v6M20 30v6M4 20h6M30 20h6M9 9l4 4M27 27l4 4M9 31l4-4M27 13l4-4"/>',
  galaxies: '<path d="M20 20c0-6 8-8 12-4M20 20c0 6-8 8-12 4M20 20c6 0 8 8 4 12M20 20c-6 0-8-8-4-12"/><circle cx="20" cy="20" r="2"/>',
  "dark-universe": '<circle cx="20" cy="20" r="15"/><path d="M20 5a15 15 0 0 1 0 30z" fill="currentColor" stroke="none" opacity=".25"/><path d="M20 20L20 5"/>'
};

function shell({ slug, title, body, wide }) {
  const idx = CORE.findIndex((c) => c[0] === slug);
  const navCore = CORE.map(([s, n], i) => `<a class="it${s === slug ? "" : ""}" data-keep href="${s}.html"${s === slug ? ' aria-current="page"' : ""}><span>${i + 1}. ${n}</span></a>`).join("");
  const navDeep = [["rabbit-holes", "Rabbit holes"], ["glossary", "Glossary"], ["lesson", "Test yourself"]].map(([s, n]) => `<a class="it" data-keep href="${s}.html"${s === slug ? ' aria-current="page"' : ""}>${n}</a>`).join("");
  const depth = (cls) => `<button class="it" type="button" data-src="" aria-pressed="true"><i class="mk all"></i>Everything<span class="n" data-sn="all"></span></button>
        <button class="it" type="button" data-src="core" aria-pressed="false"><i class="mk"></i>Core 20%<span class="n" data-sn="core"></span></button>
        <button class="it" type="button" data-src="deep" aria-pressed="false"><i class="mk rf"></i>Rabbit holes<span class="n" data-sn="deep"></span></button>`;
  const nav = `<div class="nav">
    <nav aria-label="Start"><a class="it" data-keep href="index.html"${slug === "index" ? ' aria-current="page"' : ""}>Start here</a></nav>
    <nav aria-labelledby="cl-${wide ? "d" : "s"}"><div class="lbl" id="cl-${wide ? "d" : "s"}">The core 20%</div>${navCore}</nav>
    <nav aria-label="Go deeper"><div class="lbl">Go deeper</div>${navDeep}</nav>
    <div><div class="lbl" id="dl-${wide ? "d" : "s"}">Glossary depth</div><div role="group" aria-labelledby="dl-${wide ? "d" : "s"}">${depth()}</div></div>
  </div>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${title} · The Universe Wiki</title>
<script src="looks.js"></script>
<script src="data.js"></script>
<script src="${S}look.js"></script>
<link rel="stylesheet" href="${S}base.css">
<link rel="stylesheet" href="universe.css">
<script src="${S}app.js"></script>
<script src="${S}tip.js" defer></script>
<script src="universe.js"></script>
</head>
<body>
<div class="app">
<aside class="side" data-al="side">
  <a class="brand" data-keep href="index.html">The Universe <span class="sl">Wiki</span></a>
  ${nav.replace(/data-src/g, "data-src")}
  <div class="ft">7 core ideas · 8 rabbit holes · offline</div>
</aside>
<div>
<div class="top">
  <div class="search">
    <label class="sr" for="q">Search terms</label>
    <input id="q" type="search" placeholder="Search terms" autocomplete="off" aria-expanded="false" aria-controls="res">
    <kbd>⌘K</kbd>
    <div id="res" class="res" role="listbox"></div>
  </div>
</div>
<div class="mhead"><span>The Universe <span class="sl">Wiki</span></span><span class="mr"><button class="icon" type="button" data-act="menu" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg></button></span></div>
<div class="scrimd"></div>
<div class="drawer" aria-label="Menu">
  <div class="brand"><a data-keep href="index.html">The Universe <span class="sl">Wiki</span></a>
    <button class="icon" type="button" data-act="menu" aria-label="Close menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
  </div>
  ${nav.replace(/cl-s|dl-s/g, (m) => m.replace("-s", "-d"))}
</div>
<main class="main">
${body}
${idx >= 0 ? `<nav class="g12" aria-label="Next and previous"><div class="nxt">${idx > 0 ? `<a data-keep href="${CORE[idx - 1][0]}.html"><span>Previous · idea ${idx}</span>${CORE[idx - 1][1]}</a>` : `<a data-keep href="index.html"><span>Back</span>Start here</a>`}${idx < CORE.length - 1 ? `<a class="r" data-keep href="${CORE[idx + 1][0]}.html"><span>Next · idea ${idx + 2} of 7</span>${CORE[idx + 1][1]}</a>` : `<a class="r" data-keep href="rabbit-holes.html"><span>You finished the core</span>Go down the rabbit holes</a>`}</div></nav>` : ""}
</main>
</div>
</div>
</body>
</html>
`;
}

function article(slug, sec, dek, mins, parts) {
  const idx = CORE.findIndex((c) => c[0] === slug);
  return shell({
    slug, title: CORE[idx][1],
    body: `<section class="hd g12">
    <div style="grid-column:1 / span 8">
      <div class="crumb"><span>Core idea ${idx + 1} of 7</span><span aria-hidden="true">/</span><span>${sec}</span><span class="tag"><i class="mk"></i>Core 20%</span><span>about ${mins} minutes</span></div>
      <h1>${CORE[idx][1]}</h1>
      <p class="dek">${dek}</p>
    </div>
    <aside class="card">
      <div class="lbl">Free lesson · about 6 minutes</div>
      <h2>Test yourself</h2>
      <p>Ten quick questions across all seven ideas, with explanations.</p>
      <a class="btn pri" data-keep href="lesson.html">Open the lesson</a>
    </aside>
  </section>
  <div class="g12">${key(CORE[idx][2])}</div>
${parts}`
  });
}

// ---------------------------------------------------------------- pages
const P = {};

P.index = shell({
  slug: "index", title: "Start here",
  body: `<section class="hero" data-w="stars" aria-label="Starfield">
    <canvas aria-hidden="true"></canvas>
    <div class="in">
      <h1>The universe, in seven ideas</h1>
      <p>Learn the 20% that explains 80% of it in about 35 minutes. Then pick a rabbit hole.</p>
      <div class="ctl"><a class="btn pri" data-keep href="scale.html">Start with idea 1</a></div>
    </div>
  </section>
  <div class="g12">
    <div class="sec-h"><h2>The core 20%</h2><p>Read in order · about 5 minutes each</p></div>
    <div class="ideas" data-depth="core">
      ${CORE.map(([s, n, k], i) => `<a class="idea" data-keep href="${s}.html"><span class="n"><span>Idea ${i + 1}</span><span>5 min</span></span><svg viewBox="0 0 40 40" aria-hidden="true">${ICON[s]}</svg><span><h3>${n}</h3><p>${k}</p></span><span class="go">Explore</span></a>`).join("")}
    </div>
    <div class="sec-h"><h2>How the ideas connect</h2><p>One chain, from the Big Bang to you</p></div>
    <div class="fig" style="grid-column:1 / -1">
      <ol class="chain">${["Big Bang", "Hydrogen and helium", "Gravity gathers gas", "Stars fuse heavier elements", "Dying stars scatter them", "New stars, planets and you"].map((x) => `<li>${x}</li>`).join("")}</ol>
      <p class="cap">All of it happens inside expanding space (idea 3), is seen through old light (idea 2), and is shaped by dark matter (idea 7).</p>
    </div>
    <div class="sec-h"><h2>The whole thing, in one paragraph</h2><p>Read it again after the seven ideas</p></div>
    <p class="para">About 13.8 billion years ago the universe was hot and dense, and space has been stretching ever since. In the first minutes it made hydrogen and helium. Gravity, helped by invisible dark matter, pulled that gas into galaxies and stars. Stars fuse light elements into heavier ones and scatter them when they die, so the carbon in you and the iron in your blood were made inside stars. Because light takes time to travel, telescopes are time machines: the farther we look, the younger the universe we see. And most of what exists, dark matter and dark energy, has never been seen directly at all.</p>
    <div class="sec-h"><h2>Rabbit holes</h2><p>For after the core · pick what grabs you</p></div>
    <div class="holes" data-depth="deep">
      ${[["black-holes", "Black holes", "Where gravity wins completely, and how we photographed one."], ["cmb", "The oldest light", "A baby picture of the universe at 380,000 years old."], ["first-galaxies", "The first galaxies", "Webb keeps finding galaxies earlier than expected."], ["exoplanets", "Other worlds", "More than 6,400 confirmed planets around other stars."], ["hubble-tension", "The Hubble tension", "Two good ways to measure expansion disagree."], ["life", "Are we alone?", "Play with the Drake equation."], ["fate", "How it ends", "Freeze, rip or something stranger."], ["inflation", "Before the Big Bang?", "Inflation, and the edge of what we know."]].map(([id, n, p]) => `<a class="hole" data-keep href="rabbit-holes.html#${id}"><span class="lbl"><i class="mk rf"></i>Rabbit hole</span><h3>${n}</h3><p>${p}</p></a>`).join("")}
    </div>
  </div>`
});

P.scale = article("scale", "Space and light", "Everyday units break down fast. Here is how to hold the sizes in your head.", 5, `
  <div class="fig" data-w="scale">
    <h2>Zoom out, one step at a time</h2>
    <div class="ctl"><label>Zoom <input type="range" min="0" max="11" value="2" step="1" aria-label="Zoom level"></label><output></output></div>
    <svg class="sv" viewBox="0 0 720 260" role="img" aria-label="The current object drawn as a large circle, with the previous step drawn to scale inside it."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <p>Space is big in a way that breaks intuition. The trick is to stop using kilometres and switch units as you go: kilometres for Earth, ${t("astronomical-unit", "astronomical units")} for the Solar System, ${t("light-year", "light-years")} for stars and galaxies.</p>
      <p>A light-year is a distance: how far light goes in a year, about 9.46 trillion km. The nearest star after the Sun is 4.24 light-years away. The ${t("milky-way", "Milky Way")} is about 100,000 light-years across. The ${t("observable-universe", "observable universe")} is about 93 billion light-years across.</p>
      <p>The second surprise is emptiness. Shrink the Sun to a grapefruit and the whole picture stays mostly nothing:</p>
    </div>
    <div class="fig" style="grid-column:1 / span 8">
      <h2>If the Sun were a 10 cm grapefruit</h2>
      <table class="tbl"><thead><tr><th>Real thing</th><th>Model</th><th>Where it would be</th></tr></thead><tbody>
        <tr><td>Earth</td><td>A 0.9 mm grain of sand</td><td>11 m away</td></tr>
        <tr><td>Neptune</td><td>A 3.5 mm peppercorn</td><td>320 m away</td></tr>
        <tr><td>Proxima Centauri</td><td>A cherry</td><td>About 2,900 km away: London to Moscow, roughly</td></tr>
      </tbody></table>
      <p class="cap">Scale factor: 10 cm for the Sun's 1.39 million km. Distances follow from the same factor.</p>
    </div>
  </div>
  <div class="g12">${stats([["4.24 ly", "to the nearest star after the Sun"], ["100,000 ly", "across the Milky Way"], ["93 billion ly", "across the observable universe"]])}</div>
  <div class="g12">${quiz("q-scale", "A light-year measures…", [["A length of time", false], ["A distance", true], ["The brightness of a star", false]], "It is the distance light travels in one year, about 9.46 trillion km.")}
  ${sources([["https://en.wikipedia.org/wiki/Light-year", "Light-year (Wikipedia)"], ["https://en.wikipedia.org/wiki/Proxima_Centauri", "Proxima Centauri (Wikipedia)"], ["https://en.wikipedia.org/wiki/Milky_Way", "Milky Way (Wikipedia)"], ["https://en.wikipedia.org/wiki/Laniakea_Supercluster", "Laniakea Supercluster (Wikipedia)"], ["https://en.wikipedia.org/wiki/Observable_universe", "Observable universe (Wikipedia)"]])}</div>`);

P.light = article("light", "Space and light", "Every time you look up, you see the past. The farther away, the older the view.", 5, `
  <div class="fig" data-w="light">
    <h2>How old is the light you are seeing?</h2>
    <div class="seg" role="group" aria-label="Pick an object">
      <button type="button" data-k="moon" aria-pressed="false">Moon</button><button type="button" data-k="sun" aria-pressed="true">Sun</button><button type="button" data-k="neptune" aria-pressed="false">Neptune</button><button type="button" data-k="proxima" aria-pressed="false">Nearest star</button><button type="button" data-k="center" aria-pressed="false">Galaxy centre</button><button type="button" data-k="andromeda" aria-pressed="false">Andromeda</button><button type="button" data-k="udf" aria-pressed="false">Faintest galaxies</button><button type="button" data-k="cmb" aria-pressed="false">Oldest light</button>
    </div>
    <svg class="sv" viewBox="0 0 720 76" role="img" aria-label="A logarithmic timeline from one second to 13.8 billion years, with the chosen object marked."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <p>Light is fast, about ${t("speed-of-light", "299,792 km per second")}, but not infinitely fast. Sunlight takes about 8 minutes to reach you, so you always see the Sun as it was 8 minutes ago. That delay is the ${t("lookback-time", "lookback time")}.</p>
      <p>This turns telescopes into time machines. To see the young universe, astronomers simply look very far away. The farthest light of all is the ${t("cmb", "cosmic microwave background")}, released when the universe was about 380,000 years old.</p>
      <p>Light from far galaxies also arrives stretched. Space expands while the light travels, pulling its waves longer and redder. That ${t("redshift", "redshift")} is how we measure both distance and the expansion itself, which is the next idea.</p>
      <p>There is a horizon. Light from beyond a certain distance has not had time to reach us yet. That sets the edge of the ${t("observable-universe", "observable universe")}, not the edge of the universe.</p>
    </div>
  </div>
  <div class="g12">${stats([["8 min 19 s", "for sunlight to reach Earth"], ["2.5 million yrs", "for light from Andromeda"], ["13.8 billion yrs", "for the oldest light we can see"]])}</div>
  <div class="g12">${quiz("q-light", "A star 500 light-years away explodes today. When could we see it?", [["Right away", false], ["In about 500 years", true], ["Never", false]], "Its light needs 500 years to cross the gap. Equally, a star we see now may already be gone.")}
  ${sources([["https://en.wikipedia.org/wiki/Speed_of_light", "Speed of light (Wikipedia)"], ["https://en.wikipedia.org/wiki/Andromeda_Galaxy", "Andromeda Galaxy (Wikipedia)"], ["https://en.wikipedia.org/wiki/Galactic_Center", "Galactic Center (Wikipedia)"], ["https://en.wikipedia.org/wiki/Hubble_Ultra-Deep_Field", "Hubble Ultra-Deep Field (Wikipedia)"], ["https://en.wikipedia.org/wiki/Cosmic_microwave_background", "Cosmic microwave background (Wikipedia)"]])}</div>`);

P["big-bang"] = article("big-bang", "Origins", "Not an explosion in space, but space itself stretching from a hot, dense start.", 6, `
  <div class="fig" data-w="expand">
    <h2>Stretch space and watch</h2>
    <div class="ctl"><button class="btn sec" type="button" data-play aria-pressed="false">Play</button>
      <div class="seg" role="group" aria-label="Choose your home galaxy"><button type="button" data-h="0" aria-pressed="true">Home: galaxy A</button><button type="button" data-h="17" aria-pressed="false">Home: galaxy B</button><button type="button" data-h="41" aria-pressed="false">Home: galaxy C</button></div></div>
    <canvas aria-label="Dots spreading apart as space stretches. Every dot sees all others moving away, with farther ones moving faster."></canvas>
    <p class="cap"><b>Switch homes.</b> From every galaxy, all the others rush away, and the far ones rush fastest. There is no centre: that is what uniform expansion looks like.</p>
  </div>
  <div class="g12">
    <div class="prose">
      <p>In the 1920s, Edwin Hubble and others found that distant galaxies are ${t("redshift", "redshifted")}, and the farther away they are, the faster they recede. Run the film backwards and everything was once packed together, hot and dense. That starting state is the ${t("big-bang", "Big Bang")}.</p>
      <p>It was not a bomb going off at one spot. ${t("expansion", "Space itself")} stretches everywhere at once, carrying galaxies apart like raisins in rising dough. Galaxies held together by gravity, like ours, do not expand.</p>
    </div>
  </div>
  <div class="fig" data-w="hubble">
    <h2>Hubble's law: speed grows with distance</h2>
    <div class="ctl"><label>Expansion rate H₀ <input type="range" min="50" max="90" value="70" step="1" aria-label="Hubble constant"></label><output></output></div>
    <svg class="sv" viewBox="0 0 720 272" role="img" aria-label="Scatter plot of galaxy speed against distance with a straight line whose slope is the Hubble constant."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <p>The slope of that line is the ${t("hubble-constant", "Hubble constant")}. Turn it into a time and you get a rough age for the universe. The precise figure, from the Planck satellite's map of the ${t("cmb", "microwave background")}, is 13.787 billion years, give or take 20 million.</p>
      <p>Three pieces of evidence make the Big Bang the accepted picture: galaxies receding, the microwave background glowing from every direction, and the amounts of hydrogen and helium matching what the first three minutes should have made.</p>
      <h2>The whole history, in one calendar year</h2>
    </div>
  </div>
  <div class="fig" data-w="calendar">
    <div class="seg" role="group" aria-label="Pick an event"></div>
    <svg class="sv" viewBox="0 0 720 84" role="img" aria-label="Twelve months standing for 13.8 billion years, with events marked."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">${stats([["13.8 billion yrs", "age of the universe (Planck 2018)"], ["380,000 yrs", "when the oldest light was released"], ["~3 minutes", "to make the first hydrogen and helium nuclei"]])}</div>
  <div class="g12">${quiz("q-bb", "Where did the Big Bang happen?", [["At a point near the centre of the universe", false], ["Everywhere at once", true], ["Near the Milky Way", false]], "Space itself expanded everywhere. Every place in the universe today was part of that hot, dense start.")}
  ${sources([["https://arxiv.org/abs/1807.06209", "Planck 2018 results VI: cosmological parameters"], ["https://en.wikipedia.org/wiki/Hubble%27s_law", "Hubble's law (Wikipedia)"], ["https://en.wikipedia.org/wiki/Big_Bang_nucleosynthesis", "Big Bang nucleosynthesis (Wikipedia)"], ["https://en.wikipedia.org/wiki/Cosmic_Calendar", "Cosmic Calendar (Wikipedia)"], ["https://www.stsci.edu/contents/news-releases/2026/news-2026-107", "STScI: Webb's most distant galaxy, January 2026"]])}</div>`);

P.gravity = article("gravity", "Gravity", "The weakest force, and the one that builds every structure in the sky.", 5, `
  <div class="fig" data-w="cannon">
    <h2>Newton's cannon: fall, orbit or escape</h2>
    <div class="ctl"><label>Launch speed <input type="range" min="5" max="12" value="7.8" step="0.1" aria-label="Launch speed in kilometres per second"></label><output></output><button class="btn pri" type="button" data-go aria-controls="cannon-out">Fire</button></div>
    <canvas aria-label="Earth with a cannon on a high mountain; the ball's path is drawn after firing."></canvas>
    <div class="readout" id="cannon-out" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <p>Newton's insight: the force that drops an apple also holds the Moon. An ${t("orbit", "orbit")} is just falling while moving sideways so fast that the ground curves away beneath you. Throw hard enough, about 11.2 km per second from Earth, and you reach ${t("escape-velocity", "escape velocity")}.</p>
      <p>${t("gravity", "Gravity")} is by far the weakest of the forces, but it only attracts and it reaches across any distance. Over millions of years it pulls thin clouds of gas into stars, stars into galaxies, and galaxies into clusters.</p>
      <p>Einstein refined the picture with ${t("general-relativity", "general relativity")}: mass curves spacetime, and objects follow the curves. That predicts light bending around galaxies (${t("gravitational-lensing", "gravitational lensing")}) and regions where nothing escapes: ${t("black-hole", "black holes")}. Your phone's GPS has to correct for it every day.</p>
    </div>
  </div>
  <div class="g12">${stats([["7.8 km/s", "to orbit just above the air"], ["11.2 km/s", "to escape Earth for good"], ["1/distance²", "how gravity weakens: twice as far, a quarter the pull"]])}</div>
  <div class="g12">${quiz("q-grav", "Astronauts float on the space station because…", [["There is no gravity up there", false], ["They are falling around Earth together with the station", true], ["The station has a gravity shield", false]], "At that height gravity is still about 90% as strong as on the ground. Everything aboard falls together, so it feels weightless.")}
  ${sources([["https://en.wikipedia.org/wiki/Newton%27s_cannonball", "Newton's cannonball (Wikipedia)"], ["https://en.wikipedia.org/wiki/Escape_velocity", "Escape velocity (Wikipedia)"], ["https://en.wikipedia.org/wiki/General_relativity", "General relativity (Wikipedia)"], ["https://en.wikipedia.org/wiki/Gravitational_lens", "Gravitational lens (Wikipedia)"]])}</div>`);

P.stars = article("stars", "Stars", "Every star is a fusion reactor, and its mass decides its whole life story.", 6, `
  <div class="fig" data-w="starlife">
    <h2>A star's life depends on its mass</h2>
    <div class="seg" role="group" aria-label="Pick a star's mass"><button type="button" data-m="0.2" aria-pressed="false">0.2 Suns</button><button type="button" data-m="1" aria-pressed="true">1 Sun</button><button type="button" data-m="10" aria-pressed="false">10 Suns</button><button type="button" data-m="30" aria-pressed="false">30 Suns</button></div>
    <svg class="sv" viewBox="0 0 720 170" role="img" aria-label="Stages in the life of a star of the chosen mass, left to right."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <p>A star is a ball of gas squeezed by its own gravity until its core is hot enough, about 15 million °C in the Sun, for ${t("fusion", "nuclear fusion")}. Hydrogen fuses into helium and a little mass turns into a lot of energy: the Sun converts about 4 million tonnes of mass into sunlight every second.</p>
      <p>Most of a star's life is the calm ${t("main-sequence", "main sequence")}. Then the fuel runs low. Sun-like stars swell into ${t("red-giant", "red giants")} and leave a ${t("white-dwarf", "white dwarf")}. Stars above about 8 Suns end in a ${t("supernova", "supernova")}, leaving a ${t("neutron-star", "neutron star")} or a ${t("black-hole", "black hole")}.</p>
    </div>
  </div>
  <div class="fig" data-w="temp">
    <h2>A star's colour is its temperature</h2>
    <div class="ctl"><label>Surface temperature <input type="range" min="2500" max="25000" value="5800" step="100" aria-label="Surface temperature in kelvin"></label><output></output></div>
    <div data-swatch style="height:64px;border-radius:4px;border:1px solid var(--rule)" aria-hidden="true"></div>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <h2>You are made of star stuff</h2>
      <p>The Big Bang made almost only hydrogen and helium. Nearly everything heavier came later through ${t("nucleosynthesis", "nucleosynthesis")}: carbon, nitrogen and oxygen in stars, much of the iron in supernovae, and gold and platinum largely in collisions of neutron stars, like the one seen in 2017. By mass, roughly 90% of your body is elements forged in stars; most of the rest is hydrogen from the Big Bang.</p>
    </div>
  </div>
  <div class="g12">${stats([["~10 billion yrs", "the Sun's total lifetime; it is about halfway"], ["15 million °C", "the Sun's core"], ["~90%", "of your body mass was made in stars"]])}</div>
  <div class="g12">${quiz("q-stars", "Which star lives longest?", [["A star 30 times the Sun's mass", false], ["The Sun", false], ["A red dwarf a fifth of the Sun's mass", true]], "Small stars burn their fuel slowly. A red dwarf can last trillions of years; a 30-Sun star only a few million.")}
  ${sources([["https://en.wikipedia.org/wiki/Stellar_evolution", "Stellar evolution (Wikipedia)"], ["https://en.wikipedia.org/wiki/Sun", "Sun (Wikipedia)"], ["https://en.wikipedia.org/wiki/Nucleosynthesis", "Nucleosynthesis (Wikipedia)"], ["https://en.wikipedia.org/wiki/GW170817", "GW170817 neutron star merger (Wikipedia)"], ["https://en.wikipedia.org/wiki/Composition_of_the_human_body", "Composition of the human body (Wikipedia)"]])}</div>`);

P.galaxies = article("galaxies", "Galaxies", "Stars gather into galaxies, and galaxies gather into a web that spans the universe.", 5, `
  <div class="fig">
    <h2>Three basic shapes</h2>
    <svg class="sv" viewBox="0 0 720 170" role="img" aria-labelledby="gt">
      <title id="gt">Spiral galaxies have arms in a flat disk; elliptical galaxies are smooth, round or oval; irregular galaxies have no clear shape.</title>
      <g transform="translate(120 78)">${[0, 1, 2, 3].map((k) => `<path d="M0 0 C 30 -10, 50 20, 30 50" transform="rotate(${k * 90})" class="st" stroke-width="2"/>`).join("")}<ellipse rx="10" ry="10" class="fi" opacity=".8"/></g>
      <ellipse cx="360" cy="78" rx="64" ry="44" class="st" stroke-width="1.5"/><ellipse cx="360" cy="78" rx="38" ry="26" class="sm" stroke-width="1.5"/><ellipse cx="360" cy="78" rx="14" ry="10" class="fi" opacity=".8"/>
      <path d="M560 50c20-20 60-10 70 12s-10 50-40 46-50 0-46-22 4-26 16-36z" class="st" stroke-width="1.5"/><circle cx="585" cy="70" r="4" class="fi"/><circle cx="610" cy="88" r="3" class="fi"/><circle cx="570" cy="92" r="2.5" class="fi"/>
      <text x="120" y="160" text-anchor="middle" class="ink">Spiral (like ours)</text><text x="360" y="160" text-anchor="middle" class="ink">Elliptical</text><text x="600" y="160" text-anchor="middle" class="ink">Irregular</text>
    </svg>
  </div>
  <div class="g12">
    <div class="prose">
      <p>A ${t("galaxy", "galaxy")} is a city of stars, gas, dust and dark matter held together by gravity. Ours, the ${t("milky-way", "Milky Way")}, is a barred spiral about 100,000 light-years across with 100 to 400 billion stars. The Sun sits about 26,000 light-years from the centre and takes roughly 230 million years to go around once.</p>
      <p>At the centre sits ${t("sgr-a", "Sagittarius A*")}, a black hole about 4 million times the Sun's mass. Most big galaxies have one.</p>
      <p>Our nearest big neighbour, ${t("andromeda", "Andromeda")}, is 2.5 million light-years away and approaching. A collision in about 4.5 billion years used to be the textbook answer; a 2025 study using newer data put the odds of a merger in the next 10 billion years at only about 50%.</p>
      <p>Zoom out further and galaxies are not scattered evenly. They line up along filaments around enormous empty voids: the ${t("cosmic-web", "cosmic web")}, sculpted by gravity and ${t("dark-matter", "dark matter")}.</p>
    </div>
  </div>
  <div class="fig" data-w="web">
    <h2>The cosmic web (illustration)</h2>
    <canvas aria-label="Generated illustration: bright knots of galaxies joined by thin filaments, with dark voids between them."></canvas>
    <p class="cap">A generated picture, not a photo. Real maps from galaxy surveys show the same pattern: dense clusters at the knots, galaxies along the strands, and voids hundreds of millions of light-years wide.</p>
  </div>
  <div class="g12">${stats([["100–400 billion", "stars in the Milky Way"], ["230 million yrs", "for the Sun to orbit the galaxy once"], ["Hundreds of billions to 2 trillion", "galaxies in the observable universe; estimates disagree"]])}</div>
  <div class="g12">${quiz("q-gal", "On the largest scales, galaxies are arranged…", [["Evenly, like sand spread on a table", false], ["In filaments and walls around huge voids", true], ["In one giant spiral", false]], "Gravity amplified tiny early differences in density into a web of filaments, clusters and voids.")}
  ${sources([["https://en.wikipedia.org/wiki/Milky_Way", "Milky Way (Wikipedia)"], ["https://eventhorizontelescope.org/blog/astronomers-reveal-first-image-black-hole-heart-our-galaxy", "Event Horizon Telescope: first image of Sgr A*"], ["https://en.wikipedia.org/wiki/Andromeda%E2%80%93Milky_Way_collision", "Andromeda–Milky Way collision (Wikipedia)"], ["https://en.wikipedia.org/wiki/Observable_universe", "Observable universe: galaxy count estimates (Wikipedia)"], ["https://en.wikipedia.org/wiki/Galaxy_filament", "Galaxy filament (Wikipedia)"]])}</div>`);

P["dark-universe"] = article("dark-universe", "Dark universe", "Everything we have ever seen with a telescope is about 5% of what is out there.", 6, `
  <div class="fig">
    <h2>What the universe is made of</h2>
    <svg class="sv" viewBox="0 0 720 220" role="img" aria-labelledby="pie-t">
      <title id="pie-t">Energy budget of the universe: about 68% dark energy, 27% dark matter, 5% ordinary matter.</title>
      ${(() => { const seg = [[0.68, "ac", "Dark energy · 68%", "Speeds up the expansion"], [0.27, "st", "Dark matter · 27%", "Unseen mass that pulls"], [0.05, "fi", "Ordinary matter · 5%", "Every atom: stars, gas, planets, you"]]; let a = -Math.PI / 2, out = ""; seg.forEach(([f, c, l, d], i) => { const b = a + f * 2 * Math.PI, R = 90, r = 56, cx = 120, cy = 110; const p = (ang, rad) => `${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`; const big = f > 0.5 ? 1 : 0; out += `<path d="M${p(a, R)} A${R} ${R} 0 ${big} 1 ${p(b, R)} L${p(b, r)} A${r} ${r} 0 ${big} 0 ${p(a, r)} Z" class="${c === "fi" ? "fi" : c === "ac" ? "acf" : "sm"}" ${c === "st" ? 'style="fill:var(--sel);stroke:var(--ink)"' : ""} stroke-width="1"/>`; out += `<rect x="290" y="${46 + i * 52}" width="14" height="14" class="${c === "fi" ? "fi" : c === "ac" ? "acf" : ""}" ${c === "st" ? 'style="fill:var(--sel);stroke:var(--ink)"' : ""}/><text x="314" y="${58 + i * 52}" font-size="16" class="ink">${l}</text><text x="314" y="${78 + i * 52}">${d}</text>`; a = b; }); return out; })()}
    </svg>
    <p class="cap">From the Planck satellite's 2018 results. "Energy budget" counts matter and energy together, using E = mc².</p>
  </div>
  <div class="g12">
    <div class="prose">
      <h2>Dark matter: the missing pull</h2>
      <p>Stars at the edges of galaxies orbit far too fast for the gravity of the matter we can see. Galaxy clusters bend background light (${t("gravitational-lensing", "lensing")}) as if they held several times more mass than is visible. The answer that fits all of it is ${t("dark-matter", "dark matter")}: something with mass that neither shines nor absorbs light.</p>
    </div>
  </div>
  <div class="fig" data-w="rotation">
    <h2>The evidence in one graph</h2>
    <div class="seg" role="group" aria-label="Choose what to show"><button type="button" data-m="expected" aria-pressed="true">What we expected</button><button type="button" data-m="observed" aria-pressed="false">What we measured</button><button type="button" data-m="halo" aria-pressed="false">Add dark matter</button></div>
    <div class="legend"><span><i class="d"></i>Visible matter only</span><span><i class="a"></i>Measured speeds</span></div>
    <svg class="sv" viewBox="0 0 720 272" role="img" aria-label="Galaxy rotation curve: speed against distance from the centre, comparing visible matter alone with measurements."></svg>
    <div class="readout" aria-live="polite"></div>
  </div>
  <div class="g12">
    <div class="prose">
      <h2>Dark energy: the speeding up</h2>
      <p>In 1998, two teams measuring distant exploding stars expected to find the expansion slowing down. It is speeding up instead, a discovery that won the 2011 Nobel Prize in Physics. Whatever drives it is called ${t("dark-energy", "dark energy")}.</p>
      <p>The simplest idea is that empty space itself carries a constant energy. But in 2025 the DESI survey's 3D map of millions of galaxies hinted that dark energy may be weakening over time. It is not yet certain, and it is one of the biggest open questions in physics.</p>
    </div>
  </div>
  <div class="g12">${stats([["5%", "ordinary matter: everything we have ever seen"], ["27%", "dark matter, still undetected in any lab"], ["68%", "dark energy, discovered in 1998"]])}</div>
  <div class="g12">${quiz("q-dark", "The main evidence for dark matter is that…", [["We can see it glowing in telescopes", false], ["Stars and light move as if extra unseen mass is pulling on them", true], ["The universe's expansion is speeding up", false]], "Dark matter is inferred from its gravity. The speeding up of expansion is the evidence for dark energy, a different thing.")}
  ${sources([["https://arxiv.org/abs/1807.06209", "Planck 2018 results VI: cosmological parameters"], ["https://en.wikipedia.org/wiki/Galaxy_rotation_curve", "Galaxy rotation curve (Wikipedia)"], ["https://en.wikipedia.org/wiki/Bullet_Cluster", "Bullet Cluster (Wikipedia)"], ["https://www.nobelprize.org/prizes/physics/2011/summary/", "Nobel Prize in Physics 2011"], ["https://newscenter.lbl.gov/2025/03/19/new-desi-results-strengthen-hints-that-dark-energy-may-evolve/", "Berkeley Lab: DESI hints that dark energy may evolve (2025)"]])}</div>`);

const hole = (id, name, why, prose, fig, src) => `<section class="rh" id="${id}" data-depth="deep">
    <div class="crumb"><span class="tag"><i class="mk rf"></i>Rabbit hole</span></div>
    <h2>${name}</h2><p class="why">${why}</p>
    ${fig || ""}
    <div class="g12"><div class="prose">${prose}</div>${src ? sources(src) : ""}</div>
  </section>`;

P["rabbit-holes"] = shell({
  slug: "rabbit-holes", title: "Rabbit holes",
  body: `<section class="hd g12"><div style="grid-column:1 / span 8">
    <div class="crumb"><span>Go deeper</span><span aria-hidden="true">/</span><span class="tag"><i class="mk rf"></i>Rabbit holes</span></div>
    <h1>Rabbit holes</h1>
    <p class="dek">Eight places where the seven core ideas lead somewhere strange. Read any, in any order.</p>
  </div></section>
  ${hole("black-holes", "Black holes", "Where gravity wins completely.", `<p>Squeeze enough mass into a small enough space and the ${t("escape-velocity", "escape velocity")} exceeds the speed of light. That boundary is the event horizon of a ${t("black-hole", "black hole")}. Stellar black holes form when the biggest stars collapse; supermassive ones, millions to billions of Suns, sit in galaxy centres.</p><p>In 2015, LIGO first detected gravitational waves, ripples in spacetime from two black holes merging. In 2019 the Event Horizon Telescope released the first image of a black hole's shadow, in galaxy M87, and in 2022 an image of our own ${t("sgr-a", "Sagittarius A*")}.</p>`, "", [["https://en.wikipedia.org/wiki/First_observation_of_gravitational_waves", "First observation of gravitational waves (Wikipedia)"], ["https://eventhorizontelescope.org/blog/astronomers-reveal-first-image-black-hole-heart-our-galaxy", "Event Horizon Telescope: Sgr A* image"]])}
  ${hole("cmb", "The oldest light", "A baby picture of the universe.", `<p>For its first 380,000 years the universe was a glowing fog: light kept bouncing off free electrons. When it cooled enough for atoms to form (${t("recombination", "recombination")}), the light flew free. Stretched by expansion ever since, it now reaches us as microwaves at 2.7 degrees above absolute zero: the ${t("cmb", "cosmic microwave background")}.</p><p>Its tiny ripples, about 1 part in 100,000, are the seeds of every galaxy. Mapping them is how the Planck satellite measured the universe's age and ingredients.</p>`, "", [["https://en.wikipedia.org/wiki/Cosmic_microwave_background", "Cosmic microwave background (Wikipedia)"], ["https://arxiv.org/abs/1807.06209", "Planck 2018 results VI"]])}
  ${hole("first-galaxies", "The first galaxies", "Webb keeps finding galaxies earlier than expected.", `<p>The James Webb Space Telescope sees in infrared, which lets it catch the most ${t("redshift", "redshifted")} light from the earliest galaxies. As of a January 2026 NASA release, the record holder is MoM-z14, seen just 280 million years after the Big Bang.</p><p>The surprise is how many bright, early galaxies Webb finds. Either stars formed faster than models predicted, or something about early galaxies is different. This is an active puzzle, not settled science.</p>`, "", [["https://www.stsci.edu/contents/news-releases/2026/news-2026-107", "STScI: NASA Webb pushes boundaries of observable universe (January 2026)"]])}
  ${hole("exoplanets", "Other worlds", "Most stars have planets.", `<p>The first ${t("exoplanet", "exoplanet")} around a Sun-like star was found in 1995. As of December 3, 2026, NASA's Exoplanet Archive lists 6,476 confirmed planets. Most are found by the tiny dip in starlight as a planet crosses its star, or by the star's wobble as the planet tugs it.</p><p>Many systems look nothing like ours: hot Jupiters hugging their stars, "super-Earths" with no Solar System equivalent. Webb can now sniff some of their atmospheres.</p>`, "", [["https://exoplanetarchive.ipac.caltech.edu/docs/exonews_archive.html", "NASA Exoplanet Archive news"]])}
  ${hole("hubble-tension", "The Hubble tension", "Two good measurements, two different answers.", `<p>Measure today's expansion rate from nearby stars and supernovae and you get about 73 km/s per megaparsec; a 2026 community analysis, the H0 Distance Network, reports 73.50 ± 0.81. Predict it from the early universe, using the microwave background and the standard model, and you get about 67.4.</p><p>The gap is now 5 to 7 standard deviations, too big to wave away as luck. Either something is wrong with the measurements, or the standard model of cosmology is missing a piece, perhaps to do with ${t("dark-energy", "dark energy")}.</p>`, `<div class="fig"><h2>Two answers that should agree</h2>
      <svg class="sv" viewBox="0 0 720 150" role="img" aria-labelledby="ht-t"><title id="ht-t">Early-universe prediction 67.4 plus or minus 0.5 and local measurement 73.5 plus or minus 0.8 km/s per megaparsec; the error bars do not overlap.</title>
      ${(() => { const X = (v) => 60 + (v - 64) / 12 * 600; let o = `<line x1="60" y1="120" x2="660" y2="120" class="sm"/>`; [64, 66, 68, 70, 72, 74, 76].forEach((v) => { o += `<line x1="${X(v)}" y1="116" x2="${X(v)}" y2="124" class="sm"/><text x="${X(v)}" y="140" text-anchor="middle">${v}</text>`; }); [["Early universe (Planck)", 67.4, 0.5, 40, "st"], ["Nearby distances (H0DN)", 73.5, 0.81, 84, "ac"]].forEach(([n, v, e, y, c]) => { o += `<line x1="${X(v - e)}" y1="${y}" x2="${X(v + e)}" y2="${y}" class="${c}" stroke-width="3"/><circle cx="${X(v)}" cy="${y}" r="6" class="${c === "ac" ? "acf" : "fi"}"/><text x="${X(v)}" y="${y - 12}" text-anchor="middle" class="ink">${n}: ${v} ± ${e}</text>`; }); return o; })()}
      </svg><p class="cap">Hubble constant in km/s per megaparsec, with one-sigma error bars.</p></div>`, [["https://icc.ub.edu/news/a-global-collaboration-reaches-1-precision-local-expansion-rate-universe", "ICCUB: H0DN collaboration reaches 1% precision (2026)"], ["https://arxiv.org/abs/1807.06209", "Planck 2018 results VI"]])}
  ${hole("life", "Are we alone?", "Organise the guesses and see what follows.", `<p>In 1961 Frank Drake wrote down a chain of factors whose product estimates how many civilizations in our galaxy we could detect: the ${t("drake-equation", "Drake equation")}. Thanks to exoplanet surveys we now know the early factors fairly well. The later ones, how often life starts, becomes intelligent, and how long it broadcasts, are still unknown.</p>`, `<div class="fig" data-w="drake"><h2>Try your own guesses</h2>
      <div class="ctl"><label>New stars per year <input type="range" min="0.5" max="5" step="0.5" value="1.5"><output></output></label></div>
      <div class="ctl"><label>Fraction with planets <input type="range" min="0.1" max="1" step="0.05" value="1"><output></output></label></div>
      <div class="ctl"><label>Habitable planets per system <input type="range" min="0.01" max="1" step="0.01" value="0.2"><output></output></label></div>
      <div class="ctl"><label>Fraction where life starts <input type="range" min="-6" max="0" step="0.5" value="-1" data-log="1"><output></output></label></div>
      <div class="ctl"><label>Fraction that gets intelligent <input type="range" min="-6" max="0" step="0.5" value="-2" data-log="1"><output></output></label></div>
      <div class="ctl"><label>Fraction that broadcasts <input type="range" min="-3" max="0" step="0.25" value="-1" data-log="1"><output></output></label></div>
      <div class="ctl"><label>Years they keep broadcasting <input type="range" min="2" max="8" step="0.5" value="4" data-log="1"><output></output></label></div>
      <div class="readout" aria-live="polite"></div></div>`, [["https://en.wikipedia.org/wiki/Drake_equation", "Drake equation (Wikipedia)"]])}
  ${hole("fate", "How it ends", "It depends on dark energy.", `<p>If ${t("dark-energy", "dark energy")} stays constant, expansion keeps accelerating. Galaxies beyond our local group slip out of view, stars burn out over trillions of years, and the universe slowly goes cold and dark: the "heat death". If dark energy grows, it could eventually tear things apart (a "Big Rip"); if it fades or reverses, expansion could stall or even reverse.</p><p>The 2025 DESI hint that dark energy may be weakening is why this question has suddenly become live again. See the ${t("fate", "fate of the universe")}.</p>`, "", [["https://en.wikipedia.org/wiki/Ultimate_fate_of_the_universe", "Ultimate fate of the universe (Wikipedia)"]])}
  ${hole("inflation", "Before the Big Bang?", "The edge of what we know.", `<p>The microwave background is almost perfectly even in every direction, even between regions that should never have been in contact. ${t("inflation", "Inflation")}, proposed in 1980, solves this with a burst of extreme expansion in the first tiny fraction of a second. It also explains where the seeds of galaxies came from.</p><p>Inflation fits the data well but is not confirmed; a predicted signal in the microwave background's polarisation has not yet been found. What, if anything, came "before" is beyond current physics.</p>`, "", [["https://en.wikipedia.org/wiki/Inflation_(cosmology)", "Inflation (Wikipedia)"]])}
  <div class="g12"><div class="nxt"><a data-keep href="index.html"><span>Back</span>Start here</a><a class="r" data-keep href="lesson.html"><span>Ready?</span>Test yourself</a></div></div>`
});

// ---- lesson: ten questions across the seven ideas (plain page; app.js gives feedback) ----
const LQ = [
  ["scale", "A light-year measures…", [["Time", 0], ["Distance", 1], ["Brightness", 0]], "It is the distance light travels in a year, about 9.46 trillion km."],
  ["scale", "If the Sun were a 10 cm grapefruit, the nearest star would be about…", [["11 metres away", 0], ["3 km away", 0], ["2,900 km away", 1]], "Earth would be 11 m away; Proxima Centauri roughly the distance from London to Moscow. Space is mostly empty."],
  ["light", "You see the Sun as it was about…", [["Right now", 0], ["8 minutes ago", 1], ["8 years ago", 0]], "Sunlight takes about 8 minutes 19 seconds to reach Earth."],
  ["light", "Why do astronomers look far away to study the young universe?", [["Far galaxies are younger", 0], ["Their light left long ago, so we see them as they were", 1], ["Telescopes run backwards in time", 0]], "Lookback time: light from 13 billion light-years away left 13 billion years ago."],
  ["big-bang", "The Big Bang is best described as…", [["An explosion at one point in space", 0], ["Space itself stretching from a hot, dense state", 1], ["The birth of the Sun", 0]], "It happened everywhere at once. There is no centre."],
  ["big-bang", "Farther galaxies recede…", [["Slower", 0], ["At the same speed", 0], ["Faster", 1]], "Hubble's law: recession speed grows with distance."],
  ["gravity", "Astronauts on the space station float because…", [["There is no gravity in orbit", 0], ["They are in free fall around Earth", 1], ["Air pressure holds them up", 0]], "Gravity there is still about 90% of surface gravity; everything falls together."],
  ["stars", "The iron in your blood was made mostly…", [["In the Big Bang", 0], ["Inside stars and supernovae", 1], ["In Earth's core", 0]], "The Big Bang made almost only hydrogen and helium. Heavier elements were forged in stars."],
  ["galaxies", "The Milky Way is about…", [["100 light-years across", 0], ["100,000 light-years across", 1], ["100 billion light-years across", 0]], "About 100,000 light-years, with 100 to 400 billion stars."],
  ["dark-universe", "What fraction of the universe is ordinary matter?", [["About 5%", 1], ["About 27%", 0], ["About 68%", 0]], "About 5% ordinary matter, 27% dark matter and 68% dark energy (Planck 2018)."]
];
const LS = "../../assets/";
P.lesson = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>Test yourself · The Universe Wiki</title>
<script src="looks.js"></script>
<script src="data.js"></script>
<script src="${LS}shell/look.js"></script>
<link rel="stylesheet" href="${LS}shell/base.css">
<link rel="stylesheet" href="${LS}learning/lesson.css">
<link rel="stylesheet" href="universe.css">
<script src="${LS}shell/app.js"></script>
<script src="lesson.js"></script>
</head>
<body>
<header class="lhead">
  <a class="bd" data-keep href="index.html">The Universe <span>Lessons</span></a>
  <div class="r"><a class="back" data-keep href="index.html"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>Back to the wiki</a></div>
</header>
<main class="lesson-page">
  <header class="lesson-intro">
    <p class="lbl">Free lesson · about 6 minutes</p>
    <p class="lesson-note lesson-free">This first lesson is free. More lessons on this topic will need a paid plan, coming soon.</p>
    <h1>Test yourself</h1>
    <p>Ten questions, one or two per core idea. Each answer explains itself. Nothing is saved or sent.</p>
  </header>
  <p class="lesson-status" role="status" aria-live="polite" id="score">0 of 10 answered</p>
  <section class="q" aria-label="Questions">
    ${LQ.map(([a, q, o, why], i) => `<fieldset data-why="${why}" style="margin-top:32px"><legend>${i + 1}. ${q}</legend>${o.map(([x, ok]) => `<label><input type="radio" name="l${i}"${ok ? ' data-ok="true"' : ""}> ${x}</label>`).join("")}<p class="fb" hidden></p><p class="lesson-note">Review: <a class="link" data-keep href="${a}.html">${CORE.find((c) => c[0] === a)[1]}</a></p></fieldset>`).join("\n    ")}
  </section>
  <section style="margin-top:48px">
    <h2 style="font-size:20px">Recap</h2>
    <p style="margin-top:8px;color:var(--body)">Space is huge and mostly empty. Light takes time, so we see the past. Space has been stretching for 13.8 billion years. Gravity builds structure. Stars forge the elements. Galaxies trace a cosmic web. And 95% of the universe is dark matter and dark energy.</p>
    <p class="lesson-note" style="margin-top:8px">Sources are listed on each idea's page. This offline page does not check for updates.</p>
  </section>
</main>
<footer class="foot">
  <span>Want a full course on this? <a class="link" href="https://sunnypatneedi.com/prompts?src=wiki-this#wiki-this">Join the list</a></span>
  <span>This file sends nothing. Full courses are not live.</span>
</footer>
</body>
</html>
`;

// ---- glossary: the pinned map from ../../assets/glossary, same data ----
const G = "../../assets/glossary/";
const chips = (cls) => `<button class="${cls}" type="button" data-src="" aria-pressed="true">Everything</button>
        <button class="${cls}" type="button" data-src="core" aria-pressed="false">Core 20%</button>
        <button class="${cls}" type="button" data-src="deep" aria-pressed="false">Rabbit holes</button>`;
const SND = `<svg class="on" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6.5h3l3.5-3v9l-3.5-3h-3z"/><path d="M11 6c.9.8.9 2.2 0 3M12.7 4.5c1.8 1.6 1.8 5.4 0 7"/></svg><svg class="off" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6.5h3l3.5-3v9l-3.5-3h-3z"/><path d="M11.5 5.5l3 5M14.5 5.5l-3 5"/></svg>`;
P.glossary = `<!DOCTYPE html>
<html lang="en" data-page="glossary">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Glossary · The Universe Wiki</title>
<link rel="stylesheet" href="${G}dict-tokens.css">
<link rel="stylesheet" href="${G}glossary-shell.css">
<link rel="stylesheet" href="${G}map.css">
<script src="looks.js"></script>
<script src="data.js"></script>
<script src="../../assets/shell/look.js"></script>
</head>
<body>
<div class="app">
<aside class="side" aria-hidden="true"></aside>
<div>
<div class="top" role="banner">
  <button class="icon" type="button" data-act="menu" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg></button>
  <div class="search"><label class="sr" for="q">Search the wiki</label><input id="q" type="search" placeholder="Search" autocomplete="off"><kbd>⌘K</kbd></div>
  <div class="r"><button class="icon snd" type="button" data-sound-toggle aria-pressed="false" title="Sound is off" aria-label="Turn sound on">${SND}</button></div>
</div>
<div class="mhead" role="banner"><span>The Universe <span class="sl">Wiki</span></span><span class="mr">
  <button class="icon snd" type="button" data-sound-toggle aria-pressed="false" title="Sound is off" aria-label="Turn sound on">${SND}</button>
  <button class="icon" type="button" data-act="menu" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg></button>
</span></div>
<div class="mchips" role="region" aria-label="Depth filter">${chips("it")}</div>
<div class="scrimd"></div>
<div class="drawer" aria-label="Menu">
  <div class="brand"><a href="index.html">The Universe <span class="sl">Wiki</span></a>
    <button class="icon" type="button" data-act="menu" aria-label="Close menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
  </div>
  <div class="nav">
    <div><div class="lbl" id="sl">Depth</div><div role="group" aria-labelledby="sl">${chips("it")}</div></div>
    <nav>
      <a class="it" href="index.html">Start here</a>
      ${CORE.map(([s, n], i) => `<a class="it" href="${s}.html">${i + 1}. ${n}</a>`).join("\n      ")}
      <a class="it" href="rabbit-holes.html">Rabbit holes</a>
      <a class="it" href="glossary.html" aria-current="page">Glossary</a>
      <a class="it" href="lesson.html">Test yourself</a>
    </nav>
  </div>
</div>
<main class="main" id="page-glossary">
  <section class="ge-stage" id="graph" aria-labelledby="g-title">
    <div class="ge-field"></div>
    <div class="ge-view"><canvas class="ge-gl" aria-hidden="true"></canvas><div class="ge-labels" aria-hidden="true"></div><div class="ge-flat" hidden></div></div>
    <div class="ge-slot ge-tl" data-map-obstacle>
      <h1 id="g-title" class="ge-kick">Glossary</h1>
      <p class="sr">A map of the universe terms. The A to Z list below has the same terms and definitions.</p>
    </div>
    <div class="ge-slot ge-tc" data-map-obstacle><div class="ge-chips" role="group" aria-label="Depth">${chips("ge-chip")}</div></div>
    <div class="ge-slot ge-tr" data-map-obstacle><div class="ge-switch" role="group" aria-label="View"><button type="button" data-view="map" aria-pressed="true">Map</button><button type="button" data-view="list" aria-pressed="false">List</button></div></div>
    <div class="ge-slot ge-br" data-map-obstacle><div class="ge-zoom" role="group" aria-label="Map view">
      <button class="ge-ic" type="button" data-zoom="in" aria-label="Zoom in"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg></button>
      <button class="ge-ic" type="button" data-zoom="out" aria-label="Zoom out"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9"/></svg></button>
      <button class="ge-ic" type="button" data-zoom="fit" aria-label="Fit the whole map (Esc)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 5.5v-3h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3"/><circle cx="8" cy="8" r="1.6"/></svg></button>
    </div></div>
    <p class="ge-toast" aria-hidden="true"><span>Drag to turn</span><i></i><span>Scroll to zoom</span></p>
    <aside class="ge-sheet" aria-label="Term definition" hidden></aside>
  </section>
  <h2 class="ge-listh" id="az">All terms, A to Z</h2>
  <div class="tl" id="terms" aria-labelledby="az"></div>
</main>
</div>
</div>
<script src="${G}wire.js"></script>
<script src="${G}map.js"></script>
</body>
</html>
`;
// The pinned map links "Used in" rows to article.html; send those to the start page.
P.article = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=index.html"><title>The Universe Wiki</title><link rel="icon" href="data:,"></head><body><p><a href="index.html">Go to the Universe wiki</a></p></body></html>
`;

for (const [slug, html] of Object.entries(P)) writeFileSync(join(HERE, slug + ".html"), html);
console.log("built", Object.keys(P).length, "pages in", HERE);
