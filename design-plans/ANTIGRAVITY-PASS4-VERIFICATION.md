# Sentinel Pass 4 Verification — Execution Evidence, Matrix & Metrics

**Status:** PASS (`overallPass: true`; Gate 1 `9/9` sequential runs passed; Gate 2 Reviewer Shard 1, Reviewer Shard 2, and Empirical Challenger all passed)
**Working Tree:** `d:\Downloads\Sentinel new version`
**Generated From:** `GATE_RESULT.md` (`2026-12-15T08:26:14Z`), `pass4a-results.json` (`2026-12-15T07:15:14.450Z`), `pass4b-results.json` (`2026-12-15T06:24:00.255Z`), `pass4c-results.json` (`2026-12-15T07:47:21.589Z`), `ledger-results.json`, and `journeys-results.json`

This document records the complete Gate 1 and Gate 2 verification evidence for Sentinel Pass 4 (`P0.1`–`P0.4` and `P1.1`–`P1.5`). Every metric, row, and status comes directly from the executed result logs and JSON artifacts produced against the unchanged final build.

---

## 1. Verification environment and mock scope

All browser and headless Node checks ran sequentially on Windows (`win32`) against the compiled TypeScript output and inlined `harness.html` artifact, with external network requests to live AI providers disabled and intercepted.

- **Runtime platform:** Windows (`win32`), Node `v24.14.1`.
- **Browser renderer:** Headless Chromium with SwiftShader software WebGL (`--use-angle=swiftshader --enable-unsafe-swiftshader`). Software WebGL rasterization runs substantially slower than hardware GPU rendering, so timing tables separate DOM/state execution from SwiftShader `requestAnimationFrame` settlement.
- **Network isolation:** Test harnesses intercept external requests (`api.openai.com`, `api.anthropic.com`) and vendor Three.js locally from `node_modules/three/`. All runs recorded `externalNetworkRequests: []` (`0` external requests).
- **Scripted simulation versus mocked AI calls:**
  - **Deterministic playback and direct time-jumps:** `ScenarioPlayer` (`setTime(t)` and `Space` live playback) executes pre-generated local scenario fixtures under `data/scenarios/` (`standby.json`, `small-incident.json`, `contain.json`, `falsepos.json`, `wui-breakout.json`), including simulated TAK sync (`✓ TAK synced (sim · vN)`) and exercise clock holds.
  - **Mocked AI provider calls:** Asynchronous `Why?` and `#cmd` integration tests configure a scripted mock fetcher via `window.__sentinelTestFetcher` and `AiConfig.fetcher` in `talonAgent.ts` to test abort, out-of-order cancellation, tool rounds, HTTP `429`/`500` fallbacks, and truth-guard validation without calling live LLMs.

---

## 2. Gate 1 and Gate 2 summary

All nine sequential Gate 1 command runs passed with exit code `0` on the unchanged `.ts`, `.css`, and `data/scenarios/*.json` build, followed by unanimous `PASS` verdicts across all three Gate 2 independent audits.

| # | Gate / Check | Command / Scope | Exit Code | Result / Counts | Notes |
|---|---|---|---|---|---|
| 1 | Gate 1 · TypeScript | `npm run typecheck` (`tsc --noEmit -p .`) | `0` | PASS (12 s) | Zero compiler errors |
| 2 | Gate 1 · Build | `npm run build` (`node tools/build.mjs`) | `0` | PASS (`terrainEngine.js` 237.7 KB, `scenarioFixtures.js` 13.9 KB, `scenarioPlayer.js` 38.8 KB) | Re-inlined into `harness.html` |
| 3 | Gate 1 · Core Verify | `npm run verify` (`node tools/verify.mjs`) | `0` | PASS (`45/45` checks) | Includes `axe-core`, `zero-raw-hex`, `red discipline`, `--text-4` contrast, `0` console errors |
| 4 | Gate 1 · Branches | `node qa/sentinel-journey-branches.mjs` | `0` | PASS (`options: 45`, `accepted: 43`, `recorded: 42`, `earlyAttempts: 45`, `lateAttempts: 43`, `omissions: 19`, `autopilot: 5`, `compound: 10`) | Headless decision-branch invariant coverage |
| 5 | Gate 1 · E2E | `npm run e2e` (`node tools/e2e.mjs`) | `0` | PASS (`35/35` checks) | Includes `W1`–`W6`, `F1`–`F3`, `V1`–`V5`, `B1`, `0` console errors |
| 6 | Gate 1 · Challenger Probes | `node qa/antigravity-pass4/challenger-probes.mjs` | `0` | PASS (`15/15` probes, `0` failed) | `6` P0.2, `6` P1.4, `3` static compile/CSS/isolation probes |
| 7 | Gate 1 · Pass 4A | `node qa/antigravity-pass4/verify-pass4a.mjs` | `0` | PASS (`22/22` checks, `0` failed) | `pass4a-results.json`; `pageErrors: []` |
| 8 | Gate 1 · Pass 4B | `node qa/antigravity-pass4/verify-pass4b.mjs` | `0` | PASS (`11/11` checks, `0` failed) | `pass4b-results.json`; `pageErrors: []`, `externalNetworkRequests: []` |
| 9 | Gate 1 · Pass 4C | `node qa/antigravity-pass4/verify-pass4.mjs` | `0` | PASS (`overallPass: true`; `45/45` ledger, `25/25` journeys, `12/12` viewports, `6/6` `axe-core` states with `0` violations, `6` timing suites `n=5`) | 38 m 54 s; `pageErrors: []`, `consoleErrors: []`, `externalNetworkRequests: []` |
| 10 | Gate 2 · Audit | Reviewer Shard 1 | — | PASS | Code/contract verification across core modules |
| 11 | Gate 2 · Audit | Reviewer Shard 2 | — | PASS | Cross-surface and accessibility verification |
| 12 | Gate 2 · Audit | Empirical Challenger | — | PASS | Independent headless probe verification |

Runtime diagnostics across all emitted JSON artifacts recorded zero errors and zero external calls.

| Artifact | `pageErrors` | `consoleErrors` | `externalNetworkRequests` |
|---|---|---|---|
| `qa/antigravity-pass4/pass4a-results.json` | `0` (`[]`) | *(not emitted in schema; asserted `0` in `verify`/`e2e`)* | *(not emitted in schema)* |
| `qa/antigravity-pass4/pass4b-results.json` | `0` (`[]`) | *(not emitted in schema; asserted `0` in `verify`/`e2e`)* | `0` (`[]`) |
| `qa/antigravity-pass4/pass4c-results.json` | `0` (`[]`) | `0` (`[]`) | `0` (`[]`) |

---

## 3. Pass 4A evidence (`P0.1`–`P0.4`)

