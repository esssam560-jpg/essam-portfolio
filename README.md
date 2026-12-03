# Essam Ghanem portfolio: working site (HTML + CSS + JS)

This folder is the finished site. All animations are real code in `site.js`, so nothing depends on a tool "understanding" a description.

## Files
- `index.html`: home page (intro, hero stage, projects, services, about, process, testimonials, FAQ, footer)
- `project-erth.html`, `project-ironrol.html`, `project-ash.html`: project pages
- `site.js`: intro, reveal on scroll, hero slider, project cards, marquees, counters, testimonials, menu, smooth scroll
- `assets/`: fonts, images, video

## Open it locally
From inside this folder:

    python -m http.server 8000

Then open http://localhost:8000. (Opening index.html by double click also works, but some browsers block fonts from file://.)

## Publish it
It is a static site, so any static host works with no build step:
- Vercel: install the Vercel CLI, run `vercel` in this folder.
- Netlify: drag this folder onto https://app.netlify.com/drop

## Use it inside v0
Attach every file in this folder to a new v0 chat, then send:

    These files are a finished static site. Recreate it in this project without changing anything: keep every
    class name, every CSS rule, the whole of site.js, the markup order, and the assets. Only move the files to
    where the framework expects them (assets to public/, pages to the router, site.js loaded on every page).
    Do not redesign, do not simplify the animations, do not replace the intro. Do not deploy.

If v0 still drops the intro or the animations, publish the folder as is (above). It already works.

## Things to know
- The intro shows once per browser session. To see it again, open the site in a new private window.
- Intro name: "عصـام غانم". Hero tag dot: green.
- Counters: 2 years, 11 projects, 8 clients (`data-count` in index.html).
- Testimonials and two project cards still show "؟" until you send the real content.
- The ERTH page's "visit site" button opens https://esssam560-jpg.github.io/erth-website-/index.html
- Fonts are Thmanyah. They were copied from another website. Before launch, download them from Thmanyah's official source and check the licence.
- The fonts from Google (Noto Naskh, Inter) load from the internet; the rest works offline.
