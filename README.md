# Tumelo Mawayi — Portfolio

Personal portfolio of Tumelo Veli Mawayi: junior software developer, first-year student at WeThinkCode_, and founder of NexLink SolutionsZA.

## What's inside

- **Interactive 3D avatar** in the hero, built with Three.js. It follows the cursor, blinks and reacts on hover.
- **Toolkit globe**: a draggable globe of the tools I work with.
- **Projects, journey, credentials and CV** pages.
- **Live GitHub activity** calendar.
- **Contact form** (sends through Formspree once a form ID is set).

## Editing content

All text, links, projects and avatar colours live in [`js/content.js`](js/content.js). The CV is [`cv.html`](cv.html).

## Running locally

It's a static site with no build step. Serve the folder with any static server, for example:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Deploying

Deployed on Vercel straight from this repository, with no build settings needed.
