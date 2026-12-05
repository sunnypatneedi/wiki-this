# The Universe topic

A non-expert's route to a broad, solid picture of the universe, Pareto first.

- **Start here** (`index.html`): the seven core ideas, how they connect, the whole story in one
  paragraph, and links into the rabbit holes.
- **Seven core ideas**, about 5 minutes each, read in order: scale, light as a time machine, the
  Big Bang, gravity, stars and the elements, galaxies and the cosmic web, the dark universe.
  Each page has one sentence to remember, one interactive figure, three numbers worth knowing,
  a one-question check and named sources.
- **Rabbit holes** (`rabbit-holes.html`): black holes, the oldest light, the first galaxies,
  exoplanets, the Hubble tension, the Drake equation, the fate of the universe, inflation.
- **Glossary** (`glossary.html`): 38 terms on the pinned map, filterable by depth
  (Core 20% or Rabbit holes) through the shell's source filter.
- **Test yourself** (`lesson.html`): ten questions across the seven ideas, with explanations.

Interactive figures: powers-of-ten zoom, light travel times, cosmic calendar, Hubble's law with
an age slider, an expansion animation, Newton's cannon, star life by mass, star colour by
temperature, a galaxy rotation curve, the Hubble tension, and Drake equation sliders. All work
offline and fall back to still states under reduced motion.

## Edit and rebuild

Page content lives in `build.mjs`; widgets in `universe.js`; terms in `data.js`.

```sh
node topics/universe/build.mjs
node scripts/shot.mjs topics/universe topics/universe/screens.json /tmp/universe-checks
```

Facts are rounded and were checked in December 2026 against the sources linked on each page
(Planck 2018, NASA, STScI, the NASA Exoplanet Archive, the H0DN collaboration, Wikipedia).
Time-sensitive numbers (exoplanet count, most distant galaxy, Hubble tension, DESI) will age.
