# 2km.ee design

The December 2026 homepage introduces Kaupo as an ERP specialist in Tallinn. The first screen pairs his name and one email action with a linked warehouse illustration. The next screen opens with a failed invoice import on the Käsmu coast. Follow it with the goods receipt, reconciliation, chatbot, project map and contact details.

## Layout and typography

- Use local Rubik. Serve the Latin and extended Latin variable WOFF2 files from Google Fonts (Rubik v31) locally. Preload only Latin. See [the licence](../assets/Rubik-OFL.txt).
- Use Rubik Light (300) for large standalone headings, paragraphs and chapter links. Use 400 for introductions and labels, and 500 for actions and emphasis. Use 20px or larger body copy, 18px supporting text and 16px photo credits.
- The homepage uses a warm light surface, dark blue text and copper actions. Switch to pale text and lighter copper on dark scenes. Retain the light default and respect the saved theme across pages.
- Preserve the full-width photography, responsive crops and attribution. See [photography](photography.md).
- Keep the chapter names and the progress line in view. On smaller screens the current section opens a menu and the arrows lead to neighbouring sections. Leave native links visible without scripts.

## Interaction

The warehouse links to the exercises. Use fictional data for demonstrations. Real measurements and individual roles belong in the dated project notes. Keep the consultant’s role distinct from implementation by developers and coding assistants.

Give the project controls a fixed origin within the grid and reserve the width of the two-digit counter. Check both button positions across all 34 selections, including 9 to 10 and 34 to 1. Let long descriptions expand downward. The map and category search read from the same native HTML entries.

Respect reduced motion and the pause control. Use normal scrolling, reversible section progress and bounded photo movement. The chapter links, case studies, project descriptions, evidence, replay and contact links work without scripts.

## Maintenance

Keep the homepage in `index.html`, `experience.css` and the experience modules. Supporting pages use `style.css`. The 1200×630 share image comes from `docs/og-card.html` and `docs/og-card.css` with a static copy of the warehouse drawing. Check the exported PNG after editing.

Run the README checks and inspect desktop and mobile layouts, both themes, keyboard focus, motion settings, filter resets, direct links and native disclosures. Match every sitemap location to its canonical URL. Keep the dates of measurements independent of layout updates.
