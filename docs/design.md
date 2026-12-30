# 2km.ee design

The December 2026 homepage introduces Kaupo as an ERP specialist in Tallinn. The first screen pairs his name and the illustrated harbour. Six numbered landmarks link to six stories. The email action and the project index sit beside the ERP connector link. The next screen opens with a failed invoice import on the Käsmu coast. Follow it with the goods receipt, migration, message masking, chatbot, testing and Estonian language examples. Finish with the project map and contact details.

## Layout and typography

- Use local Rubik. Serve the Latin and extended Latin variable WOFF2 files from Google Fonts (Rubik v31) locally. Preload only Latin. See [the licence](../assets/Rubik-OFL.txt).
- Use Rubik Light (300) for large standalone headings, paragraphs and chapter links. Use 400 for introductions and labels, and 500 for actions and emphasis. Use 20px or larger body copy, 18px supporting text and 16px photo credits.
- The homepage uses a warm light surface, dark blue text and copper actions. Switch to pale text and lighter copper on dark scenes. Retain the light default and respect the saved theme across pages.
- Preserve the full-width photography, responsive crops and attribution. See [photography](photography.md).
- Keep the chapter names and the progress line in view. On smaller screens the current section opens a menu and the arrows lead to neighbouring sections. Leave native links visible without scripts.

## Interaction

The warehouse links to the delivery. Keep the payment slider, support draft, invoice retry and word forms local. Show a meaningful example when scripts are off. Keep the harbour markers and section links usable by keyboard. Use fictional data for demonstrations. Real measurements and individual roles belong in the dated project notes. Keep the consultant’s role distinct from implementation by developers and coding assistants.

Give the project controls a fixed origin within the grid and reserve the width of the two-digit counter. Check both button positions across all 35 selections, including 9 to 10 and 35 to 1. Let long descriptions expand downward. The map and category search read from the same native HTML entries.

Respect reduced motion and the pause control. Use normal scrolling, reversible section progress and bounded photo movement. The chapter links, case studies, project descriptions, evidence, replay and contact links work without scripts.

## Harbour checks

The six landmarks use native links. The first opens the warehouse. Start the story opens the invoice before it. The two gable clocks use Tallinn time. The harbour and the social card share the same drawing.

| Example | Check |
| --- | --- |
| Warehouse | A white lamp keeps approval disabled. Approve amber to move from six to nine cartons. Reset to six. |
| Migration | The amount applied and the prepayment must always add up to €1,000. Reset restores €800 and €200. |
| Support | The original and review show the fictional details. Mask and Draft use placeholders. Check that the controls remain in place. |
| Chatbot | Follow the question through the example source and return to the start. |
| Testing | The response passes, the count fails with two invoices, and the repaired retry leaves one. |
| Languages | Try all nine combinations. Check that the plural partitive of the last noun includes both variants. |

On 31 December 2026 these browser checks passed on phone and desktop layouts in Chrome. The support stages share a grid cell so the longest message determines the height. Keep the inactive stages out of the accessibility tree.

## Maintenance

Keep the homepage in `index.html`, `experience.css` and the experience modules. Supporting pages use `style.css`. The 1200×630 share image comes from `docs/og-card.html` and `docs/og-card.css` with a static copy of the harbour drawing. Check the exported PNG after editing.

Run the README checks and inspect desktop and mobile layouts, both themes, keyboard focus, motion settings, filter resets, direct links and native disclosures. Match every sitemap location to its canonical URL. Keep the dates of measurements independent of layout updates.
