# Portfolio

My personal portfolio website: a dark, cinematic one-page site with smooth scrolling, serif typography
and a **Work** section that updates itself from GitHub.

## How "The Work" stays up to date

The site asks GitHub for the public repositories of the account set in `index.html`
(`<body data-github-user="...">`) every time someone visits (each browser reuses the answer for 10 minutes).

- **A repo appears** as soon as it is public. The most recently pushed repo comes first.
- **Its card text** comes from the repo itself: the description, language, topics and the
  *Website* link set in the repo's "About" box on GitHub become the card's description, tags and "Live Site" link.
- **Its card image**: add a screenshot named `preview.png` to the repo's main folder. Without one, the card
  gets generated artwork.
- **Private repos never show.** To show private or client work, add it by hand to `extraProjects` at the top of `script.js`.

More options at the top of `script.js`: hide repos (`exclude`), pin one first (`featured`),
show only repos with a topic (`onlyTopic`) and the number of cards (`max`).

## Files

- `index.html` – all the page content. Every place to personalise is marked with an `EDIT:` comment.
- `styles.css` – the look. Colours and fonts are at the top.
- `script.js` – smooth scrolling, animations, the GitHub feed and the contact form.

## Preview locally

```
npx serve .
```

Add `?github=some-user` to the address to preview the Work section with another account's public repos.

## Contact form

By default the form opens the visitor's email app. Set `data-email` on the form in `index.html` to your address,
or set the form's `action` to a form service URL (for example Formspree) to receive messages directly.
