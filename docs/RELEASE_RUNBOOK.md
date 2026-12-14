# Release runbook: from open pull requests to pyarcana.dev, step by step

This is for the person who will **merge, test and deploy** the work waiting on GitHub. Every step
tells you, at the moment you need it:

- **Why** this step comes now.
- **What it changes**, for a learner and in the repository.
- **What you choose**, when there is a choice, and which option is recommended.
- **What to do**, then **what you should see**, then **what to do if you see something else**.

It does not replace [`workers/billing/REDEPLOY.md`](../workers/billing/REDEPLOY.md), the
click-by-click deploy guide (Cloudflare token, account ID, rollback). When a step here says
"REDEPLOY B3", open that file at the heading `### B3.` and follow it. This file adds the release
plan around it: what is being shipped, in which order, and how to check each change.

`tests/adversarial/release-runbook.test.mjs` holds this file to the repository: every path, every
`npm run` script and every REDEPLOY step it names must exist.

---

## 0. The picture in one minute (ELI5)

There are three places, and a change travels through them in order:

```
 your computer ──git push──▶  GitHub  ──redeploy.sh──▶  Cloudflare (pyarcana.dev)
 (where code is edited)       (where code is reviewed     (what learners actually see)
                               and merged into main)
```

- A **pull request (PR)** is a proposal to change `main`. Nothing a learner sees changes when a PR
  is opened, reviewed, or even merged.
- **Merging** a PR puts its changes into `main`, the shared official version. Two things follow
  automatically: the **Tests** workflow runs, and if it passes, the **Deploy to GitHub Pages**
  workflow publishes a *preview* at <https://pillb.github.io/pyarcana/> (accounts always off).
- **Deploying** puts `main` on **pyarcana.dev**. It is never automatic: the owner runs
  `workers/billing/scripts/redeploy.sh` from Terminal. Until then, learners keep the old version.
- **Rolling back** puts the previous version back on pyarcana.dev (REDEPLOY R1, in the dashboard,
  about one minute, no token).
- **Stacked PRs**: PR B "stacked on" PR A was opened against A's branch, not against `main`, so its
  page shows only B's own changes. Merge A first; then B is retargeted to `main` (GitHub does it
  when A's branch is deleted, or you change B's base by hand: **Edit** next to the PR title).

Each site tells you which commit it serves at `/deployment.json`:

```
curl -s "https://pyarcana.dev/deployment.json?v=$(date +%s)"
curl -s "https://pillb.github.io/pyarcana/deployment.json?v=$(date +%s)"
git fetch origin && git rev-parse origin/main
```

`git_sha` is the commit. If pyarcana.dev's `git_sha` differs from `origin/main`, production is
behind `main`. `python3 scripts/deployment_parity_audit.py --url https://pyarcana.dev/deployment.json`
says the same thing in a sentence.

---

## 1. Where things stood when this runbook was written (7 Dec 2026)

Re-check before you start; these lines go stale as soon as anything merges.

