# Interview notes
**Demo (3 min):** Load sample data → explain a valid CIN, the ZZ error, the missing hyphen, the duplicate → export CSV → run `node test.js`.
**Flow:** see README. Each line is trimmed and uppercased, classified, checked, then decoded only if it has no errors.
**Why no backend?** Nothing needs a secret or database. Real MCA verification would need an authorised data source and a server.
**Why separate validator.js?** Rules can be tested without a browser.
**Why warnings?** Unusual is not the same as invalid; rejecting it risks false negatives.
**Add a new code?** Add one entry to STATES, ROC or TYPES and one test.
**Is a valid number real?** No. Only its format and codes pass.
**XSS / CSV safety?** textContent only; formula characters are prefixed in exports.
**At scale?** Cap is 5,000 lines; next step would be a Web Worker and pagination.
**AI use:** Claude researched and wrote the first version. Say what you personally verified and changed.

## Against the brief
Met: bulk input, per-line reasons, decoding, summaries, copy, CSV, responsive UI, tests. Open: publishing, deployment, your manual browser check, official confirmation of code lists.
