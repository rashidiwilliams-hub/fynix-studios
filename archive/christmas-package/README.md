# Christmas package (archived 24 December 2026)

Taken off the website and kept here so it can be brought back. Nothing in
`/archive/` is served publicly (see the last redirect in `netlify.toml`).

## What is here
- `services/` and `assets/`: the landing page, its CSS, JS and images, at the same
  relative paths they had in the site root.
- `snippets/`: the pieces cut out of other pages.

## Bringing it back
1. Copy `services/` and `assets/` back into the site root.
2. Paste each snippet back:
   - `homepage-feature.html`: `index.html`, in `#our-packages`, just before `<div class="tp-portfolio-grid">`
   - `packages-page-banner.html`: `services/packages.html`, just before `<a class="pk-social"`
   - `process-page-sentence.txt`: `services/process.html`, two places (payment step and payment FAQ),
     replacing "Payment arrangements are outlined in your quotation."
   - `sitemap-entry.xml`: `sitemap.xml`
3. Remove the two `/services/christmas` redirects in `netlify.toml`.
4. Update the year, dates and prices. The offer hides itself after 31 December 2026
   through `data-expires` in the snippets, and `christmas.html` / `christmas.js` have dates too.

## Left in the live code on purpose
- `web-nomad-480.webp` and `showcase-nomad-480.webp` stay in `assets/images/christmas/`
  because `services/social-media.html` uses them. The copies here are duplicates.
- Unused styling (`.tp-package-feature*` in `style.css`, `.pk-xmas` in `packages.css`) and the
  `christmas` labels in `analytics.js` are still in place. They show nothing on the site.
