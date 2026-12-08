# wiki-this changelog

## 1.4.0
- Rules a script can decide moved out of SKILL.md into `scripts/check-wiki.mjs` (privacy, named
  links, lesson header and footer, five-step fallback, glossary shape, data model, explicit
  merges, looks, type scale, network, storage), with a mutation test per rule.
- `shot.mjs` exits non-zero on its pass bar, sees buttons wired with addEventListener, and fails
  on content wider than the screen. `check-glossary.mjs` opens the wiki's own terms.
- `crosscheck.mjs` runs the optional Wikipedia/Grokipedia name lookup.
- SKILL.md is now under 1 KB; the spec, learning and connected-learning reference docs
  are removed after a blinded ablation showed no gain from them. `check-repo.mjs` keeps
  versions, doc paths and links honest and caps SKILL.md size.

## 1.3.1
- Generated lesson pages open with a Free lesson label and a note that more lessons on the
  topic will need a paid plan, coming soon. No billing, Stripe, spend endpoint or network
  charge is added. The waitlist footer stays the same.

## 1.3.0
- Glossary ships the pinned Dark map (dictionary-this visual language): full-bleed stage,
  docked term sheet, A to Z list underneath as the accessible and no-WebGL fallback,
  reduced-motion support, and `?gl=0` flat SVG. Assets live in `assets/glossary/` until the
  shared `term-map` from dictionary-this replaces this pin.
- README glossary shots updated to the v2 Dark look (term 1440, map 1440, term 390).
- Fixture + Playwright/axe gate: `build-glossary-fixture.mjs`, `check-glossary.mjs`.

## 1.2.1
- Sources render as named links; no bare URLs.

## 1.2.0
- Step 2b: optional Wikipedia and Grokipedia cross-check of public concept names only.
- Public package: local glossary (no third-party glossary skill), local lesson preview,
  waitlist footer on generated lessons.

## 1.1.0
- Glossary and look polish, including reduced-motion rules for optional motion.

## 1.0.0
- First release: merged wiki with articles, guides and a glossary.
