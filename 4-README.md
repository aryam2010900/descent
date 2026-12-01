# Descent

A one-page, scroll-driven dive through the five zones of the ocean, from sunlit
surface water to Challenger Deep at 10,935 m. Plain HTML/CSS/JS, no build step,
no dependencies.

- `index.html` — content and structure
- `styles.css` — the depth palette, layout and motion
- `app.js` — scroll-linked background wash, depth gauge, creature drift, reveals

Open `index.html` in a browser, or serve the folder with any static host.

Accessibility: native scrolling only, a skip link, real links for every action,
visible focus rings, alt text / ARIA labels on the SVG artwork, and a
`prefers-reduced-motion` fallback that leaves every section fully readable.
