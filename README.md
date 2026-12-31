# VA Decision Matrix

Clinical product communication tools for Value Analysis, by Cesar Cabriales.

Live site: https://cabriace.github.io/VA-Decision-Matrix/

## Tools

- **Decision Matrix** (`decision-matrix.html`) — score a conversion across 8 questions (clinical phase, scope, patient safety, clinical preference, financial impact, regulatory, education, urgency). Total score maps to an impact level, decision level, communication plan, templates, and audience:
  - Low (8–12): VA decides unilaterally
  - Moderate (13–18): VA + SME input
  - High (19–24): Clinical expert review
- **Clinical Phase Determination** (`phase-determination.html`) — enter a UNSPSC code to get its VA Phase/Level and description.

## UNSPSC data

Static JSON, no backend. Data is sharded by segment in `data/<segment>.json`
(each row: `[code, VA phase/level, description]`), and the page downloads only
the segment being searched. Segment 42 (medical, 4,025 codes) is loaded;
add another segment by dropping in its `data/<segment>.json` file in the same
format. `data/seg42-unspsc.json` is the original full-field source export.

## License

Apache 2.0. See [LICENSE](LICENSE).
