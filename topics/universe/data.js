// Universe topic data for the wiki-this shell. Definitions are written in our own words from
// public sources (NASA, ESA, the Planck 2018 results); each article page lists its sources.
// The "source" filter is used here as a depth filter: core = the 20% that explains 80%,
// deep = rabbit holes for after the core.
window.DEFAULT_LOOK = 2;
window.WIKI = {
  title: "The Universe",
  sources: [
    { id: "core", name: "Core 20%" },
    { id: "deep", name: "Rabbit holes" }
  ],
  sections: [
    { id: "space", name: "Space and light" },
    { id: "origins", name: "Origins" },
    { id: "gravity", name: "Gravity" },
    { id: "stars", name: "Stars" },
    { id: "galaxies", name: "Galaxies" },
    { id: "dark", name: "Dark universe" }
  ],
  articles: {
    scale: "How big is it?",
    light: "Light is a time machine",
    "big-bang": "The Big Bang",
    gravity: "Gravity builds everything",
    stars: "Stars make the elements",
    galaxies: "Galaxies and the cosmic web",
    "dark-universe": "The dark universe",
    "rabbit-holes": "Rabbit holes"
  },
  terms: []
};
(function () {
  // [id, name, section, depth, definition, related[], used[]]
  const T = [
    ["light-year", "Light-year", "space", "core", "The distance light travels in one year, about 9.46 trillion km. It is a distance, not a time.", ["speed-of-light", "parsec", "astronomical-unit"], ["scale", "light"]],
    ["astronomical-unit", "Astronomical unit", "space", "core", "The average Earth to Sun distance, about 149.6 million km. Handy inside the Solar System.", ["light-year"], ["scale"]],
    ["parsec", "Parsec", "space", "deep", "About 3.26 light-years. Astronomers' favourite unit; a megaparsec (Mpc) is a million of them.", ["light-year", "hubble-constant"], ["big-bang"]],
    ["speed-of-light", "Speed of light", "space", "core", "About 299,792 km per second in empty space. Nothing carrying information goes faster, so looking far away means looking back in time.", ["light-year", "lookback-time"], ["light"]],
    ["lookback-time", "Lookback time", "space", "core", "How long ago the light you are seeing left its source. The Sun you see is about 8 minutes old.", ["speed-of-light", "observable-universe"], ["light"]],
    ["observable-universe", "Observable universe", "space", "core", "The part of the universe whose light has had time to reach us: a sphere about 93 billion light-years across. The whole universe may be far larger.", ["lookback-time", "expansion"], ["scale", "light", "big-bang"]],
    ["redshift", "Redshift", "space", "core", "Light stretched to longer, redder wavelengths. For distant galaxies it is mainly caused by space expanding while the light travels.", ["expansion", "hubble-constant"], ["light", "big-bang"]],
    ["big-bang", "Big Bang", "origins", "core", "The hot, dense early state the whole observable universe expanded from, about 13.8 billion years ago. It happened everywhere at once, not at a point in space.", ["expansion", "cmb", "inflation"], ["big-bang"]],
    ["expansion", "Cosmic expansion", "origins", "core", "Space itself stretching, so that distant galaxies move apart. Farther galaxies recede faster.", ["hubble-constant", "redshift", "dark-energy"], ["big-bang", "dark-universe"]],
    ["hubble-constant", "Hubble constant", "origins", "core", "Today's expansion rate: about 67 to 73 km per second for every megaparsec of distance, depending on how it is measured.", ["expansion", "hubble-tension"], ["big-bang", "rabbit-holes"]],
    ["cmb", "Cosmic microwave background", "origins", "core", "The oldest light we can see, released about 380,000 years after the Big Bang. Today it is a faint 2.7 K glow from every direction.", ["big-bang", "recombination"], ["big-bang", "rabbit-holes"]],
    ["recombination", "Recombination", "origins", "deep", "The moment, about 380,000 years in, when the universe cooled enough for atoms to form and light could travel freely.", ["cmb"], ["big-bang"]],
    ["inflation", "Inflation", "origins", "deep", "A proposed burst of extremely fast expansion in the first tiny fraction of a second. It explains several puzzles but is not yet confirmed.", ["big-bang"], ["rabbit-holes"]],
    ["hubble-tension", "Hubble tension", "origins", "deep", "Nearby measurements give a faster expansion rate (about 73) than the early-universe prediction (about 67). Nobody yet knows why.", ["hubble-constant", "dark-energy"], ["rabbit-holes"]],
    ["gravity", "Gravity", "gravity", "core", "The pull between anything with mass or energy. Weak, but it adds up and never cancels, so it shapes stars, galaxies and the cosmic web.", ["orbit", "general-relativity", "dark-matter"], ["gravity", "stars", "galaxies"]],
    ["orbit", "Orbit", "gravity", "core", "Falling around something fast enough to keep missing it. Near Earth's surface that takes about 7.8 km per second.", ["gravity", "escape-velocity"], ["gravity"]],
    ["escape-velocity", "Escape velocity", "gravity", "core", "The speed needed to coast away and never fall back: about 11.2 km per second from Earth's surface.", ["orbit", "black-hole"], ["gravity"]],
    ["general-relativity", "General relativity", "gravity", "deep", "Einstein's theory that mass and energy curve spacetime, and that curvature is what we feel as gravity. It predicts bent light and black holes.", ["gravity", "gravitational-lensing", "black-hole"], ["gravity", "rabbit-holes"]],
    ["gravitational-lensing", "Gravitational lensing", "gravity", "deep", "Mass bending the path of light passing it, which magnifies or smears background galaxies. Used to map dark matter.", ["general-relativity", "dark-matter"], ["gravity", "dark-universe"]],
    ["black-hole", "Black hole", "gravity", "core", "A region where gravity is so strong that not even light escapes. Some form when big stars die; supermassive ones sit in galaxy centres.", ["escape-velocity", "neutron-star", "sgr-a"], ["gravity", "stars", "rabbit-holes"]],
    ["fusion", "Nuclear fusion", "stars", "core", "Light nuclei joining into heavier ones and releasing energy. Stars shine by fusing hydrogen into helium.", ["main-sequence", "nucleosynthesis"], ["stars"]],
    ["main-sequence", "Main sequence", "stars", "core", "The long, stable, hydrogen-burning stage of a star's life. The Sun is about halfway through its roughly 10 billion years.", ["fusion", "red-giant"], ["stars"]],
    ["red-giant", "Red giant", "stars", "core", "A swollen, cooler star that has run out of hydrogen in its core. The Sun will become one in about 5 billion years.", ["main-sequence", "white-dwarf"], ["stars"]],
    ["white-dwarf", "White dwarf", "stars", "core", "The hot, Earth-sized core left when a star like the Sun dies. It slowly cools for billions of years.", ["red-giant"], ["stars"]],
    ["supernova", "Supernova", "stars", "core", "The explosion of a massive star (or a white dwarf pushed over a limit). It briefly outshines a galaxy and scatters new elements.", ["neutron-star", "nucleosynthesis"], ["stars", "dark-universe"]],
    ["neutron-star", "Neutron star", "stars", "deep", "The city-sized, ultra-dense core left by some supernovae. A teaspoon would weigh billions of tonnes.", ["supernova", "black-hole"], ["stars"]],
    ["nucleosynthesis", "Nucleosynthesis", "stars", "core", "How elements are made: hydrogen and helium in the Big Bang, heavier ones inside stars, supernovae and neutron star collisions.", ["fusion", "supernova"], ["stars", "big-bang"]],
    ["galaxy", "Galaxy", "galaxies", "core", "A gravitationally bound city of stars, gas, dust and dark matter. Ours, the Milky Way, holds 100 to 400 billion stars.", ["milky-way", "cosmic-web"], ["galaxies"]],
    ["milky-way", "Milky Way", "galaxies", "core", "Our barred spiral galaxy, about 100,000 light-years across. The Sun orbits its centre roughly every 230 million years.", ["galaxy", "sgr-a", "andromeda"], ["galaxies", "scale"]],
    ["andromeda", "Andromeda", "galaxies", "core", "The nearest large galaxy, about 2.5 million light-years away. Its light left when our genus was just starting out.", ["milky-way"], ["galaxies", "light"]],
    ["sgr-a", "Sagittarius A*", "galaxies", "deep", "The supermassive black hole at the Milky Way's centre, about 4 million times the Sun's mass. First imaged in 2022.", ["black-hole", "milky-way"], ["galaxies", "rabbit-holes"]],
    ["cosmic-web", "Cosmic web", "galaxies", "core", "The largest pattern in the universe: galaxies strung along filaments around huge empty voids.", ["galaxy", "dark-matter"], ["galaxies"]],
    ["dark-matter", "Dark matter", "dark", "core", "Unseen mass that pulls on stars and light but does not shine. About 27% of the universe's energy budget; what it is made of is unknown.", ["rotation-curve", "gravitational-lensing", "dark-energy"], ["dark-universe", "galaxies"]],
    ["rotation-curve", "Rotation curve", "dark", "core", "A graph of how fast stars orbit at each distance from a galaxy's centre. Curves that stay flat far out were key evidence for dark matter.", ["dark-matter"], ["dark-universe"]],
    ["dark-energy", "Dark energy", "dark", "core", "Whatever is making the expansion speed up, discovered in 1998. About 68% of the universe's energy budget.", ["expansion", "dark-matter", "fate"], ["dark-universe"]],
    ["fate", "Fate of the universe", "dark", "deep", "If dark energy stays constant, galaxies drift apart and the universe slowly goes cold and dark. If it changes, other endings are possible.", ["dark-energy"], ["rabbit-holes"]],
    ["exoplanet", "Exoplanet", "stars", "deep", "A planet orbiting a star other than the Sun. More than 6,400 are confirmed.", ["drake-equation"], ["rabbit-holes"]],
    ["drake-equation", "Drake equation", "stars", "deep", "A way to organise our ignorance about how many talking civilizations exist in the galaxy, by multiplying a chain of guesses.", ["exoplanet"], ["rabbit-holes"]]
  ];
  const W = window.WIKI;
  W.byId = {};
  T.forEach(([id, name, sec, src, def, related, used]) => {
    W.terms.push([id, name, sec]);
    W.byId[id] = { id, name, sec, src: [src], related, used, defs: { [src]: def } };
  });
})();
