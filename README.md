# Portfolio

My personal portfolio website: a dark, cinematic one-page site with smooth scrolling, serif typography
and a **Work** section that updates itself from GitHub.

## Where the content lives

Everything the site says (projects, experience, achievements, education, stack, writing, links) is in
`assets/data.js`. Change it there and every page updates.

- `index.html` – home page (story, selected work, experience, education, stack, writing, contact)
- `works.html` – all projects (served at /works)
- `work.html` – one case study, picked by the address /work/<slug>
- `styles.css`, `script.js` – the look and the behaviour

Repos stay private: projects show a live link only where `showLive` is true, and never a code link.

## Preview locally

```
npx serve .
```
Case studies need Vercel's rewrite; locally open `/work.html?p=kinora`.
