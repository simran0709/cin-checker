---
title: "CIN and LLPIN format research"
date: 2026-12-28
createdAt: "2026-12-28 16:03:23"
updatedAt: "2026-12-29 18:26:52"
exportedAt: "2026-12-30 23:20:01"
messageCount: 4
projectName: ""
model: "claude-sonnet-5-6"
sourceId: "fd8ea52b-dd76-3a30-9383-ebea2d9d3e7f"
tags:
  - "Claude"
  - "Obsidian"
url: "https://claude.ai/chat/fd8ea52b-dd76-3a30-9383-ebea2d9d3e7f"
---

## You

`id:261228-1603` ^261228-160323

Attachment: [Attachment.txt](attachments/CIN-and-LLPIN-format-research/Attachment%20(1).txt) `attachments/CIN-and-LLPIN-format-research/Attachment (1).txt`

---

## Claude

`id:261228-1604` ^261228-160410

I'll start with the research: checking the CIN and LLPIN formats against official and secondary sources before any code.

I found no official MCA document that defines the CIN format. A decoder site also reports that MCA has not published a public specification. So most field rules below come from secondary sources, and you should say that in your README and interview.

## CIN: 21 characters

Example of the layout (illustrative): `U 72900 KA 2020 PTC 123456`

| Position | Field | Proposed rule |
|---|---|---|
| 1 | Listing status | `L` (listed) or `U` (unlisted) |
| 2–6 | Industry (NIC) code | 5 digits |
| 7–8 | State or Registrar (RoC) code | From an allowed list |
| 9–12 | Incorporation year | 1850 to the current year (the lower limit is our assumption) |
| 13–15 | Company type | From an allowed list |
| 16–21 | Registration number | 6 digits |

**Company type codes**

| Code | Meaning |
|---|---|
| PLC / PTC | Public / Private |
| OPC | One Person Company |
| GOI / SGC | Central / State Government company |
| NPL | Section 8 (not-for-profit) |
| FTC / FLC | Foreign subsidiary, private / public (sources disagree on FLC, some say "Financial Lease Company") |
| GAP / GAT | Public / private, usually described as guarantee or association companies |
| ULL / ULT | Unlimited liability, public / private |

**State codes:** AN, AP, AR, AS, BR, CH, CT, DD, DL, DN, GA, GJ, HP, HR, JH, JK, KA, KL, LD, LH, MH, ML, MN, MP, MZ, NL, OD, OR, PB, PY, RJ, SK, TG, TN, TR, TS, UP, UR, UT, WB.

## Edge cases that are easy to miss

- **RoC codes aren't always state codes.** Pune (PN) and Coimbatore (TZ) have their own.
- **New Registrar offices.** The government announced 6 new RoCs from 16 February 2026. Secondary sources give their codes as DC, MR, ME, UW and WR. I haven't confirmed these codes officially.
- **Two spellings.** Accept OR/OD, TG/TS and UR/UT. Chhattisgarh is CT, not CG.
- **Industry codes span versions.** Older CINs follow NIC-2004, while newer forms use NIC-2008. Show the 5 digits, and don't reject or name a code without knowing its version.
- **Odd combinations.** `L` with `PTC` or `OPC` should get a warning, not a rejection.

## LLPIN

The format is three letters, a hyphen and four digits, such as `AAA-1234`. It carries no state, year, listing status or industry, so show "Not encoded". I propose marking `AAA1234` invalid and suggesting the hyphenated form. Foreign LLPs have a separate FLLPIN, which I'd report as unsupported.

## Three levels of checking

1. **Format:** correct length and character pattern.
2. **Field:** recognised codes and a plausible year.
3. **MCA registration:** whether the entity exists. **The app won't do this**, so the label should read "Valid format", not "Verified".

## Before we continue

- **Public solutions exist.** My searches turned up several GitHub repos that appear to answer this same assignment. Write your own, because reviewers may know them.
- **Spot-check the codes.** Use MCA's [Company Master Data](https://www.data.gov.in/catalog/company-master-data?filters%5Bfield_catalog_reference%5D=354261&format=json&offset=48&limit=6&sort%5Bcreated%5D=desc), especially PN, TZ and the 2026 codes. That gives you a verification step you can honestly describe.
- **Start your `ai-chats/` folder now** by saving this conversation.

Next is the architecture. My starting suggestion is plain HTML, CSS and JavaScript with no backend. **Are you happy with these rules, including rejecting an LLPIN without its hyphen?**

---

## You

`id:261229-1825` ^261229-182526

Attachment: [Attachment.txt](attachments/CIN-and-LLPIN-format-research/Attachment-ccd82830-3e6%20(1).txt) `attachments/CIN-and-LLPIN-format-research/Attachment-ccd82830-3e6 (1).txt`

---

## Claude

`id:261229-1826` ^261229-182652

I'll build the whole project now, then test it, keeping each file compact so you can explain every line in the interview.

The project is built and packaged in `cin-checker.zip`. It isn't published or deployed yet, because those steps need your GitHub account.

**Tested**
- All 15 test groups in `test.js` pass, covering the validation rules.
- In a headless browser at 1280px and 375px widths, the sample data gave 4 valid and 2 invalid. CSV download worked, with no page errors or sideways page scroll.
- I didn't test the Copy button, or how quickly the page draws a 5,000-row list. The web font was blocked during the browser test.

**A real mistake you can document:** my first stylesheet had an invalid `font` shorthand on the buttons (`font:500 14px inherit`), so browsers would have ignored it. I fixed it and reran the browser check.

**What's left for you**
1. Unzip, open `index.html`, and try Copy and a large paste.
2. Spot-check the state and RoC codes against MCA data, especially the five 2026 codes (DC, MR, ME, UW, WR).
3. Run the Git commands in `README.md`, then turn on GitHub Pages. The steps and the public URL checks are there too.
4. Export this chat into `ai-chats/`.

`INTERVIEW.md` has the demo script, likely questions and a short review against your brief. If FileSure sent separate evaluation criteria, paste them and I'll check the project against them.

Before the interview, read `validator.js` until you can explain it. A good practice change is to add a new company type code and a test for it.

Attachment: [cin-checker.zip](attachments/CIN-and-LLPIN-format-research/cin-checker%20(1).zip) `attachments/CIN-and-LLPIN-format-research/cin-checker (1).zip`

Attachment: [README.md](attachments/CIN-and-LLPIN-format-research/README%20(1).md) `attachments/CIN-and-LLPIN-format-research/README (1).md`

Attachment: [INTERVIEW.md](attachments/CIN-and-LLPIN-format-research/INTERVIEW%20(1).md) `attachments/CIN-and-LLPIN-format-research/INTERVIEW (1).md`

Attachment: [index.html](attachments/CIN-and-LLPIN-format-research/index%20(1).html) `attachments/CIN-and-LLPIN-format-research/index (1).html`

Attachment: [validator.js](attachments/CIN-and-LLPIN-format-research/validator%20(1).js) `attachments/CIN-and-LLPIN-format-research/validator (1).js`

Attachment: [script.js](attachments/CIN-and-LLPIN-format-research/script%20(1).js) `attachments/CIN-and-LLPIN-format-research/script (1).js`

Attachment: [style.css](attachments/CIN-and-LLPIN-format-research/style%20(1).css) `attachments/CIN-and-LLPIN-format-research/style (1).css`

Attachment: [test.js](attachments/CIN-and-LLPIN-format-research/test%20(1).js) `attachments/CIN-and-LLPIN-format-research/test (1).js`