Pass 4A verification (`qa/antigravity-pass4/verify-pass4a.mjs` → `qa/antigravity-pass4/pass4a-results.json`) passed `22/22` checks with `0` page errors and captured `8` screenshots under `qa/antigravity-pass4/pass4a/`.

### 3.1 `P0.1` — Keyboard eligibility and `Summary` versus `Review` isolation (`12/12`)

Every `1`–`9` and `Alt+1`–`Alt+9` execution path respects DOM visibility, active tab mode, blocking overlays, editable inputs, and viewport scroll bounds.

- **Blocked contexts (`0` committed decisions):** `p01-log-tab-blocks-123` (`cardsHidden: true`), `p01-summary-tab-live-blocks-123` (`tabLabel: "Summary"`, `mode: "LIVE"`, `cardsHidden: true`, `composerHidden: true`, `hasHindsight: false`, `hasReplay: false`, `hasEnterReviewBtn: true`), `p01-expanded-thread-blocks-123`, `p01-blocking-chrome-popover-probe-overlay-blocks-1`, and `p01-alt1-blocked-in-summary-log-popover-dissent`.
- **Offscreen option handling:** `p01-offscreen-option-reveals-without-committing` pressed `1` while the option button sat above `#wstage`'s scroll top (`btnTop: 73.77`, `wsTop: 254.25`), producing `committed: false`, `decisions: 0`, and the toast `"Revealed option — press key again or click to confirm"`.
- **Formal Review (`R`) and `S-04` preemption protection:** `p01-formal-review-R-and-tab-isolation-and-exit` verified transition to `REVIEW` (`timelineHidden: false`, `hasHindsight: true`, `hasReplay: true`), tab switching with `0` commits, and exit back to `LIVE` (`tabLabel: "Summary"`). `p01-record-mode-S04-R-protected` verified `falsepos` `REPLAY` mode stays protected across `R` presses (`uiBookmark: true`, `decisions: 0`, `totalElapsedMs: 7116`).
- **Valid commits and editable inputs:** `p01-collapsed-T-allows-visible-1-commit` verified `1` commits visible `plan:authorize` (`route-a`, `planVersion: 1`) when collapsed via `T`; `p01-focusgate-reveals-without-committing` revealed `Thread` without committing; `p01-input-focus-cmd-and-dissent-literal-1` confirmed literal `"1"` inside both `#cmd` and `#dissentText`; and `p01-latch-guard-aborts-on-mode-or-incident-change` aborted the 180 ms commit latch on both `REVIEW` entry and `standby` switch (`committed: false`, `decisions: 0`).

### 3.2 `P0.2` — Historical event matrix, export truth, and Challenger probes (`6/6` + `6/6` Challenger P0.2)

Event-time snapshots preserve original authorizations, receipts, recommendations, and non-evacuation labels across revisions, rejections, expiries, rewinds, and exports.

- **`p02-node-approve-revision-preserves-a-v1-history`:** Approving Route B `v2` preserved `plan` issuance at `at: 6.5`, `ackAt: 6.65`, `issuedAt: 6.75`, `route: "route-a"`, `version: 1`, `hasRoutes: true`, and `talon.review(7)` kept both `rec` and `choice` as `"Authorize P-1 · Route A (v1)"`.
- **`p02-node-reject-and-expire-revision-preserves-history`:** Verified `rejectOk: true` and `expireOk: true`.
- **`p02-node-rewind-branch-and-op-draft-v2-v3`:** Rewinding and branching (`op_draft_*` `v2` and `v3`) preserved `issV2` (`route-b`, `version: 2`), `issV3` (`route-a`, `version: 3`), and matching `ReviewRow.versionAtDecision` values (`rewindOk: true`, `opDraftOk: true`).
- **`p02-gate2-autopilot-syncEvac-dynamicDraft-regression`:** Verified autopilot `DecisionSnapshot` versions (`planVersion: 1` for `plan`, `planVersion: 2` for `draft`), `syncEvacBoard()` staying `"revision-pending"` at `90.5 + 0.27` and transitioning to `"issued"` at `90.5 + 0.3`, and fractional dynamic draft lookup (`dynId: "op_draft_2500_route-a"`, `prePrimary: "route-b"`, `prePlanVersion: 2`, `planVersion: 3`).
- **`p02-browser-export-scheduled-vs-observed-and-immutable-history`:** Verified live browser `.json` and `.md` exports at `t = 6.52` (`agencyReceiptStatus: "scheduled"`, `scheduledAgencyReceiptAt: 6.65`, `publicIssueStatus: "scheduled"`, `scheduledPublicIssuedAt: 6.75`) and at `t = 116` (`authorization.route: "route-a"`, `version: 1`, `agencyReceiptStatus: "received"`, `publicIssueStatus: "issued"`, alongside `revision.route: "route-b"`, `version: 2`, `agencyReceiptAt: 90.7`, `publicIssuedAt: 90.8`).
- **`p02-contain-s03-notify-send-no-p1-v1-or-public-alert`:** Confirmed `S-03` `notify:send` reports `hasRoutes: false`, `route: null`, `version: 0`, `agency: "County Fire Authority"`, and renders `"Local authorization · Report the fire to the county authority"` without `P-1 v1` or public evacuation strings.
- **Challenger `P0.2` headless probes (`6/6` passed in `challenger-probes.mjs`):** `p02-multibranch-rewind-and-op-draft-v2-v3-issued-review-markers`, `p02-multibranch-rev-local-revised-log-matches-approved-route`, `p02-route-override-dissent-consistency-review-vs-dissents`, `p02-rewind-route-a-v1-preserved-across-b-v2-approval`, `p02-non-evacuation-scenarios-zero-p1-evac-leakage`, and `p02-boundary-at-ackAt-issuedAt-until-epsilon`.

### 3.3 `P0.3` — `Pin dual` geometry, hit-testing, and map inset framing (`1/1`)

Under `p03-pin-dual-visible-interactive-across-widths`, enabling **Pin dual** reparented `#cards` directly under `#app`, kept `#cards` clear of `#panel`, updated `engine.getViewInsets()`, and passed `document.elementFromPoint(...)` center hit-tests on both **Authorize** and **Reject** across all three supported wide widths.

| Viewport | `cardsParentId` | `#cards` Rect (`x, y, w×h`) | `#panel` Rect (`x, y, w×h`) | `nonOverlapping` | `insets` (`t / r / b / l`) | `Authorize` / `Reject` `hitContainsBtn` |
|---|---|---|---|---|---|---|
| `1680×1050` | `app` | `824, 72, 376×897.77` | `1212, 72, 400×900` | `true` | `66 / 862 / 68 / 0` | `true` / `true` |
| `1920×1080` | `app` | `1064, 72, 376×897.77` | `1452, 72, 400×930` | `true` | `66 / 862 / 68 / 0` | `true` / `true` |
| `2560×1440` | `app` | `1704, 72, 376×897.77` | `2092, 72, 400×1290` | `true` | `66 / 862 / 68 / 0` | `true` / `true` |

