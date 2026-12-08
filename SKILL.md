---
name: wiki-this
description: "Use for /wiki-this, or when someone wants a wiki, knowledge base or domain guide generated from one or more folders, repos or projects, merged into one site with a filter per source."
metadata:
  version: "1.4.0"
---

# Wiki This

Build one merged, local wiki from the sources the user names: articles (each with a diagram), a
glossary and one lesson, with a filter per source. Start with
`sh <skill-dir>/scripts/build-sample.sh <project>` and replace the sample content. Make the
colours with `node <skill-dir>/scripts/lookgen.mjs looks.js`.

Done means these pass: `node <skill-dir>/scripts/check-wiki.mjs <project>`,
`node <skill-dir>/scripts/shot.mjs <project> screens.json checks` (format in its header) and
`node <skill-dir>/scripts/check-glossary.mjs <project> <shots> <glossary page>`. Then report
what you built and the check results.
