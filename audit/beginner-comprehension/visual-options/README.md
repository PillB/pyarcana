# S01–S15 visual alternatives atlas

Run `build.py` below and open the generated `index.html` directly. It is a single, self-contained HTML file with the full source text of every theory paragraph and three selectable compositions per paragraph. Search, section, block, and paragraph selectors navigate the 1,065 entries. The JSON download stores choices by stable section, block, and paragraph position. Positions must be reconciled against the source if a future revision reorders blocks.

The three specially designed cases are the opening S01 paragraphs 2–4. All other cards are explicitly labeled preliminary composition sketches. They reframe exact source fragments without claiming the ordering implies a cause, procedure, or equivalence. Teaching improvements and media placement require a separate editorial decision. The option to keep prose alone is always available in that decision. This file is an audit artifact and does not alter the learner-facing course.

The pinned source is the [curriculum inventory](../curriculum-blocks.csv) at `6252e548ac7286453d61137cb142c5061af80af5`. `build.py` parses active theory blocks, joins them to inventory records by source line and heading, rejects changed paragraph contents through a SHA-256 digest, and checks the expected 303 blocks and 1,065 paragraphs. Its source text is embedded as JSON with HTML script delimiters escaped. Browser rendering inserts source fragments through `textContent`. The digest covers the paragraph text, while the inventory identifies the existing figure, screenshot, block, and source position.

```bash
python3 audit/beginner-comprehension/visual-options/build.py
python3 audit/beginner-comprehension/visual-options/build-check.py
node audit/beginner-comprehension/visual-options/browser-check.cjs
```

`PW_CHROMIUM_PATH` chooses an installed compatible Chromium. The negative build check changes a paragraph without changing its line or count and requires the digest gate to reject it. Browser checks cover four viewport widths, 303 blocks and 120 subtopics, navigation, three alternatives, a command and filename splitting probe, S15, empty search, export contents, names, horizontal overflow, script errors, and unexpected network requests. An actual learner study is still needed to determine which diagrams improve understanding. No learner outcome is claimed.

## Three review rounds

1. **Source fidelity and teaching.** An independent reviewer found that splitting on every period corrupted `requirements.txt` and inline commands. Sentence extraction now respects inline code and filenames, and a command probe fails on the original splitter. The same review found that 1,062 entries show composition variations, which are labeled as such in the gallery.
2. **Mutation and navigation.** An independent coverage review found that the initial generator accepted changed paragraph text with the same length of the array. The pinned digest now refuses that mutation. Browser checks cover empty search, export content and data coverage.
3. **Responsive and accessibility.** Chromium checks four widths from 320 to 1,363 CSS pixels, accessible names, overflow, external requests, and navigation into S15. This is not a screen-reader, WebKit, physical-device, or human-learning outcome test.