After collapsing via `T` (`panelShut: true`, `cardsHidden: false`), `#cards` stayed visible and clickable; toggling **Pin dual** off restored `cardsParentId: "wstage"` and `insets.right: 474`; pressing `Enter` committed `plan:authorize` (`route-a`).

### 3.4 `P0.4` — Dissent draft, caret, literal typing, and expiry retention (`3/3`)

Draft preservation checks verified uninterrupted typing, synchronous caret/selection restoration, and read-only expiry retention.

- **`p04-dissent-draft-caret-focus-preserved-across-ticks-and-ui`:** Preserved `"Field report — check flank"`, `activeId: "dissentText"`, `selectionStart: 6`, and `selectionEnd: 12` across `t = 6.4`, `6.7`, and `7.1`, retained text across chrome toggles, and kept `"Holding pending scout"` focused in `#dissentText` when an urgent item arrived in `#urgentStrip`.
- **`p04-literal-typing-wind-quiet-east-and-explicit-chip`:** Typing `"wind quiet east"` into `#dissentText` produced exact literal text (no `q`/`w`/`e` chip hijack), and clicking a `.dchip` button appended `"Field / radio intel supersedes the projection."` while keeping focus on `#dissentText`.
- **`p04-expiry-retains-readonly-note-blocks-late-answer-no-leak`:** Passing `t = 16` displayed `.card.expired-notice` with read-only note `"Unsent wind concern"`, returned `{ ok: false, reason: "Decision window expired — late response was not recorded." }` from late `talon.answer()`, and left `0` expired notices or `#dissentText` nodes after switching to `standby`.

---

## 4. Pass 4B evidence (`P1.1`–`P1.5`)

Pass 4B verification (`qa/antigravity-pass4/verify-pass4b.mjs` → `qa/antigravity-pass4/pass4b-results.json`) passed `11/11` checks with `0` page errors, `0` external network requests, and `10` screenshots under `qa/antigravity-pass4/pass4b/`.

- **`P1.1` — Incident isolation & bookmark round-trip (`2/2`):**
  - `p11-isolation-across-scenario-switch-and-fresh-reentry` verified simulated TAK sync (`✓ TAK synced (sim · v0)` / `Synced (sim)`) in both Authority popover and Crew Deck bridge, suppressed an in-flight `3800 ms` hail toast across incident switch, cleared `#cmd` (`""`), hid `#deckPanel`, and restored default collapsed COA state on fresh re-entry.
  - `p11-preemption-bookmark-roundtrip-preserves-s05` verified `?boot=record` S-04 ↔ S-05 preemption round-trip restores `sit: "wui-breakout"`, `#cmd` draft `"S-05 live resume draft"`, committed `plan:authorize` (`route-a`, `planVersion: 1`), and scoped `✓ TAK synced (sim · v1)`.
- **`P1.2` — `REC` vs `SEL` alignment (`1/1`):**
  - `p12-rec-vs-sel-route-b-authorize-and-audit-trail` verified selecting Route B keeps `REC` on COA A and `SELECTED` on COA B (`briefRows`: `REC` vs `SEL`), updates the primary action button to `"Authorize P-1 · Route B (v1)"` with `tag: "Selected"` and `hasRecClass: false`, and preserves `talonRecommended: "Authorize P-1 · Route A (v1)"` vs `operatorChoice: "Authorize P-1 · Route B (v1)"` in Review dissent rows.
- **`P1.3` — Contextual route & forecast copy (`2/2`):**
  - `p13-authorized-pending-and-route-b-v1-cut-copy` confirmed `"Evacuation autP-1 v1 · awaiting receipt · Route B"` at `t = 6.52`, `"Route A cut projected (T+1:55) · unconfirmed"` with `"Current authorized route: P-1 v1 · Route B (north split)"` at `T+90.5`, and `"Route A cut forecast elapsed · ground check pending"` at `T+116`.
  - `p13-route-a-v1-then-approve-route-b-v2-copy` confirmed Route A `v1` → Route B `v2` transition labels (`"Lower canyon (v2)"` on Route A and `"Authorized primary · upper canyon (v2) · road open"` on Route B).
- **`P1.4` — Asynchronous TALON response integrity (`5/5` browser + `6/6` Challenger P1.4):**
  - Browser checks passed across `p14-a-out-of-order-why-responses` (`callIdx: 0` aborted, only `FRESH_REQ_2_EXPLANATION` applied), `p14-b-closed-decision-item-mid-flight` (`aborted: true`, `whyDrawerText: null`), `p14-c-incident-switch-mid-flight` (`standby` clean, `callIdx: 0` aborted), `p14-d-review-mode-mid-flight` (`mode: "REVIEW"`, `tab: "review"`, request aborted), and `p14-e-provider-http-500-clean-fallback` (clean scripted fallback without committing `plan`).
  - Challenger `P1.4` Node probes (`6/6` passed in `challenger-probes.mjs`): `p14-out-of-order-ask-with-mocked-fetcher`, `p14-tool-round1-abort-before-round2-openai-and-anthropic`, `p14-isValid-flips-false-mid-tool-execution`, `p14-abort-error-suppression-and-http-429-500-fallback`, `p04-p14-truth-guard-invented-numbers-and-forbidden-claims`, and `p14-concurrency-stress-25-rapid-asks`.
- **`P1.5` — Equal Authorize / Reject accessibility (`1/1` across `8` viewports):**
  - `p15-equal-authorize-reject-accessibility-matrix` verified **Authorize** / **Reject** (and **Cancel** / **Record** with dissent open, `#cmd`, collapsed `#suggest` behind **Prompts** toggle, collapsed `T`, and `Pin dual` where `>= 1680px`) all pass `inClip` and `elementFromPoint` hit-testing across `2560×1440`, `1920×1080` (`100%` & `125%`), `3840×2160`, `1680×1050`, `1366×768`, `1280×800`, and `1280×720`. At `1280×720` with dissent open, `Cancel` measured `bottom: 549.89px <= clipBottom: 563.73px` and `Record` measured `bottom: 549.89px <= clipBottom: 563.73px` (`ok: true`).

---

## 5. Pass 4C complete tables

Pass 4C (`qa/antigravity-pass4/verify-pass4.mjs`) executed every selectable option across all five scenarios, all 25 mandatory operator journeys, the 12-configuration workstation/zoom matrix, 6 `axe-core` accessibility audits, and 6 responsiveness timing profiles.

