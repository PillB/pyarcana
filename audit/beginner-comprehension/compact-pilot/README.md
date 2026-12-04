# S01 compact visual pilot

Open [index.html](./index.html) locally. The file contains the original first S01 theory block and three SVG prototypes, each immediately after the supplied passage it explains. The comparison button toggles the three diagrams as a group. Commands, failure output, and recovery steps open with native disclosures. The only outgoing link takes a learner to the existing Session 0 terminal guide. It loads only when selected.

This is comparative design evidence under the [beginner comprehension checkpoint](../CHECKPOINT.md). It lives outside the course runtime. It does not record an authoring approval or implement a new lesson. The source matches revision `6252e548ac7286453d61137cb142c5061af80af5`.

## Initial layout

Matched Chromium 137 measurements use the same prototype file and the same body text on both sides of the comparison. All three disclosures are closed.

| Viewport width | Original text height | Compact diagram height | Added height |
|---|---:|---:|---:|
| 320 CSS px | 2,889 CSS px | 3,498 CSS px | 609 CSS px |
| 390 CSS px | 2,361 CSS px | 3,026 CSS px | 665 CSS px |
| 640 CSS px | 1,384 CSS px | 2,097 CSS px | 713 CSS px |
| 1,363 CSS px | 1,173 CSS px | 1,886 CSS px | 713 CSS px |

The prior full-height mockup added 2,103 CSS px at 390 CSS px in a separate component fixture. Its styling and baseline height differ from this fixture. Use a matched three-arm comparison before attributing that difference to disclosure. This measurement shows layout cost. Human task completion, independent transfer, and retention remain open.

## Three reviews before archiving

1. Browser and placement. Tested 320, 390, 640 and 1,363 CSS px in both themes with reduced motion. The three quotations stayed exact and each diagram followed its intended paragraph. The compare button and disclosures responded to keyboard activation. Closed and opened content had no page or disclosure horizontal overflow. Inserting an unrelated paragraph before diagram A failed its adjacency check.
2. Independent scientific and accessibility review. Rechecked the 320 CSS px dark design using Tab, Space and Enter. All three images had accessible names and all 16 labels fit their drawn boxes. The page made zero external requests on open, and the live Session 0 terminal anchor resolved. The reviewer identified two corrections. The terminal case now identifies the interpreter using `python -m pip`. The Git case explains clone’s initial branch before asking the learner to compare commits. [pip user guide](https://pip.pypa.io/en/stable/user_guide/#running-pip) · [Git clone documentation](https://git-scm.com/docs/git-clone)
3. Scope and evidence. Verified the changes are limited to audit files, and the standalone check uses the original quotes from the matching source. Repeated Chromium after the two technical corrections, including the wrong-placement mutation. Course renderer, WebKit, platform screen readers, and physical devices still need integration review.

Run the browser check after installing the repository’s locked dependencies and Chromium.

```bash
node audit/beginner-comprehension/compact-pilot/browser-check.cjs
```

Set `PW_CHROMIUM_PATH` to use a compatible installed Chromium. Set `PILOT_HTML` to point to a separate mutation fixture.
