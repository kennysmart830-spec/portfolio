# Portfolio

My personal portfolio website: a dark, modern one-page site with About, Projects, Skills, Experience and Contact sections.

## Files

- `index.html` – all the page content. Every place to personalise is marked with an `EDIT:` comment.
- `styles.css` – the look. Change `--accent` at the top to change the accent colour.
- `script.js` – menu, typing effect, project filters, scroll animations and the contact form.

## Preview locally

Open `index.html` in a browser, or run a small local server from this folder:

```
npx serve .
```

## Contact form

By default the form opens the visitor's email app. Set `data-email` on the form in `index.html` to your address,
or set the form's `action` to a form service URL (for example Formspree) to receive messages directly.