### 5.1 Complete 45-option ledger (`45/45` passed)

Every selectable option across `standby`, `small-incident`, `contain`, `falsepos`, and `wui-breakout` (including supervisor-only re-raise verification on `escalate_rr`) passed real browser pointer/keyboard verification (`ledger-results.json`).

| # | Scenario | Item | Option | Label | Expected Outcome | Actual Outcome | Status | Evidence Ref |
|---|---|---|---|---|---|---|---|---|
| 1 | `standby` | `prepos` | `yes` | Pre-position E-31 | `Decision {item:prepos, option:yes, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `qa/antigravity-pass4/pass4c/ledger-standby-prepos-yes.png` |
| 2 | `standby` | `prepos` | `no` | Not now | `Decision {item:prepos, option:no, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[1]:standby/prepos/no` |
| 3 | `small-incident` | `detect` | `wait` | Wait for FT-01 | `Decision {item:detect, option:wait, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[2]:small-incident/detect/wait` |
| 4 | `small-incident` | `detect` | `confirm` | Confirm now | `Decision {item:detect, option:confirm, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[3]:small-incident/detect/confirm` |
| 5 | `small-incident` | `detect` | `dismiss` | Dismiss as false alarm | `Decision {item:detect, option:dismiss, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[4]:small-incident/detect/dismiss` |
| 6 | `small-incident` | `release` | `release` | Release FT-01 | `Decision {item:release, option:release, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[5]:small-incident/release/release` |
| 7 | `small-incident` | `release` | `keep` | Keep it overhead 15 min | `Decision {item:release, option:keep, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[6]:small-incident/release/keep` |
| 8 | `contain` | `prepos` | `yes` | Pre-position E-31 | `Decision {item:prepos, option:yes, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[7]:contain/prepos/yes` |
| 9 | `contain` | `prepos` | `no` | Not now | `Decision {item:prepos, option:no, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[8]:contain/prepos/no` |
| 10 | `contain` | `detect` | `wait` | Wait for FT-01 | `Decision {item:detect, option:wait, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[9]:contain/detect/wait` |
| 11 | `contain` | `detect` | `confirm` | Confirm now | `Decision {item:detect, option:confirm, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[10]:contain/detect/confirm` |
| 12 | `contain` | `detect` | `dismiss` | Dismiss as false alarm | `Decision {item:detect, option:dismiss, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[11]:contain/detect/dismiss` |
| 13 | `contain` | `notify` | `send` | Send the report | `Decision {item:notify, option:send, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `qa/antigravity-pass4/pass4c/ledger-contain-notify-send.png` |
| 14 | `contain` | `notify` | `hold` | Hold the report | `Decision {item:notify, option:hold, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[13]:contain/notify/hold` |
| 15 | `contain` | `attack` | `commit` | Commit P-2 | `Decision {item:attack, option:commit, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[14]:contain/attack/commit` |
| 16 | `contain` | `attack` | `monitor` | Monitor only | `Decision {item:attack, option:monitor, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[15]:contain/attack/monitor` |
| 17 | `contain` | `release` | `release` | Release FT-01 | `Decision {item:release, option:release, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[16]:contain/release/release` |
| 18 | `contain` | `release` | `keep` | Keep it overhead 15 min | `Decision {item:release, option:keep, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[17]:contain/release/keep` |
| 19 | `falsepos` | `detect` | `wait` | Wait for FT-01 | `Decision {item:detect, option:wait, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[18]:falsepos/detect/wait` |
| 20 | `falsepos` | `detect` | `confirm` | Confirm now | `Decision {item:detect, option:confirm, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[19]:falsepos/detect/confirm` |
| 21 | `falsepos` | `detect` | `dismiss` | Dismiss as false alarm | `Decision {item:detect, option:dismiss, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[20]:falsepos/detect/dismiss` |
| 22 | `falsepos` | `dismiss` | `close` | Close as permitted burn | `Decision {item:dismiss, option:close, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[21]:falsepos/dismiss/close` |
| 23 | `falsepos` | `dismiss` | `watch` | Keep FT-01 overhead 20 min | `Decision {item:dismiss, option:watch, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[22]:falsepos/dismiss/watch` |
| 24 | `wui-breakout` | `prepos` | `yes` | Pre-position E-31 | `Decision {item:prepos, option:yes, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[23]:wui-breakout/prepos/yes` |
| 25 | `wui-breakout` | `prepos` | `no` | Not now | `Decision {item:prepos, option:no, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[24]:wui-breakout/prepos/no` |
| 26 | `wui-breakout` | `triage` | `notify` | Request initial engine assessment | `Decision {item:triage, option:notify, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[25]:wui-breakout/triage/notify` |
| 27 | `wui-breakout` | `triage` | `watch` | Keep recon until flame confirmation | `Decision {item:triage, option:watch, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[26]:wui-breakout/triage/watch` |
| 28 | `wui-breakout` | `detect` | `wait` | Wait for FT-01 | `Decision {item:detect, option:wait, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[27]:wui-breakout/detect/wait` |
| 29 | `wui-breakout` | `detect` | `confirm` | Confirm now | `Decision {item:detect, option:confirm, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[28]:wui-breakout/detect/confirm` |
| 30 | `wui-breakout` | `detect` | `dismiss` | Dismiss as false alarm | `Decision {item:detect, option:dismiss, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[29]:wui-breakout/detect/dismiss` |
| 31 | `wui-breakout` | `escalate` | `escalate` | Escalate · request DZ-3 + 2 engines | `Decision {item:escalate, option:escalate, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[30]:wui-breakout/escalate/escalate` |
| 32 | `wui-breakout` | `escalate` | `hold` | Hold at initial attack | `Decision {item:escalate, option:hold, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[31]:wui-breakout/escalate/hold` |
| 33 | `wui-breakout` | `escalate_rr` | `escalate` | Escalate | No operator answer button rendered; reraise card routed to Regional Duty Supervisor | `hasOperatorBtn=false, isReraise=true, to=Regional Duty Supervisor, talonAnswerOk=false` | PASS | `ledger[32]:wui-breakout/escalate_rr/escalate` |
| 34 | `wui-breakout` | `escalate_rr` | `hold` | Uphold the hold | No operator answer button rendered; reraise card routed to Regional Duty Supervisor | `hasOperatorBtn=false, isReraise=true, to=Regional Duty Supervisor, talonAnswerOk=false` | PASS | `ledger[33]:wui-breakout/escalate_rr/hold` |
| 35 | `wui-breakout` | `conflict` | `verify` | FT-01 EO look at the plot | `Decision {item:conflict, option:verify, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[34]:wui-breakout/conflict/verify` |
| 36 | `wui-breakout` | `conflict` | `proceed` | Proceed on live IR | `Decision {item:conflict, option:proceed, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[35]:wui-breakout/conflict/proceed` |
| 37 | `wui-breakout` | `plan` | `authorize` | Authorize P-1 · {primary} (v1) | `Decision {item:plan, option:authorize, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[36]:wui-breakout/plan/authorize` |
| 38 | `wui-breakout` | `plan` | `swap` | Switch route | `player.getState().primary === "route-b"`, `committed === false`, proposal edited | `primary=route-b, committed=false` | PASS | `qa/antigravity-pass4/pass4c/ledger-wui-plan-swap.png` |
| 39 | `wui-breakout` | `plan` | `reject` | Reject plan | `Decision {item:plan, option:reject, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[38]:wui-breakout/plan/reject` |
| 40 | `wui-breakout` | `battery` | `handover` | Hand over to FT-02 | `Decision {item:battery, option:handover, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[39]:wui-breakout/battery/handover` |
| 41 | `wui-breakout` | `battery` | `hold` | Keep FT-01 up 20 min | `Decision {item:battery, option:hold, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[40]:wui-breakout/battery/hold` |
| 42 | `wui-breakout` | `stall` | `send` | Send FT-03 · speaker + strobes | `Decision {item:stall, option:send, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[41]:wui-breakout/stall/send` |
| 43 | `wui-breakout` | `stall` | `no` | Leave it to the Sheriff | `Decision {item:stall, option:no, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[42]:wui-breakout/stall/no` |
| 44 | `wui-breakout` | `draft` | `approve` | Approve revision · Route B (v2) | `Decision {item:draft, option:approve, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=none` | PASS | `ledger[43]:wui-breakout/draft/approve` |
| 45 | `wui-breakout` | `draft` | `reject` | Reject · keep Route A (v1) | `Decision {item:draft, option:reject, source:"operator"} recorded` | `recorded=true, source=operator, stillOpen=false, note=present` | PASS | `ledger[44]:wui-breakout/draft/reject` |

### 5.2 Complete 25 mandatory operator journeys (`J01`–`J25`, `25/25` passed)

All 25 end-to-end operator journeys across playback, direct inspection, cross-scenario switching, keyboard eligibility, dissent preservation, async AI concurrency, and layout/accessibility matrices passed (`journeys-results.json`).

| ID | Scenario | Mode | Initial Condition | Intent | Sequence | Expected vs Actual Summary | Status | Evidence Ref |
|---|---|---|---|---|---|---|---|---|
| `J01` | `standby` | Playback + Direct | `standby` booted at `T+0:00`, calm layout, no fire/evac layers | Verify readiness watch & `prepos` accept (`E-31` moves, ~2.9 m stage) vs decline | `Space` `startPlay@4x` → click `prepos:yes` → `at(1.05)` → `prepos:no` | `moving.calm=true`, `E-31` enroute (`arrives: 3.996`), staged at Encinal junction; `no` keeps `Available · PCH east`; `badLayers: []` | PASS | `qa/antigravity-pass4/pass4c/j01-standby-prepos.png` |
| `J02` | `small-incident` | Playback + Direct | `small-incident` booted at `T-10` | Verify `SO-2` & `ENC-N`, detection branches, `release` vs `keep`, zero perimeter/evac layers | Playback near `T0` → `detect:wait` → `release:release` → direct `detect:confirm` & `release:keep` → `detect:dismiss` | `so2: true`, `encN: true`, `contained: true`, `ft1Detail: "Canyon sweep (released)"`, `badLayers: []`; `keep` leaves `FT-01` overhead | PASS | `J02:small-incident` |
| `J03` | `contain` | Playback + Direct | `contain` booted at `T-10` | Verify `contain` happy path (`notify` hold, `attack:commit`, `DZ-4`, line held, zero evac orders) | Playback `6.4` → hold `notify@7` → `notify:send` → `at(8.6)` `attack:commit` → `at(72)` `release:release` | Deck glance `"County report pending · 7:19 · No evacuation"`; `phase: "F"`, `dz4: "Cutting line · flank"`, `held: true`, `contained: true`, `evacFound: false` | PASS | `qa/antigravity-pass4/pass4c/j03-contain-contained.png` |
| `J04` | `contain` | Direct | `contain` booted | Verify `notify:hold` vs lapse, `attack:monitor` leaves `DZ-4` staged & release copy accurate | `at(5.6)` `notify:hold` with dissent → `at(5.6)` `notify:send` → `at(8.6)` `attack:monitor` | `hasHeld: true`, `hasLapsed: false`; `dz4: "Staged on scene · P-2 not committed"`; release notes uncommitted suppression attack | PASS | `J04:contain` |
| `J05` | `falsepos` | Playback + Direct | `falsepos` direct & `?boot=record` `S-04`→`S-05` preemption | Verify early `confirm` corrected/preserved, 20 m watch, close save, bookmark round-trip | `detect:confirm` → `confirmwrong`; `dismiss:watch` → 20 m `watchdone`; preempt `S-04`→`S-05` → bookmark round-trip | `stoodDown: true`, `keptCall: true`; `watchCheck.done: true`, `fire: false`; restored `sit: "wui-breakout"`, `committed: true`, `route: "route-a"` | PASS | `J05:falsepos` |
| `J06` | `wui-breakout` | Playback + Direct | `wui-breakout` booted at phase `D` / `T-30` | Verify Route A happy path, local auth/receipt/public order, `v1`→`v2` approval, cut elapsed at `T+116` | Direct `prepos`→`detect`→`escalate`→`conflict`→`plan:authorize` → playback from `91.6` to `draft` hold | `iss652Ack: false`, `iss7Pub: true`, `phase: "G"`, `version: 2`, `route: "route-b"`, `cutLog: true` | PASS | `qa/antigravity-pass4/pass4c/j06-wui-happy-t116.png` |
| `J07` | `wui-breakout` | Direct | `wui-breakout` at `T+6.5` | Verify `REC` vs `SEL`, button updates `Model rec` → `Selected`, `authorize` Route B `v1`, `draft-b-active` at `T+90` | `coatog` → select `route-b` | `aBadges: ["REC"]`, `bBadges: ["SELECTED"]`, `btnLabel: "Authorize P-1 · Route B (v1)"`, `btnTag: "Selected"`, `btnRec: false`; at `T+90` `draftOpen: false`, `draftBActive: true` | PASS | `qa/antigravity-pass4/pass4c/j07-route-b-v1-t90.png` |
| `J08` | `wui-breakout` | Direct | `wui-breakout` Route A `v1` authorized at `T+6.5` | Reject Route B `v2` draft with verbatim dissent; inspect `T+92` and `T+116` card, board, and export | `draft:reject` with `"Hold south flank"` | `revOutcome: "rejected"`, `dissentWords: "Hold south flank"`, cutCard & export confirm `P-1 v1 · Route A` in force (`revision: null`) | PASS | `J08:wui-breakout` |
| `J09` | `wui-breakout` | Playback + Direct | `wui-breakout` booted | Verify `plan-rejected` vs `expired`, `gate.open` closes on reject, draft expiry clears controls & overlay | Direct `plan:reject` → playback `P-1` lapse past `T+16` → direct `draft` expiry at `T+107.5` | `afterReject.gateOpen: false`, `rejected: true`, `lapsed: false`; lapsed plan `lapsed: true`; `draftExp`: `revOutcome: "expired"`, `draftOpen: false`, `hasDraftLayer: false` | PASS | `J09:wui-breakout` |
| `J10` | `wui-breakout` | Direct | `wui-breakout` Route A `v1` committed at `T+6.5`, scrubbed to `T+25` | Verify post-commit `setActiveRoute('route-b')` opens `op_draft_*`, approve bumps `v2`, reject restores previous | Stage `op_draft_2500_route-b` → approve → stage `op_draft_3000_route-a` → reject | `afterApp: {v: 2, r: "route-b"}`; `afterRej: {v: 2, r: "route-b", rev: "rejected"}` | PASS | `J10:wui-breakout` |
| `J11` | `wui-breakout` | Direct | `wui-breakout` at `T+6.5` with `plan` card open | Verify `1`–`3` no-op across hidden, obscured, read-only, off-viewport, and editable contexts | Tested Log, Summary, `R` Review, `threadExpanded`, Watch popover, Shortcuts modal, Ground probe, `#cmd`, `#dissentText`, off-viewport first press | All `10/10` hidden/obscured/editable/off-viewport contexts blocked `1`–`3` commits | PASS | `J11:wui-breakout` |
| `J12` | `wui-breakout` | Direct | `wui-breakout` at `T+6.5` and `T+4.8` | Verify collapsed `T` allows visible `1` commit, `Focus decision` reveals without commit, `Alt+1` promotes queued item | `focusgate` reveal → `T` collapsed + `1` commit `plan:authorize` → `Alt+1` promoted `conflict` | `beforeAlt: "Escalate to Type 3 and request mutual aid?"` → `afterAlt: "Two sources disagree on the heat"`; `committedAfterCollapsed1: true` | PASS | `J12:wui-breakout` |
| `J13` | `wui-breakout` | Direct | `wui-breakout` Route A `v1` authorized at `T+6.5` | Verify historical immutability across `T+7`, `T+91`, `T+116`, rewind, branch, and JSON+MD export | Verified `T+6.52` & `T+116` exports + rewind/branch | `authRoute: "route-a"`, `revRoute: "route-b"`; branched `{committed: false, choice: "Reject plan"}` | PASS | `J13:wui-breakout` |
| `J14` | `wui-breakout` | Direct | `wui-breakout` at `T+6.5` | Verify `Pin dual` at `1680×1050`, `1920×1080`, `2560×1440` (clip, `elementFromPoint`, `Tab+Enter`, `updateInsets`, toggle off) | Tested `Pin dual` across all 3 widths + `Tab+Enter` | All 3 widths: `parentId: "app"`, `leftOfPanel: true`, `gap: 12`, `insetsRight: 862` (`neededRight: 856`), `hitAuth: true` | PASS | `qa/antigravity-pass4/pass4c/j14-pin-dual-1920.png` |
| `J15` | `wui-breakout` | Playback + Direct | `wui-breakout` dissent box open | Verify text, caret, selection, focus, scroll across 0.5 m ticks, playback ticks, urgent arrival, literal typing, `.dchip` | Direct literal typing + selection + `.dchip` → playback ticks & urgent arrival | `directSnap: {value: "wind quick east", activeId: "dissentText", start: 4, end: 10}`; `afterChip` appended; `playSnap` preserved `"Holding pending scout"` & focus | PASS | `J15:wui-breakout` |
| `J16` | `wui-breakout` | Playback + Direct | `wui-breakout` composing dissent before expiry | Verify clock passing `detect(1.3)` / `plan(16)` / `draft(107)` blocks late submit & renders preserved note read-only | Direct `plan` expiry at `16` + playback `detect` expiry at `1.3` | `planExp: {banner: true, note: "Unsent wind concern", lateOk: false}`; `detExp: {banner: true, note: "Play expiry note", lateOk: false}` | PASS | `J16:wui-breakout` |
| `J17` | `wui-breakout` ↔ `standby` | Direct | `wui-breakout` populated with histories, toggles, TAK sync, `#cmd` draft | Verify fresh scenario switch isolates all incident-scoped state | Switched `wui-breakout` → `standby` → fresh `wui-breakout` | Fresh mounts isolated `#cmd`, TAK sync, sparklines, and `coaToggled` | PASS | `J17:wui-breakout ↔ standby` |
| `J18` | `wui-breakout` ↔ `standby` | Direct | `wui-breakout` Route A `v1` authorized at `T+6.5` | Verify `cutack` at `T+89.5` does not silence `T+116`, `Review` blocks `cutack`, no cross-scenario ack leak | Acked `T+89.5` projected cut → verified `T+116`, `Review` guard, `standby` | `t89AckCleared: true`, `t116AlertReopened: true`, `reviewProtected: true` | PASS | `J18:wui-breakout ↔ standby` |
| `J19` | `wui-breakout` ↔ `contain` | Direct | Mock AI configured + `__sentinelTestFetcher` installed | Verify out-of-order, closed-item, route-changed, incident-switch, `Review`, and HTTP `500` async responses | Out-of-order `Why?` → closed-item → `Review` → route-change + switch to `contain` → HTTP `500` | `ooo: {aborted0: true, hasStale: false}`, `routeChangedClean: true`, `closedItemClean: true`, `reviewAborted: true`, `switchAborted: true`, `http500Fallback: true` | PASS | `J19:wui-breakout ↔ contain` |
| `J20` | `wui-breakout` | Playback + Direct | `wui-breakout` at `T+5` | Verify `escalate:hold` dissent → `escalate_rr` new evidence only, operator blocked, RDS ruling at `hold+7` | `escalate:hold` with dissent → direct `escalate_rr` & RDS ruling | `rr: {card: true, btnCount: 0, newEv: 3}`; `ruled: {ruling: "Escalate", dz3: true}` | PASS | `J20:wui-breakout` |
| `J21` | `wui-breakout` | Playback + Direct | `wui-breakout` across failure injects | Verify `Why?` binds to `conflict`, `conflict` options, `stall`, `battery:hold` SO-3, `satloss` degradation | Verified `conflict` `Why?`, `satloss`, `stall`, and `battery:hold` SO-3 | `whyBound` bound to `conflict`; `satloss: "GOES-West IR lost · drone-only fusion"`; `so3: {failsafe: true, ft1: "Failsafe return · battery 6%"}` | PASS | `J21:wui-breakout` |
| `J22` | `wui-breakout` & `contain` | Playback | `wui-breakout` at `T+1.0` and `contain` at `T+5.2` | Verify `Space` live playback, `2×`/`4×` speed toggles, clean holds, responsive `#cmd` typing during playback | `wui` playback paused on `triage@1.4` after `#cmd` typing; `contain` paused on `notify@7` | `wuiHold: "triage"`, `containHold: "notify"` | PASS | `J22:wui-breakout & contain` |
| `J23` | `wui-breakout` | Direct | `wui-breakout` at `T+60` | Verify scrub determinism (`60→130→-20→60`), `Hindsight` `fire-rev` at `T+30`, `Daylight` + `L` clock invariance | Scrub determinism → `Hindsight` `fire-rev` → `Daylight` + `L` | `scrubMatch: true`, `hindsightFireRev: true`, `beforeTheme` and `afterTheme` both preserve `t: 60`, `wall: "Jan 14 · 04:47 PST"` | PASS | `qa/antigravity-pass4/pass4c/j23-daylight-invariance.png` |
| `J24` | `wui-breakout` | Direct | `wui-breakout` at `T+89.5` | Verify all 5 Crew Deck bays, `FT-01` battery layout, `Hail` & TAK sync, Inspector, Ground Probe, and `MOD vs MEA` | Inspected all 5 Crew Deck bays, TAK push, Inspector, Probe, `MOD vs MEA` | `bays`: `recon`, `firewx`, `situation`, `resources`, `comms` all rendered; `modMea: true`, `inspVisible: true` | PASS | `qa/antigravity-pass4/pass4c/j24-deck-and-modmea.png` |
| `J25` | All 5 scenarios | Direct | Workstation matrix (`12` viewports/zooms) + `axe-core` (`6` states) | Verify Authorize/Reject accessibility, `<1120px` auto-collapse, `0` horizontal overflow, `0` `axe-core` violations | Tested all 5 scenarios + 12 matrix viewports + 6 `axe-core` states | `viewportsChecked: 12`, `viewportFailures: []`, `axeStatesChecked: 6`, `axeFailures: []` | PASS | `qa/antigravity-pass4/pass4c/matrix-1920x1080-125pct.png` |

### 5.3 Workstation and zoom matrix (`12/12` passed) and `axe-core` audit (`6/6` states, `0` violations)

Every workstation resolution and DPR zoom level in `sectionC_matrixAndAxe` passed with zero clipping, zero horizontal page overflow, `#rail` inside bounds, `#suggest` collapsed behind **Prompts** while deciding, and `#cmd` unobstructed.

| # | Viewport Label | Inner Size | DPR | `#panel` Auto-Shut | Default (`Authorize`/`Reject`/`#cmd`) | Expanded (`COA` + `Why?`) | `Pin dual` | `pageOverflow` | `railInside` | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `2560x1440-100pct` | `2560×1440` | `1` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 2 | `2560x1440-125pct` | `2048×1152` | `1.25` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 3 | `1920x1080-100pct` | `1920×1080` | `1` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 4 | `1920x1080-125pct` | `1536×864` | `1.25` | `false` | PASS | PASS | N/A (`<1680`) | `false` | `true` | PASS |
| 5 | `3840x2160-100pct` | `3840×2160` | `1` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 6 | `3840x2160-125pct` | `3072×1728` | `1.25` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 7 | `1680x1050` | `1680×1050` | `1` | `false` | PASS | PASS | PASS | `false` | `true` | PASS |
| 8 | `1440x900` | `1440×900` | `1` | `false` | PASS | PASS | N/A (`<1680`) | `false` | `true` | PASS |
| 9 | `1366x768` | `1366×768` | `1` | `false` | PASS | PASS | N/A (`<1680`) | `false` | `true` | PASS |
| 10 | `1280x800` | `1280×800` | `1` | `false` | PASS | PASS | N/A (`<1680`) | `false` | `true` | PASS |
| 11 | `1280x720` | `1280×720` | `1` | `false` | PASS | PASS | N/A (`<1680`) | `false` | `true` | PASS |
| 12 | `1024x640-stress` | `1024×640` | `1` | `true` | PASS | N/A (stress default) | N/A (`<1680`) | `false` | `true` | PASS |

All six `axe-core` accessibility audits in `sectionC_matrixAndAxe.axeStates` passed with `0` violations:

| State Label | Violations | Status |
|---|---|---|
| `standby` | `0` | PASS |
| `wui-p1-dark` | `0` | PASS |
| `wui-p1-pin-dual` | `0` | PASS |
| `wui-p1-deck-open` | `0` | PASS |
| `wui-review` | `0` | PASS |
| `wui-p1-daylight` | `0` | PASS |

### 5.4 Responsiveness timings (`sectionD_timings`, `n = 5` samples per interaction)

Timing instrumentation in `pass4c-results.json` separates immediate input acknowledgment (`inputToAckMs`), state mutation (`stateMutationMs`), DOM replacement (`domUpdatedMs`), intentional simulation delays (`latchDurationMs: 180`, `simulatedTalonDelayMs: 45`), and SwiftShader software WebGL `requestAnimationFrame` settlement (`settledRafMs`, `webglFrameMs`). Under SwiftShader, a single WebGL render frame takes `~1.0–1.7 s`, which dominates `settledRafMs` and any post-frame DOM re-render (`domUpdatedMs`).

| Interaction (`n=5`) | Metric | Min (ms) | Median (ms) | P95 (ms) | Max (ms) | Mean (ms) | Intentional / Simulated Constant |
|---|---|---|---|---|---|---|---|
| `tabSwitch` | `inputToAckMs` | `349.23` | `749.57` | `811.18` | `819.20` | `676.75` | — |
| `tabSwitch` | `stateMutationMs` | `349.23` | `749.57` | `811.18` | `819.20` | `676.75` | — |
| `tabSwitch` | `domUpdatedMs` | `349.23` | `749.57` | `811.18` | `819.20` | `676.75` | — |
| `tabSwitch` | `settledRafMs` | `1967.95` | `2228.00` | `2307.74` | `2324.19` | `2163.77` | — |
| `tabSwitch` | `webglFrameMs` | `1478.60` | `1661.10` | `1694.16` | `1699.20` | `1616.00` | SwiftShader software WebGL |
| `optionLatchCommit` | `inputToAckMs` | `4.66` | `7.86` | `10.90` | `11.24` | `8.06` | — |
| `optionLatchCommit` | `stateMutationMs` | `202.61` | `210.26` | `211.61` | `211.79` | `208.27` | Includes `180 ms` commit latch (`latchDurationMs: 180`) |
| `optionLatchCommit` | `domUpdatedMs` | `2694.86` | `2874.61` | `3235.82` | `3302.17` | `2928.11` | — |
| `optionLatchCommit` | `settledRafMs` | `2734.82` | `2913.44` | `3278.36` | `3346.22` | `2967.72` | — |
| `optionLatchCommit` | `webglFrameMs` | `893.20` | `1001.60` | `1085.80` | `1092.00` | `992.82` | SwiftShader software WebGL |
| `routeBCoatoggle` | `inputToAckMs` | `6.77` | `12.21` | `14.87` | `15.08` | `11.05` | — |
| `routeBCoatoggle` | `stateMutationMs` | `6.77` | `12.21` | `14.87` | `15.08` | `11.05` | — |
| `routeBCoatoggle` | `domUpdatedMs` | `68.82` | `911.35` | `1638.03` | `1657.30` | `990.10` | — |
| `routeBCoatoggle` | `settledRafMs` | `1599.45` | `2597.92` | `3308.85` | `3371.36` | `2570.28` | — |
| `routeBCoatoggle` | `webglFrameMs` | `1595.10` | `1641.20` | `1751.18` | `1778.30` | `1651.66` | SwiftShader software WebGL |
| `dissentTypingKeystroke` | `inputToAckMs` | `8.54` | `10.56` | `18.23` | `19.00` | `12.40` | — |
| `dissentTypingKeystroke` | `stateMutationMs` | `8.54` | `10.56` | `18.23` | `19.00` | `12.40` | — |
| `dissentTypingKeystroke` | `domUpdatedMs` | `8.54` | `10.56` | `18.23` | `19.00` | `12.40` | — |
| `dissentTypingKeystroke` | `settledRafMs` | `873.13` | `1613.20` | `1671.72` | `1672.77` | `1471.99` | — |
| `dissentTypingKeystroke` | `webglFrameMs` | `1516.20` | `1671.30` | `1681.86` | `1682.80` | `1617.54` | SwiftShader software WebGL |
| `deckCategoryToggle` | `inputToAckMs` | `694.35` | `772.73` | `1077.78` | `1118.54` | `853.23` | — |
| `deckCategoryToggle` | `stateMutationMs` | `694.35` | `772.73` | `1077.78` | `1118.54` | `853.23` | — |
| `deckCategoryToggle` | `domUpdatedMs` | `694.35` | `772.73` | `1077.78` | `1118.54` | `853.23` | — |
| `deckCategoryToggle` | `settledRafMs` | `2094.48` | `2358.56` | `2885.78` | `2889.57` | `2497.51` | — |
| `deckCategoryToggle` | `webglFrameMs` | `1386.80` | `1544.00` | `1895.56` | `1961.90` | `1605.42` | SwiftShader software WebGL |
| `simulatedTalonReply` | `inputToAckMs` | `8.80` | `10.98` | `33.58` | `39.00` | `16.10` | — |
| `simulatedTalonReply` | `stateMutationMs` | `20.37` | `25.56` | `33.05` | `34.10` | `26.51` | — |
| `simulatedTalonReply` | `domUpdatedMs` | `649.37` | `692.27` | `789.24` | `789.96` | `719.04` | — |
| `simulatedTalonReply` | `settledRafMs` | `2042.08` | `2166.35` | `2572.30` | `2609.15` | `2277.07` | — |
| `simulatedTalonReply` | `simulatedTalonDelayMs` | `45.00` | `45.00` | `45.00` | `45.00` | `45.00` | Scripted mock AI reply delay (`45 ms`) |
| `simulatedTalonReply` | `webglFrameMs` | `1400.00` | `1558.00` | `1865.26` | `1912.20` | `1618.22` | SwiftShader software WebGL |

---

## 6. Definition of Done and honest scope statement

Every automated Gate 1 suite and Gate 2 independent audit passed on the final compiled tree, confirming readiness for independent human review within the prototype's explicit simulation boundaries.

### 6.1 Definition of Done checklist

- [x] **TypeScript compilation & inline build:** `npm run typecheck` (`0`) and `npm run build` (`0`) succeed with root `.js` files and `harness.html` synchronized.
- [x] **Existing project verification suites:** `npm run verify` (`45/45`), `node qa/sentinel-journey-branches.mjs` (`45` options), and `npm run e2e` (`35/35`) pass with `0` console errors.
- [x] **Pass 4A (`P0.1`–`P0.4`):** `22/22` browser and Node checks pass (`pass4a-results.json`), with `0` page errors.
- [x] **Pass 4B (`P1.1`–`P1.5`):** `11/11` checks pass (`pass4b-results.json`), with `0` page errors and `0` external network requests.
- [x] **Pass 4C comprehensive matrix:** `45/45` option ledger rows, `25/25` mandatory operator journeys, `12/12` workstation/zoom viewports, `6/6` `axe-core` accessibility audits (`0` violations), and `6` timing profiles (`n = 5` each) pass (`overallPass: true`, `0` page errors, `0` console errors).
- [x] **Gate 2 audits & Challenger probes:** `challenger-probes.mjs` (`15/15`) and Gate 2 Reviewer Shard 1, Reviewer Shard 2, and Empirical Challenger all report `PASS`.
- [x] **Untouched boundaries:** `qa/independent-review/` artifacts remain untouched, zero raw color literals exist outside the two `:root` blocks in `console.css`, and red discipline holds (`--critical` reserved for life safety).

### 6.2 Honest scope and environment constraints

- **Simulated training prototype:** All incidents (`standby`, `small-incident`, `contain`, `falsepos`, `wui-breakout`), sensor feeds, and command bridge actions (`TAK synced (sim)`, `Hail`) operate on deterministic local scenario fixtures (`data/scenarios/*.json`) with no external CAD, IPAWS/WEA, or ATAK integrations.
- **Mocked AI provider:** Asynchronous `Why?` and `#cmd` verification used `window.__sentinelTestFetcher` / `AiConfig.fetcher` with `0` live external requests (`externalNetworkRequests: []`); real-world OpenAI/Anthropic network latency, rate limits, and model output variability are not tested here.
- **Software WebGL latency:** Browser timing measurements (`settledRafMs` and `webglFrameMs` around `1.0–3.3 s`) reflect headless Chromium SwiftShader software WebGL rasterization rather than hardware GPU workstation frame rates.
- **No production or human-factors claim:** Passing automated deterministic, accessibility (`axe-core`), and layout checks does not establish operational production readiness or substitute for live human-usability validation with incident commanders. The codebase and verification records are ready for independent review.
