# Portfolio evidence

ERP connector, migration and support workflow reviews updated 30 December 2026. The remaining projects retain their individual review dates. Chatbot figures were refreshed on 4 December 2026 with a read-only production aggregate. Figures below are dated observations recorded in the maintainer’s project operations. They are not independently audited or automatically refreshed.

| Measure | Value | Observation period |
| --- | --- | --- |
| Public chat turns | 9,486 | 25 September 2026 00:00:00 UTC to 4 December 2026 21:43:03 UTC |
| Turns with a source click | 2,398, approximately 25.3% | Same chatbot window; denominator is all 9,486 public turns |
| Median answer completion | 10.5 seconds | Same chatbot window; 9,486 recorded timings |
| Median first token | 5.9 seconds | Same chatbot window; 9,390 recorded timings |
| Indexed knowledge records | 43,583 | Separate snapshot, 20 October 2026 |

The chatbot scope excludes staff/evaluation traffic and junk. A turn represents a recorded question or lookup. It is not a count of people, complete conversations, successful answers or resolved cases. A source click is engagement with a cited link or article card; it does not establish whether a ticket was avoided or the answer was correct.

The measurement starts at 00:00:00 UTC on 25 September. This extends the November report from the same start date. The exclusive cutoff was 21:43:03 UTC (23:43:03 Tallinn time) on 4 December, so the final day is partial.

The aggregate used a read-only database transaction and the production reporting helpers for public traffic, the current configured office exclusion, and the stored non-junk flag. Source engagement counts each turn once when at least one associated source-click record exists before the measurement cutoff, divided by all included turns; this differs from a rate calculated only over answers offering links. Timing medians use recorded total-request and request-to-first-token milliseconds, rounded to one decimal second; missing first-token timings are excluded. Only counts, timing medians and dates were returned; no visitor text, identifiers or source URLs were exported.

The public source-click calculation is linked directly at `https://2km.ee/#source-click-rate`. The Copy citation button uses the same visible count, UTC window and scope. When refreshing the snapshot, update the disclosure alongside the other public figures. The portfolio check compares its rate, denominator, numerator and window with JSON-LD and `llms.txt`.

Knowledge records may represent document sections and other indexed units. They must not be presented as unique original articles. The knowledge snapshot has its own date and must not be merged into the chatbot observation period.

The rating sample is small and self-selected. The page makes no satisfaction, support-deflection, uptime, or international-adoption claim. Multilingual capability is separate from measured use in each country.

## Refreshing the evidence

1. Obtain a fresh aggregate report using the project's established public/non-junk traffic definitions. Do not export visitor text or identifiers into this repository.
2. Record the measurement window, time basis, exclusions, unit definitions and any methodology change. Confirm dates and scope before comparing periods.
3. Update visible HTML, its `data-metric` values, JSON-LD datasets, `llms.txt`, and this document together. Keep the source report in the appropriate private project; public provenance is described here without internal locations.
4. Update review/sitemap dates and run `node tools/check.mjs`. Inspect the page and social preview, then publish only within the owner's authorised scope.

Astromech Link opens Selected work with examples from sales, purchasing, warehouse operations and finance. Hyperspace Migration, Echo Base, Customer Chatbot, Jedi Archives, Holocron, Autotests Portal and Threepio Lexicon follow. Customer answers remain within the product-support knowledge base.

Each public project status includes its own evidence date in the project row, JSON-LD status text, and plain-text entry. Use month precision for the July 2026 snapshot and the recorded day for later project reviews. An editorial modification date describes the portfolio copy; the status date describes the evidence behind the label.

## Migration development evidence — 29 October 2026

On 29 October, Hyperspace Migration was listed as In development. A read-only implementation review and the project's recorded manual verification support the description: a 486-record test-company rehearsal completed, including recovery after a saved record's API response was lost. This is a controlled test rehearsal, not a customer migration or production-readiness claim. At that review, automated reconciliation and final cut-over were in development. The public entry includes no customer data, private product names or internal system locations.

## ERP connector review on 30 December 2026

The release record and report catalogue support the Astromech Link update. Count unique report entries and distinct module codes in the catalogue released with the connector. The snapshot contains 867 report descriptions across 58 modules. The catalogue includes restricted reports. Users can run only the reports their setup and permissions allow.

Count the 53 distinct built-in analyses separately. Cross-check their identifiers against the analyses linked to the example questions. Multiple questions can lead to the same analysis. The month-end review is one analysis covering 16 areas. These counts describe functionality. They do not measure usage or customer results.

The four examples illustrate stock movements, purchase requirements, ledger reconciliation and month-end checks. The quantities are fictional. Check the released rules and test cases before changing them. For the purchase example, a supplier order multiple applies. The month-end review distinguishes incomplete checks from successful ones.

Keep the figures in the ERP chapter, project entry, structured description and plain text aligned. Review the release evidence again before changing the status date.

## Project reviews on 4 December 2026

- Astromech Link. The user guide at the released December revision documents queries about customer sales, receivables, stock valuation and trial balances. It covers quotations, sales orders, purchase orders and draft supplier payments within the user’s ERP permissions. The goods-receipt workflow accepts delivery lines from a packing list, PDF or spreadsheet, checks item matches and previews the stock movement for approval. The buyer examples describe supported workflows. They make no claim about time saved or sales volume.
- Threepio Lexicon. The service capability response listed seven language variants with spelling support. An Estonian dictionary lookup returned *arvet* as the singular partitive of *arve*.
- HoloNet. The CMS workflow documentation describes before-and-after review, contributor drafts, editor approval and existing country and role permissions.
- Hyperspace Migration. Deployment notes record a colleague pilot. The December reconciliation records include completed comparisons and checks that still need investigation. The separately cited 486-record rehearsal retains its October date.

The pre-release GitHub revision was b8b6be2. To roll back this publication, revert the commit titled “Feature the ERP connector and refresh portfolio evidence” on master and push the revert to origin.

The buyer-workflow update starts from revision 00c99c7. To roll it back, revert the commit titled “Show how teams use the ERP connector” on master and push the revert to origin.

The December chatbot refresh starts from revision ef40e04. To roll it back, revert the commit titled “Refresh and label the chatbot measurement window” on master and push the revert to origin.

## Additional project reviews on 30 December 2026

- Hyperspace Migration remains a consultant pilot. The reconciliation rules define 19 check types. Which checks apply depends on the migration. Missing evidence can keep a check open.
- The 18 December release record reports identical comparison results for 32 archived jobs across the two versions. This counts replays. It says nothing about customer numbers or whether every balance agreed. The 486-record rehearsal remains a separate October test.
- Echo Base supports local replacement of identifiers, draft review, ERP activity creation and a check of the saved activity. The example uses a fictional message. It demonstrates the workflow and makes no guarantee about identifying every sensitive detail.
- The Windows desktop trial remains an experiment. A reliable home screen read is still outstanding. Keep the colleague’s original contribution clear.
- The language example uses dictionary forms checked for three nouns. The plural partitive of the word for goods has two accepted forms. The page performs no live lookup.
