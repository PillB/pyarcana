# Extra brief for batch b1 — the three mandatory S01 case studies (owner's own proposals)

The owner quoted three consecutive paragraphs of the S01 opening block (#setup, block 0, paragraphs 1–3).
PR #220 already ships one figure per paragraph (S01-repro-two-machines, S01-terminal-shell-venv,
S01-commit-push-clone; PNGs in /tmp/work/cur/). Read their sources in
/home/user/pyarcana/src/components/course/figures/S01*.tsx and the evidence in
/home/user/pyarcana/audit/beginner-comprehension/ (s01-visual-cases.md, s01-runtime-probe-output.txt,
s01-original-quotations.txt, s01-pilot-checkpoint.md). Known weaknesses of the current three, seen in
today's renders: they are text-heavy boxes (mostly commands), case A shows the fix but not the
*cause* visually, case B shows only macOS/Linux activation and no "how do I even open the terminal",
the `.venv/` label touches its box edge, and case C has no picture of "internet / another computer".

Owner's proposals you MUST include as one of the three options (improve them, don't drop them):
- Case A (S01-repro-two-machines): the same project on two computers; on one, the setup pieces fit
  together like **puzzle/LEGO pieces** and produce the documented result; on the other they don't fit and
  the project fails. Must show: two people get the same project; each rebuilds an environment on their
  own computer; compatible environment → expected test result; missing or incompatible dependency or
  interpreter → failure; the learner can identify the mismatch, fix it and rerun. Show the actual
  causal difference (e.g. a missing piece `requests==2.32.3`, or Python 3.8 vs ≥3.12), not just ✗/✓.
  The analogy must NOT imply that matching names in requirements.txt alone guarantees reproducibility
  (versions, Python version, OS/platform wheels) — label where the analogy breaks.
  Other options to consider: annotated side-by-side; interactive "build the environment" stepper.
- Case B (S01-terminal-shell-venv): an **annotated desktop** with a terminal / Windows Command
  Prompt-or-PowerShell window, highlighted regions naming each component, and the virtual environment
  drawn as an isolated space on the computer (a folder on disk, NOT inside the window). Distinguish:
  desktop, terminal app/window, shell running inside (PowerShell / bash / zsh), python interpreter,
  project folder, .venv directory, packages inside .venv, requirements.txt, pip's install action,
  the script run, its output. Show where commands are typed, which program interprets them, what changes
  on disk, what the learner should see. Windows + macOS/Linux activation must both be correct:
  Windows PowerShell `.venv\Scripts\Activate.ps1` (or `.venv\Scripts\activate`), macOS/Linux
  `source .venv/bin/activate`. A person who has never opened a terminal must see where to begin.
  Compare: annotated desktop schematic (owner's), static spatial/layer diagram, learner-controlled
  progressive stepper.
- Case C (S01-commit-push-clone): **computer A → internet → GitHub (cloud) → computer B**. Show:
  working folder vs local history (commits), commit = local, push = publish to the remote, GitHub
  remote repository, clone = full history copy (not a zip download), branch ≠ unrelated copy,
  PR = request for review of pushed commits on a branch (not a file upload), reviewing ≠ merging.
  Do not imply GitHub receives every local change automatically, nor that a PR is needed to save a
  commit locally. The word "merge" was deliberately avoided in S01's opening block (not taught yet):
  if you show "integrar", gloss it. Compare: network/cloud journey map (owner's), commit timeline with
  branch + PR, stepper.

Verify with real git (git init, commit, a bare repo as stand-in remote, push, clone, branch) and real
venv/pip runs where you show output; pip may be offline — if `pip install requests` fails for network
reasons, reuse the vendored probe transcript and cite its path in `verification`.
