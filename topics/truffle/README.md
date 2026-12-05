# Truffle topic

A learning wiki on truffles (the fungus, not chocolate truffles) for a curious non-expert.
It is built Pareto-first: `index.html` gives the 8 ideas that cover most of the topic, then
five articles go deeper, each with a picture or interactive piece, "Go deeper" rabbit holes
and a three-question check.

| Page | What it teaches | Media |
| --- | --- | --- |
| `index.html` | The 8 core ideas and a learning path | Illustration, idea cards, quiz |
| `biology.html` | Fungus, tree partnership, spore dispersal | Stepped mini film, season strip |
| `species.html` | Black, white, summer/Burgundy, Chinese | Season calendar, price bars, table |
| `hunting.html` | Dogs, pigs, flies, the smell signal | Field diagram, comparison table |
| `farming.html` | Cultivation history, production, prices | Bar charts, timeline, auction table |
| `kitchen.html` | Cooking, storage, truffle oil, fraud | Shaving price calculator |
| `glossary.html` | 33 terms on the pinned 3D map, A to Z list | Map, term sheet |

The Track filter (`?src=core` or `?src=deep`) splits terms into the Core 20% and the Deep
dive. Every fact is cited on its page as a named link; numbers carry the year they were
reported.

## Edit

Page bodies live in `pages/*.html`. Rebuild the wrapped pages from the repo root:

```sh
node topics/truffle/build.mjs
```

Terms are in `data.js`, the look in `looks.js` (from `scripts/lookgen.mjs`), and topic-only
styles and scripts in `truffle.css` and `truffle.js`. The shared shell under `assets/` is not
modified.
