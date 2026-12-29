# CIN & LLPIN Checker
Bulk format checker and decoder for Indian company (CIN) and LLP (LLPIN) numbers. **It does not verify registration with MCA.**


**Live Demo:** [Open CIN & LLPIN Checker](https://simran0709.github.io/cin-checker/)

**GitHub Repository:** [View Source Code](https://github.com/simran0709/cin-checker)

## Why this project?

CIN and LLPIN numbers are used to identify companies and Limited Liability Partnerships in India. Checking multiple numbers manually can take time. This project makes the process easier by validating multiple entries together, identifying formatting errors, detecting duplicates and decoding CIN details.

## Features
Mixed bulk input, per-line errors and warnings, CIN decoding, duplicate flags, 5,000-line limit, summary counts, copy, CSV export, responsive layout.

## Project Preview

![CIN & LLPIN Checker Preview](cin-checker-preview.png)

## Stack and architecture
HTML, CSS, vanilla JavaScript. No backend or build step: all checks run in the browser and input is not sent anywhere (only the web font is loaded from Google).
Input → `validateBatch` → `validateOne` → `checkCin` / `checkLlpin` → result objects → `render`.
- `validator.js`: rules, no DOM (testable in Node)
- `script.js`: events, table, export
- `index.html`, `style.css`, `test.js`

## Validation
CIN: listing (1: L/U), industry (2-6: digits), state/RoC (7-8), year (9-12), type (13-15), registration number (16-21: digits).
LLPIN: `AAA-1234`. It encodes no state, year, listing or industry.
- **Format:** length and character pattern. **Field:** known codes, year 1850 to now.
- **Registration:** not checked.

### Assumptions and limitations
- I found no official public CIN specification; code lists come mainly from secondary sources.
- 1850 as the earliest year is a project assumption.
- DC, MR, ME, UW, WR (2026 RoC codes) are unconfirmed officially and raise a warning.
- Industry codes span NIC versions, so they are shown, not named or validated.
- FLC meaning differs between sources. Foreign LLP numbers are unsupported.
- A missing LLPIN hyphen is rejected with a suggestion (design choice).

## References
- PIB, new RoCs from 16 Feb 2026: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213
- CIN structure and codes: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html and https://ofinlegal.com/tools-calculators/cin-llpin-lookup/
- LLPIN: https://www.incorpx.io/blog/llpin-llp-identification-number
- NIC versions: https://entiva.in/blog/which-industries-have-most-struck-off-companies-india/

## Run and test
Open `index.html`, or `python3 -m http.server` and visit http://localhost:8000. Tests: `node test.js`.

## Publish (create an empty public repo `cin-checker` first)
```
cd cin-checker
git init && git add . && git commit -m "CIN and LLPIN checker"
git branch -M main
git remote add origin https://github.com/simran0709/cin-checker.git
git push -u origin main
```
## Deploy (GitHub Pages)
Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save. There is no build step.
Then open https://simran0709.github.io/cin-checker/ in a private window and check: sample data, CSV, copy, phone width, no console errors.
