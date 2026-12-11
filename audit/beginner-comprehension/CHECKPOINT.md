# Beginner comprehension campaign checkpoint

Baseline source commit: `6252e548ac7286453d61137cb142c5061af80af5`.

## Status and evidence

| Work | Status | Evidence or next verification |
|---|---|---|
| Register all active S01–S15 canonical subtopics and supporting theory | VERIFIED (source inventory) | [303 cards and all 120 IDs](curriculum-blocks.csv); runtime registry cross-checked independently. |
| Comprehension diagnosis for S01 opening and issue triage across S02–S15 | IN PROGRESS | [Anchors, learner errors, and acceptance probes](diagnostics.md). Every other surface still needs a walkthrough. |
| Identify navigational interventions across theory | IN PROGRESS | [48 heuristic candidates](navigation-candidates.json); inspect action context, expected screen, and adjacent tabs manually. |
| Verify the technical behavior used in S01 cases A–C | VERIFIED (Linux and local Git remote) | [Reproducible probe](s01-runtime-probe.sh), [observations](s01-runtime-probe-output.txt). Windows, macOS, live GitHub review, and cross-machine behavior remain open. |
| Place all three S01 visuals and bring them to release | BLOCKED | The approved `gpt-5.6-sol` read-only authoring launch failed before inference because the executor could not initialize its bubblewrap sandbox. The semantic HTML sketches also need an inline SVG implementation under D4 or a scoped policy decision. |
| Add a genuine terminal capture | BLOCKED | D23 approves seven named images. None shows the host operating system's terminal. Requires a specific candidate, provenance, reuse rights, and a scoped owner decision. |
| Expand educational coverage across S01–S15 | QUEUED | Organize by curricular order, one writer per section, peer review before advancement. Prioritize first-use gaps in S01–S03 and then the section-specific cases in the diagnostic. |
| Production verification | OPEN | GitHub Pages and the canonical domain reported different commits at baseline. Recheck the canonical endpoint and content on the exact release. |

## Prerequisite graph

```mermaid
flowchart TD
  B["Pinned baseline"] --> I["Source inventory"]
  I --> S["S01 opening case prototypes"]
  S --> A["Pinned author and figure policy"]
  A --> V["Rendered pilot and mutation tests"]
  V --> N["S01 to S03 navigation"]
  V --> F["S02 to S15 in curriculum order"]
  N --> R["Integrated release tests"]
  F --> R
  R --> D["Canonical deployed SHA and content"]
  V --> H["Novice transfer study"]
```

## Baseline courses and design evidence

| Comparator | Observed practice | PyArcana implication |
|---|---|---|
| [Python for Everybody](https://www.py4e.com/lessons/install) | OS-specific setup routes, browser option, and an [account-gated screenshot submission](https://www.py4e.com/assignments) | Put the first OS-specific action and success signal near the first terminal instruction. Keep the local reproducibility objective. |
| [Harvard CS50P Week 0](https://cs50.harvard.edu/python/weeks/0/) | First script, separate interface short, source, notes, and problems | Let a beginner achieve a small observable success before distinguishing every setup tool. |
| [University of Helsinki Python MOOC](https://programming-26.mooc.fi/part-1/1-getting-started/) | Tiny examples with expected output and a nearby syntax error, with exercises beside the lesson | Pair the same command with success, failure, and recovery. Ask for a new prediction to check transfer. |
| [Python Tutor](https://pythontutor.com/visualize.html) | Reversible stepping keeps source and evolving state visible together | Use step controls only where the learner needs to inspect a state change, such as local versus pushed Git history. |

Spatial contiguity ([Schroeder and Cenkci](https://eric.ed.gov/?id=EJ1186641)) supports colocating relevant explanations and figures. Segmentation findings ([Rey et al.](https://doi.org/10.1007/s10648-018-9456-4)) include benefits for system-paced segmentation, possible extra learning time and larger retention gains for higher prior knowledge. Learner-controlled steps are a hypothesis to test with complete beginners. Worked examples and faded support ([Atkinson et al.](https://doi.org/10.3102/00346543070002181)) support a worked solution before a minimally assisted transfer task. Retrieval research ([Karpicke and Blunt](https://pubmed.ncbi.nlm.nih.gov/21252317/)) supports asking the learner to reconstruct the idea before revealing feedback. Fixed learning-style matching lacks adequate evidence ([Pashler et al.](https://digitalcommons.usf.edu/psy_facpub/1765/)). These sources inform design, with no measured PyArcana effect.

The [Python venv documentation](https://docs.python.org/3/library/venv.html) distinguishes activation from explicitly executing the environment's interpreter and explains why an environment is recreated. [pip repeatable installs](https://pip.pypa.io/en/stable/topics/repeatable-installs/) describes further controls beyond pinning one package. [Git's documentation](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) separates workspace, staging, and commit history. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) frames text equivalents, keyboard, reflow, contrast, and focus checks. Preserve readable native text or a complete text-equivalent when a diagram shows more than its caption.

## Pilot decision and review

- A: use two aligned environments with the same Git revision and command. Show a successful pinned package, a missing package, the repair in the correct activated environment, and the observable rerun. A puzzle drawing alone does not carry the concrete failure or platform constraints. A sandbox increases fidelity and OS maintenance effort.
- B: use the existing course style to distinguish the GUI window, shell and selected interpreter from the separate project directory and its files. Link the existing Session 0 OS walkthrough where the learner first needs to open a terminal. An approved current screenshot, if available, can teach interface discovery alongside the diagram. A simulated interface must be marked as such.
- C: show local history before and after a push, indicate the branch copied from GitHub, and distinguish review from merge. A three-box map alone can obscure timing. A small static before/after or learner-controlled step is preferable to dragging.

Additional pre-commit conditions for the pilot: run all three *real* attachment checks against exact quotations, include paragraph-level figures in existing registry and geometry audits, and verify placement survives paragraph insertion and reordering while missing and ambiguous anchors fail visibly. Inspect light/dark, 320 CSS pixels, keyboard, reduced motion and the accessibility tree. Preserve section and progress identities.

## Novice study

Compare the current lesson and selected variants using the same objectives, project files, device access and time budget. Randomize across arms after baseline novice task and stratification by OS/device. Prespecify the proportion completing all three unaided transfer items correctly as the primary outcome. Items cover identifying an environment mismatch, identifying where the command goes, and predicting a local commit’s visibility. Score with assignment masked and set the minimum effect and sample size before enrollment. Record a fixed unaided time limit and measure later assisted completion separately. Collect item-level accuracy, incorrect actions and help requests as secondary outcomes. At seven days, reassess retention with comparable new items. Record denominators, exclusions, attrition, its treatment in analysis and uncertainty. Use a small moderated usability round to find barriers before sizing a causal study. Current evidence is technical and expert review only.

## Production baseline

On 3 December 2026 in Lima, the canonical [deployment manifest](https://pyarcana.dev/deployment.json) returned `c02960609c866f1b1f3153347768541d4b4cd9d1`; the [GitHub Pages manifest](https://pillb.github.io/pyarcana/deployment.json) returned `6252e548ac7286453d61137cb142c5061af80af5`. The site reviewer found no S01 source diff between them. In the canonical desktop browser the three exact quotations were consecutive without intervening figures. Keyboard arrow navigation set the expected theory/demo/quiz routes. Session 0 was reachable and returned to the same S01 hash. This observation is limited to the browser and canonical baseline examined.