| Place | Commit | Meaning |
|---|---|---|
| pyarcana.dev | `c0296060` (merge of PR #209) | Production is **one merge behind `main`**: PR #211 (S27 review fixes) is merged but not deployed. |
| GitHub Pages preview | `6252e548` | Same as `main`. |
| `main` | `6252e548` (merge of PR #211) | |

Open PRs, in the order this runbook ships them:

| PR | What a learner would notice | Stacked on | CI on its head | Recommendation |
|---|---|---|---|---|
| [#212](https://github.com/PillB/pyarcana/pull/212) | The S17 capstone (CP-N2-A) rebuilt: real tests instead of `assert True`, one data schema, a contract taken from the S17 "Tú haces". | `main` | 10/10 green | Ship |
| [#213](https://github.com/PillB/pyarcana/pull/213) | The S21 reporting capstone (CP-N2-B) rebuilt the same way. | #212 | runs after retarget to `main` | Ship after #212 |
| [#214](https://github.com/PillB/pyarcana/pull/214) | The S26 RPA capstone (CP-N2-C) rebuilt; `rpa.run(job)` now exists. | #213 | runs after retarget to `main` | Ship after #213 |
| [#215](https://github.com/PillB/pyarcana/pull/215) | Badges: each capstone project is its own pass/fail gate (no averaging), and each badge requires the section that teaches what it certifies. Two badges renamed (same ids). | `main` | 10/10 green | Ship (no shared files with #212–#214) |
| [#220](https://github.com/PillB/pyarcana/pull/220) | S01 opening block (`#setup`) gets three figures right after the paragraphs about reproducibility, the terminal and `.venv`, and Git/GitHub. | `main` | 10/10 green | Ship |
| [#226](https://github.com/PillB/pyarcana/pull/226) | Nothing on the site. Adds `audit/beginner-comprehension/visual-atlas-v5/`, the source of the visual-options atlas. | #220 | runs after retarget | Merge, or keep open until the figures are chosen (your call, §3.6) |
| #216–#225 (drafts) | Nothing on the site except #218 (a stricter lint gate) and #217 (a policy link). Audits, atlas V1–V4 and a pilot study, made by Codex. | various | #218 green | Optional (§3.7) |

Files touched by more than one PR: #212, #213 and #214 share 7–8 files (expected: they are a stack),
and #218 shares `docs/agents/lessons.md` with #212/#213. #215 and #220 share no file with any of
them, so their order relative to the stack does not matter.

---

## 2. Before merging anything

### 2.1 Check you are signed in as the owner

**Why now:** merging and changing a PR's base need the account that owns the repository.

**Do:** open <https://github.com/PillB/pyarcana>; the avatar at the top right must be `PillB`.

**If not:** avatar → **Sign out**, sign in as `PillB`.

### 2.2 Note what is live, so you can tell later what changed

**Why now:** after the deploy you will compare against this. It is also your rollback target.

**Do:** run the three commands in §0 and write down pyarcana.dev's `git_sha`.

**You should see:** a short JSON with `git_sha`, `section_count: 52`.

---

## 3. Merge, one PR at a time

For every PR below the routine is the same. Read it once here; each step only adds what is
specific.

> **The merge routine**
> 1. Open the PR. Scroll to the bottom box.
> 2. **Checks**: every line green ✓. A yellow dot means still running: wait. A red ✗: do not merge;
>    open **Details** on that line, read the first error, and ask for a fix in the PR's thread.
> 3. **Conflicts**: if the box says "This branch has conflicts", do not merge; ask for the base to
>    be merged into the branch (never a force-push).
> 4. **Review required**: if the box says a review is required and you are the only maintainer,
>    GitHub shows a checkbox for admins, *Merge without waiting for requirements to be met*.
>    Use it only after steps 2 and 3 are clean.
> 5. Click **Merge pull request** (or **Squash and merge** if that is the repository's default),
>    then **Confirm**. You should see the purple **Merged** label.
> 6. Click **Delete branch** only for the last PR of a stack (deleting a lower branch first
>    makes GitHub retarget the next PR to `main` automatically, which is what you want, but only
>    after it has merged).
> 7. Open **Actions → Tests**: the run for the merge commit must turn green before you merge the
>    next PR. A red run on `main` means the combination broke something: stop and fix it before
>    merging more.

### 3.1 PR #212: the S17 capstone

**Why first:** #213 and #214 are built on top of it.

**What it changes:** `course-state/capstones/`, the CP-N2-A starter, tests and brief, the capstone
catalog (`src/lib/capstones/catalog.ts`), and the CI workflow that runs capstone tests.

**Do:** the merge routine. **Do not delete** `p12-cpn2` yet.

**After merging, check:** PR #213's page now says it wants to merge into `p12-cpn2`. Click
**Edit** (next to the title) → change base to `main` → **Change base**. Its checks run again on the
new base: wait for green.

### 3.2 PR #213: the S21 capstone

**What it changes:** the CP-N2-B package (`build_docx`, `build_pdf`, a Jinja KPI template) and
its tests.

**Do:** wait for green after the retarget (CI only runs on PRs into `main`, so this is its first full run), then the merge routine. Then retarget #214 to `main`
the same way and wait for green.

### 3.3 PR #214: the S26 capstone

**What it changes:** the CP-N2-C package, with a real `rpa.run(job)`, an allowlist, redacted logs
and rollback.

**Do:** the merge routine. Now delete the three `p12-cpn2*` branches.

### 3.4 PR #215: badges

**What it changes:** `src/lib/eligibility/` (badge catalog, claim contracts) and the badge notice page (`src/app/badge-notice/page.tsx`): eligibility (the lowest project score is the capstone
component, not the average), badge texts and their required sections. **Learner-visible:** two
badge names change; badge ids, and therefore earned progress, stay the same.

**Choose:** ship now (recommended: CI is green and it touches no file the stack touches), or
hold it if you want to read the new badge copy first (it is listed in the PR description).

**Do:** the merge routine.

### 3.5 PR #220: S01 figures

**What it changes:** `src/lib/course/sections/s01-setup.ts` gains `figures: [...]` in the first
theory block, three new components in `src/components/course/figures/`, and a small
`SectionView.tsx` change that places a figure after a given paragraph. No ids change, so
learner progress is untouched.

**Do:** the merge routine.

**Check on the preview** after the Pages deploy turns green: open
<https://pillb.github.io/pyarcana/#setup>. In the first block ("Dos equipos, dos unidades, una
nave perdida") you should see a figure after paragraph 2 (Nairobi/Berlín), one after paragraph 3
(terminal, shell, `.venv`) and one after paragraph 4 (commit, push, clone). On a phone-width
window (narrow the browser to about 400 px) each figure must still be readable without
sideways scrolling of the page.

### 3.6 PR #226: the visual-options atlas sources

**What it changes:** only files under `audit/beginner-comprehension/visual-atlas-v5/`. Nothing
learners see.

**Choose:**
- **Merge now** (recommended if you want the evidence on `main`): after #220 merges, change
  #226's base to `main` (Edit → base `main`), wait for green, merge.
- **Keep open** until you have picked figures in the atlas: the chosen figures will be built on
  top of it, and the PR will then carry both the evidence and the course changes.

### 3.7 Draft PRs #216–#225 (optional)

They were made by another agent (Codex) and are drafts: GitHub will not merge a draft until it is
marked **Ready for review**.

| PR | What it is | Recommendation |
|---|---|---|
| #218 | Stricter complexity gate (per function, not only a total). CI green. | Worth shipping after a review; it may conflict on `docs/agents/lessons.md` if #212/#213 merged first: then ask for a base merge. |
| #217 | Makes the Claude policy link portable. Waiting for your approval to change a protected test. | Decide in its thread. |
| #216, #219, #221–#225 | Audit documents, atlas V1–V4, pilot study kit. | Not needed for the deploy. Atlas V5 (#226) supersedes V1–V4. Close or keep as records. |

---

## 4. Check `main` on your own computer (optional but recommended)

**Why now:** CI already ran these, but this is the exact combination you are about to deploy. It
takes a while; skip it if every merge's **Tests** run is green and you are short of time.

In the folder you edit in (not the deploy folder), after `git checkout main && git pull`:

| Command | What it proves | If it fails |
|---|---|---|
| `bun install --frozen-lockfile` | Dependencies match the lockfile. | Delete `node_modules`, run again. |
| `npm run lint` | No lint errors, including `audit/` tools. | Read the first file:line it names. |
| `npm run test:v3` | Section structure and invariants (52 sections, ids). | A section lost or renamed an id: do not deploy. |
| `npm run test:ux-gates` | Glossary first use, no raw identifiers, contrast, i18n parity. | The message names the section and term. |
| `npm run test:python-content` | Every lesson snippet runs and prints what it promises. Needs `.venv-content` (Python 3.12); without it the result is not valid. | The report names the block. |
| `npm run test:course-complete` | Every section has its theory, demos and exercises. | |
| `node scripts/complexity_gate.mjs` | No function got more complex than the baseline allows. | It names the function. |
| `npm run test:static-journeys` | The browser journeys CI runs, locally. | It names the journey and step. |

**You should see:** each command ends without `FAIL`. A line saying `REFUSED` means the check
could not run (for example the wrong Python); that is not a pass.

---

## 5. Deploy to pyarcana.dev

From here, follow [`workers/billing/REDEPLOY.md`](../workers/billing/REDEPLOY.md). This list says
why each step is there, so you know what you are choosing.

| REDEPLOY step | ELI5: what it is for | Your choice here |
|---|---|---|
| **B1** | Confirms `main` is green on GitHub and the preview looks right. Everything you deploy is `main`, nothing else. | None. Use the §3.5 preview check for S01. |
| **B2** | Checks `node`, `bun` and `git` exist on your computer. | None. |
| **B3** | Moves to the separate deploy folder (`pyarcana-deploy`) and updates it to `main`. You deploy from a clean copy so half-finished edits never go live. | None. |
| **B4** | Copies your Cloudflare account ID, the "which account" answer the script asks for. | None. |
| **B5** | Makes a short-lived Cloudflare token, a temporary key that lets the script upload the site. You delete it at D3. | None. |
| **B6** | Checks Bot Fight Mode is off (it would block the site's own API calls). | None. |
| **B7** | Checks Google sign-in's audience. | None, unless sign-in changed. |
| **B8** | **Choose** whether new sign-ups are OPEN or CLOSED in this deploy. | Keep what is live now unless you decided to change it. |
| **D1** | Runs `redeploy.sh`: updates to `main`, installs, asks for the account ID and token, builds the site, uploads it, and waits until pyarcana.dev serves the new commit. **Write down the `Deploying:` commit.** | Answer its prompts as REDEPLOY describes. `STOP` or `REFUSED` means nothing changed; fix that one thing and run it again. |
| **D2** | Checks the live site: commit, health, sign-in, headers, pages. | None. Then do §6. |
| **D3** | Deletes the token so it cannot be reused. | None. |

---

## 6. Check what this release changed, on pyarcana.dev

**Why now:** D2 proves the site is up and is the right commit. These checks prove the changes
in this release reached learners.

1. **Commit:** `curl -s "https://pyarcana.dev/deployment.json?v=$(date +%s)"`: `git_sha` equals
   the D1 `Deploying:` commit and `git rev-parse origin/main`.
2. **S01 figures (#220):** open <https://pyarcana.dev/#setup> in a private window. Same check as
   §3.5: three figures in the first block, after paragraphs 2, 3 and 4, readable at phone width
   and in dark mode (sun/moon button at the top).
3. **Capstones (#212–#214):** open S17, S21 and S26; each section's capstone link opens its
   brief. In the repository, `capstone_validation/` holds the package each brief points to.
4. **Badges (#215):** open <https://pyarcana.dev/badge-notice>: it states that each capstone project is its own gate. On the badges view, the two renamed badges show their new
   names; an existing learner's earned badges are still there (ids unchanged).
5. **Routes:** `BASE=https://pyarcana.dev node scripts/hash_route_entry_check.mjs`: must end
   with 0 failures.

**If anything is wrong:** REDEPLOY **R1** puts the previous version back in about a minute.
Then open an issue or tell the team which check failed, with the URL and what you saw.

---

## 7. Words used here

| Word | Meaning |
|---|---|
| `main` | The official version of the code on GitHub. |
| commit / SHA | One saved version; its SHA is its id (e.g. `6252e548`). |
| CI / Checks / Actions | GitHub running the tests automatically on every PR and on `main`. |
| Preview | <https://pillb.github.io/pyarcana/>, built from `main` with accounts off. |
| Production | <https://pyarcana.dev>, updated only by `redeploy.sh`. |
| Retarget | Changing the branch a PR wants to merge into. |
| Rollback | Putting the previous production version back. |
