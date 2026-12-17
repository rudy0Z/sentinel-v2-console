# Sentinel — Phase 5 Implementation & Visual Integration Map

**Status:** Phases **5A**, **5B**, and **5C** implemented and verified cleanly on the existing Sentinel shell (`d:\Downloads\Sentinel new version`). Stopped cleanly before Phase 6A visual/motion styling per brief.  
**Pre-Phase-5 Baseline Commit Pushed:** `0d6c335` on `origin/main`  
**Verification Evidence:** `qa/antigravity-phase5/results-5a.json` (`7/7` PASS), `qa/antigravity-phase5/results-browser.json` (`10/10` PASS, `0` page errors, `0` console errors), baseline regression (`npm run verify` `45/45` PASS, `node qa/sentinel-journey-branches.mjs` `45` options PASS, `npm run e2e` `35/35` PASS).

---

## 1. Local Serve Command, Reproducible URLs & Click-by-Click Walkthrough

### 1.1 Serve Command

Run the local static server from `d:\Downloads\Sentinel new version`:

```powershell
npm run serve
```

This serves `index.html` and `./data/` over `http://127.0.0.1:8130/` (or any free port via `node tools/serve.mjs <port>`). **A local HTTP server is required** whenever opening the console interactively (do not open `index.html` via `file://`, because scenario JSONs load via `./data/scenarios/*.json`). *Note: During this implementation run only ephemeral test servers inside Node verification scripts ran and closed on exit; start `npm run serve` before inspecting locally.*

### 1.2 Direct URLs (Baseline & Phase 5 Checkpoints)

| Target | Purpose | Direct Local URL (`npm run serve` on `8130`) | Checkpoint Type |
|---|---|---|---|
| **Baseline S-05** | Original delegated comparison scenario | `http://127.0.0.1:8130/?situation=wui-breakout&intro=0` | Baseline exercise |
| **Primary Opening Study (5B)** | Starts inside `S-04` AU-2214 Review while live Trancas Ridge report arrives & ages continuously | `http://127.0.0.1:8130/?situation=study-90s&intro=0` | Full opening walkthrough |
| **90s Variants (`A–G`)** | Launches any of the 7 opening outcomes (`pending`, `launched`, `covered`, `unavailable`, `unanswered`, `contrary`, `unknown-send`) & CAD link modes (`linked`, `verified-new`, `ambiguous`, `unavailable`) | `http://127.0.0.1:8130/?situation=study-90s&studyVariant=unavailable&dispatchMode=ambiguous&intro=0` | Opening variant |
| **T+06:30 Collision** | Three simultaneous personal obligations (`5:30` permit conflict, `8:06` escalation, `9:30` P-1 proposal) + mid-draft location-drift permission test | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=collision-6m30&intro=0` | Separate checkpoint |
| **Forecast · Route A Active** | `T+89` FT-02 `-14 min` revision (`2:09 -> 1:55`), proposes reviewable Route B `v2` split | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=forecast-a&intro=0` | Separate checkpoint |
| **Forecast · A Active, B Submitted** | Route A active while `PKT-PLAN-B-v2` awaits command — attaches `-14 min` evidence to existing request (no duplicate) | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=forecast-ab&intro=0` | Separate checkpoint |
| **Forecast · Route B Effective** | Suppresses redundant split, surfaces lower-canyon Route A exposure & flags older Route A WEA wording | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=forecast-b&intro=0` | Separate checkpoint |
| **Forecast · No Effective Plan** | Shows `-14 min` observation & pending owner without inventing `v2`; supports advancing to `T+115` elapsed threshold | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=forecast-none&intro=0` | Separate checkpoint |
| **No FT-02 Launched** | Verifies FT-02 remains docked D-2 with zero phantom orbit, handoff, or dependent forecast (`A12`) | `http://127.0.0.1:8130/?situation=study-90s&checkpoint=no-ft02&intro=0` | Separate checkpoint |

All checkpoints are also directly selectable **in the UI without developer tools** via:
- Header incident selector (`sitbtn` -> **Phase 5 Studies · Coordination & Attention (Sim)**),
- **Watch menu -> Phase 5 Study & Checkpoints**, and
- Header **Coord · Canyon Watch** button (`study-role` popover) -> 90s Outcome Variants / Dispatch CAD Relationship / Study Checkpoints.

### 1.3 Short Operator Walkthrough (No Devtools Needed)

1. Open `http://127.0.0.1:8130/?situation=study-90s&intro=0`. You start inside **S-04 AU-2214 Review** (`REPLAY 06:00`), plot selected in Inspector, and an editable **Private review note** (`#studyPrivateNote`).
2. Type into `#studyPrivateNote` while the persistent urgent banner (`LIVE · Trancas ridge · Heat reported`) ticks live time independently in place — your cursor, note, playhead (`06:00`), and map camera stay completely undisturbed. Number keys (`1`, `2`) remain blocked in Review.
3. Click **`View live`**. You enter Trancas Ridge (`C-214`) with no invented perimeter polygon, one unified **`MSN-FT01`** card (`SO-2 v2.1`), paused Sectors 1–6 disclosure, and **Far-slope coverage review** (`PKT-COV-01` -> **`Request far-slope view`** or **`Keep current watch`**).
4. Notice the 5 middle capsule dots (`Recon`, `Spread`, `Egress`, `Dispatch`, `Notify`) keep a stable footprint above the fixed microphone; click them to inspect **TALON Activity** and click **`Back to decision`**.
5. At `T+01:18` (`78 s`), FT-01 IR + S-7 corroborating heat opens **`Send evidence update`** (`PKT-DISP-01` -> County Fire Dispatch, private note explicitly excluded; clicking twice suppresses duplicate sends on the same observation). Or toggle **`Simulate TALON offline`** and use **`Manual contact`** cleanly.
6. Click **`Return to AU-2214`** (`header` or workspace) to restore your exact plot, playhead (`06:00`), note, caret, and camera, or open **`Coord · Canyon Watch`** to inspect permissions, request handoff, switch among the 7 opening outcomes / 4 CAD link modes, or jump to the `T+06:30` collision and `T+89/90/115` forecast checkpoints.

---

## 2. Completed Implementation by Phase, Scope & Changed Files

### 2.1 Phase 5A — Operational Intelligence & Authority Model (`phase5Study.ts`)

- **Structured records (`StudySessionState`):** Separate strongly typed records for `AssignmentRecord` (seat, organization, duty period, allowed Coordinator verbs, restricted Command/Flight/Dispatch/Alerting owners + radio contacts, standing order versions, live permission state), `ObservationRecord` (source, `observedAt` vs `receivedAt`, uncertainty), `CoverageRecord` (objective, displaced sweep, far-slope fact, candidate FT-02, next check), `MissionRecord` (`MSN-FT01`, optional `MSN-FT02` created ONLY by partner aviation event), `DispatchRelationship` (`linked` `C-214`, `verified-new`, `ambiguous` candidates `C-214`/`C-219`, `unavailable`), `VersionedPacket` (`draft | submitting | submitted | outcome-unknown | received | accepted | declined | withdrawn`), `StudyDecisionRecord`, `EffectivePlanState` (strictly separating submission from command decision, effective route/version, field execution, and per-channel publication), `SavedReviewContext`, and `HandoffRecord`.
- **Activation-time authority & consistency gate (`evaluateActionEligibility`):** Rechecks Review read-only status, coordinator verb permission, assignment grant expiry, shifted coordinates, changed dispatch recipient, stale draft evidence, unresolved ambiguous CAD link, and changed effective plan before every activation. On failure, blocks **only** the affected action with an explicit inline reason and recovery path while preserving drafts and keeping manual fallback open.
- **No legacy `@authorize` / `@approve` coupling:** Study packet submissions (`PKT-COV-*`, `PKT-DISP-*`, `PKT-PLAN-*`) never execute legacy auto-authorization or auto-publication timers.
- **5A Exit Evidence (`qa/antigravity-phase5/verify-5a.mjs`):** Demonstrated permitted `PKT-COV-01` (without launching FT-02), duplicate suppression (`A04`), expired/location-changed permission block with preserved manual fallback (`A03`), `unknown-send` reconciliation (`G`), late `v1` receipt binding after `v2` creation, command denial preserving effective `Route A`, private note exclusion from export (`A14`), and silent historical scrub / mandatory critical bypass (`A`/`M` rules).

### 2.2 Phase 5B — First 90 Seconds & Multi-Drone Coordination

- **Deterministic isolated study scenario (`tools/phase5-study-scenario.mjs` -> `data/scenarios/study-90s.json`):** Reuses Encinal terrain, roads, buildings, and route geometry from `wui-breakout.json` while isolating all 5 baseline scenarios (`standby`, `small-incident`, `contain`, `falsepos`, `wui-breakout`) and all 45 baseline options completely intact. Enforces zero forced pause holds, zero fire polygon drawn from a `t=0` point, distinct `FT-01` diversion -> arrival (`~64 s`) -> IR heat (`~78 s`) transitions, and docked `FT-02` at `D-2` unless launched by explicit aviation accept or later forecast checkpoint.
- **Non-destructive Interrupted Review (`commandConsole.ts`):** Boots AU-2214 Review (`falsepos` at `t=6.0`, burn plot selected) alongside a continuous `1 Hz` live background clock (`study-90s`) advancing without moving playhead, focus, camera, or `#studyPrivateNote` (live elapsed strings update in place via `[data-study-clock]` spans so inputs/buttons never detach during ticks).
- **All 7 90s outcomes (`A–G`) & Dispatch link modes:** `pending` (PKT-COV-01 pending aviation), `launched` (evidenced Aviation Accept + `study_ft02_airborne` launching FT-02), `covered` (`CAM-TRANCAS-W` suppresses redundant ask while keeping sweep disclosure), `unavailable` (`FT-02` grounded + `FT-01` lost link + manual fallback), `unanswered` (aging live notice past `90 s` with `"Since the report"` delta summary on late entry), `contrary` (location discrepancy + linked correction packet), `unknown-send` (`PKT-COV-01` status unknown + reconcile CTA), plus `linked`, `verified-new`, `ambiguous` (`C-214`/`C-219`), and `unavailable` CAD modes.
- **Exact return & private scratchpad isolation:** Returning to `AU-2214` restores `falsepos` at `playheadT`, plot selection, camera view, deck drawer, note text, and caret, while `exportStudyPackage()` explicitly excludes `savedReview.privateNote`.

### 2.3 Phase 5C — TALON Attention Policy, Collisions & Comparative Forecast Checkpoints

- **Pure policy engine (`evaluateAttentionPolicy`):** Evaluates source, freshness, dependency, assignment, delay cost, owner, and supported action to choose `silent | in-place | ask | interrupt` with inspectable string reasons (`Activity` panel). Counts ONLY unique unresolved personal obligations once in the rail badge (`personalBadgeCount()`), separating external waits and supervisor items (`M08`).
- **Fixed 5-dot capsule footprint & silent replay (`commandConsole.ts`):** Always renders the 5 capability positions (`Recon`, `Spread`, `Egress`, `Dispatch`, `Notify`) in a fixed-height pill above the microphone so specialist changes never shift microphone position, protects radio TX against non-critical audio cues (`M03`), and emits zero cues during historical replay (`M02`/`A14`).
- **Practical Collision (`collision-6m30`):** Shows 3 concurrent obligations (`5:30` permit conflict, `8:06` escalation, `9:30` P-1 proposal, badge `3`), retains focus/draft during arrival or mid-draft location drift (`A03`), and invalidates only affected submission.
- **Four-case Forecast Checkpoints (`T+89 / T+90 / T+115` + `no-ft02`):** Implements exact responses across `forecast-a` (warns `A`, proposes `B v2`), `forecast-ab` (attaches `-14 min` FT-02 IR evidence to pending `PKT-PLAN-B-v2`, zero duplicate), `forecast-b` (suppresses redundant split, flags lower-canyon `A` segment & outdated WEA wording), `forecast-none` (shows `-14 min` evidence & owner, no fabricated `v2`), and `T+115` elapsed threshold (independent of `T+89` ack & hidden layers).

### 2.4 Deviations, Files Touched & Narrow CSS Additions

- **Intentional study boundary:** Kept all 5 baseline exercises (`SITUATIONS`) untouched so `situation=random` and legacy automated suites continue operating as the baseline comparison, while placing all Phase 5 checkpoints under `STUDY_CATALOG` + `?situation=study-90s`.
- **Files added:** `phase5Study.ts` (+ `.js`), `phase5StudyViews.ts` (+ `.js`), `tools/phase5-study-scenario.mjs`, `data/scenarios/study-90s.json`, `qa/antigravity-phase5/verify-5a.mjs`, `qa/antigravity-phase5/verify-phase5-browser.mjs`, `design-plans/ANTIGRAVITY-PHASE5-IMPLEMENTATION.md`.
- **Existing files edited:** `tsconfig.json` (added `phase5Study.ts`, `phase5StudyViews.ts`), `scenarioPlayer.ts` (+ `.js` & inlined `harness.html` — additive `setStudyFact` / `clearStudyFact` helper), `commandConsole.ts` (+ `.js` — scoped Phase 5 integration keeping Pass 4 behavior untouched outside `ui.study`), `console.css` (55 lines appended at end for `.study-clocks`, `.study-kv`, `.study-note-input`, `.study-packet`, `.study-banner`, `.study-err-box`, `.study-activity-dots`, `.study-act-list`, using ONLY existing Tier 2/3 tokens with zero raw `#hex`/`rgba()` or red-discipline violations).
- **Assumptions retained as design hypotheses:** Coordinator permissions, SO-2/SO-4 rule versions, `C-214`/`C-219` CAD IDs, and Aviation/OES radio protocols are fictional training-exercise structures pending practitioner validation.

---

## 3. Compact Integration Map for Phase 6 Visual Work

*(Behavioral bindings only — visual styling, spacing, typography weights, and motion timing belong to Phase 6.)*

| Surface | Real Component / Function | Primary Data Fields | Possible States | Longest Expected Label / Value | Control Priority & Protected Focus | Independently Stylable Elements (Phase 6 Safe) |
|---|---|---|---|---|---|---|
| **Right Capsule (`#rail`)** | `renderRail()` (`commandConsole.ts`) | `personalBadgeCount()`, `activity[0..4].status`, `listening`, `micMuted` | Upper: ring / triangle / attn; Badge: `0..N`; Middle: 5-dot `statuspill`; Mic: muted / ambient / active-TX | `"TALON activity (5 capabilities) — 3 personal obligations"` | Never shift mic vertically/horizontally; badge counts ONLY unresolved personal obligations; `data-act` focus restored by attribute | Dot geometries, orb transitions, `.adot` idle/working/blocked shapes, badge typography, border rings (`M01`–`M08` motion rules) |
| **Urgent Notice (`#urgentStrip`)** | `renderUrgentStrip()`, `renderStudyUrgentStripHtml()` | `inReviewContext`, `forecastAssessment()`, `t89Acknowledged`, `t115Acknowledged`, `obligations[0]` | Hidden / AU-2214 Live alert / T+89 -14m alert / T+115 elapsed / Multi-obligation strip | `"URGENT · Road impact projected 14 min earlier (1 h 55 min)"` + `"Acknowledge −14m"` | Update `[data-study-clock="live"]` in place (`textContent`) — never rebuild DOM per tick; never move focus off active textarea/radio TX | Banner border/fill tokens, alert icon, urgent dot treatment, typography hierarchy, button padding |
| **Right Workspace (`#cards` / `#pbody`)** | `renderCards()`, `renderStudyCardsHtml()`, `renderNow()` | `StudySessionState`: clocks, `feedback`, `mission`, `coverage`, `dispatch`, `packets`, `forecastAssessment`, `collision` | AU-2214 Review note card / 90s Opening cards / Collision 6:30 / Forecast A-AB-B-None / TALON Offline fallback | `"Sent PKT-PLAN-B-v2 · Attached −14 min evidence update to pending PKT-PLAN-B-v2 (no duplicate submission)."` | Preserve `#studyPrivateNote` & `#studyCollisionNote` text, caret, selection & focus (`studyMilestoneKey`); `.study-opt` keys `1–2` obey `isElementVisiblyActionable` | Card spacing/padding, `.study-clocks` layout, `.study-kv` two-column alignment, packet badge styling, disabled-reason alert treatment |
| **Map Annotations** | `ScenarioPlayer.resolve()`, `engine` layers (`study-90s.json`) | `@answer:study_ft02_airborne`, `@answer:study_ft02_spot_evidence`, `det`, `burn-plot`, `fire-rev`, `route-a/b` | Detection point (0–2 min, NO polygon) / AU-2214 burn plot / FT-01 diversion track / FT-02 orbit / Forecast cut markers | `"ROAD IMPACT PROJECTED T+1:55 · GROUND STATUS UNCONFIRMED"` | Never auto-pan/zoom camera or overwrite manual user camera moves | Marker styling, route line patterns, cut callout visual polish |
| **Five Deck Bays (`#dock` / `#deckPanel`)** | `bayGlance()`, `renderDeck()` (`commandConsole.ts`) | `missions`, `coverage`, `forecastAssessment()`, `effectivePlan`, `dispatch`, `packets` | 5 bays: `recon`, `firewx`, `situation`, `resources`, `comms` | `"P-1 v1 · ROUTE-A · revision pending"` / `"Road cut · −14 min · 1 h 55 min (unconfirmed)"` | Keep 5 bay order fixed; expand/collapse drawer preserves `deckMemory` focus & scroll on return | Bay card hierarchy, spark/chip polish, drawer grid density |
| **Activity (`#pbody`)** | `renderStudyActivityHtml()` (`phase5StudyViews.ts`) | `activity[0..4]`, `optionalBudgetUsed`, `omittedCues` | Quiet / Working / Waiting-human / Blocked / Done + optional budget cue log | `"Aviation reviewing · PKT-COV-01 · Sent 00:20"` | Clicking middle 5 dots toggles in-workspace Activity; **`Back to decision`** restores workspace context & scroll | Activity row grid, status chips, policy-reason disclosure styling |
| **Microphone (`#rail .mic`)** | `renderRail()`, `toggleVoice()`, `#composer` | `ui.listening`, `ui.micMuted`, TX destination | Muted / On net / Listening (private) / Transmitting to Aviation or Dispatch | `"On the net · click to mute · V to transmit"` | Fixed bottom capsule footprint; live alerts never hijack TX destination or emit non-critical chimes mid-TX | Halo/pulse strictly on active voice TX (no critical red!) |
| **Handoff & Role (`#pop` `study-role`)** | `renderStudyRolePopHtml()` (`phase5StudyViews.ts`) | `assignment`, `handoff`, `variant`, `dispatch.mode` | Handoff `idle | requested | accepted | declined`, `permissionState`, variants `A–G` | `"You · Autonomous Response Coordinator (ownership retained until M. Torres accepts)"` | Explicit manual triggers (`Request Handoff`, `Relief Accept/Decline`, variant switchers); private drafts strictly withheld | Popover layout, permission table styling, variant pill alignment |
| **Review & Export (`renderReview`, `exportPackage`)** | `exportPackage()`, `exportStudyPackage()`, `renderStudyReviewCardHtml()` | `savedReview`, `observations`, `missions`, `packets`, `decisions`, `effectivePlan` | Read-only AU-2214 historical inspection vs Live mode; JSON+MD SHA-256 export | `"Permitted Burn AU-2214 · Historical Inspection · Playhead 06:00"` | Read-only enforcement (`1–2` blocked); `View live` / `Return to AU-2214` restores exact playhead, plot & private scratchpad | Historical indicator banner, Review timeline density |

---

## 4. Verification Results, Screenshots, and `A01–A14` / `M01–M08` Coverage

### 4.1 Representative Screenshots (`qa/antigravity-phase5/screenshots/`)

1. [01-interrupted-review-au2214.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/01-interrupted-review-au2214.png) (`2560 × 1440`) — Interrupted AU-2214 Review (`06:00`), inspector open on burn plot, persistent Trancas Ridge live notice, editable private note preserved.
2. [02-live-coverage-choice-90s.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/02-live-coverage-choice-90s.png) (`2560 × 1440`) — Live Trancas Ridge (`C-214`), no premature perimeter polygon, `MSN-FT01` (`SO-2`), `PKT-COV-01` far-slope request pending Aviation.
3. [03-continuous-90s-checkpoint.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/03-continuous-90s-checkpoint.png) (`2560 × 1440`) — Reached `01:30` non-expiring study checkpoint after continuous real-time clock progression & `PKT-DISP-01` update.
4. [04-unavailable-degraded-source.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/04-unavailable-degraded-source.png) (`2560 × 1440`) — Outcome `D` (`FT-02` unavailable + `FT-01` link lost + `TALON` offline manual CAD fallback).
5. [05-restored-au2214-review.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/05-restored-au2214-review.png) (`2560 × 1440`) — Returned to `AU-2214` with playhead `06:00`, burn plot, and private scratchpad intact.
6. [06-collision-6m30-1920.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/06-collision-6m30-1920.png) (`1920 × 1080`) — `T+06:30` collision (`badge=3`), mid-draft location drift disabling submission while draft survives.
7. [07-forecast-a-v1-1920.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/07-forecast-a-v1-1920.png) (`1920 × 1080`) — `T+90` under effective `Route A`: proposes split `Route B (v2)`.
8. [08-forecast-ab-pending-1920.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/08-forecast-ab-pending-1920.png) (`1920 × 1080`) — `T+90` under effective `A` + pending `B`: attaches `-14 min` update to `PKT-PLAN-B-v2` without duplication.
9. [09-forecast-b-suppressed-1920.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/09-forecast-b-suppressed-1920.png) (`1920 × 1080`) — `T+90` under effective `Route B`: duplicate split suppressed, lower canyon & WEA wording mismatch flagged.
10. [10-forecast-none-and-t115.png](file:///d:/Downloads/Sentinel%20new%20version/qa/antigravity-phase5/screenshots/10-forecast-none-and-t115.png) (`2560 × 1440`) — `forecast-none` (no `v2` invented) advancing to independent `T+115` elapsed threshold after `T+89` acknowledgement.

### 4.2 Commands Run & Pass/Fail Counts

| Check | Command | Exit | Observed Result / Duration |
|---|---|---|---|
| TypeScript | `npm run typecheck` | `0` | Clean (`0` errors) |
| Bundle Build | `npm run build` | `0` | `terrainEngine.js` 237.7 KB, `scenarioFixtures.js` 13.9 KB, `scenarioPlayer.js` 39.5 KB inlined into `harness.html` |
| Phase 5A Logic | `node qa/antigravity-phase5/verify-5a.mjs` | `0` | **`7/7` passed** (`0` failed) -> `qa/antigravity-phase5/results-5a.json` |
| Phase 5B/5C Browser | `node qa/antigravity-phase5/verify-phase5-browser.mjs` | `0` | **`10/10` passed** (`4m 22s`, `0` `pageErrors`, `0` `consoleErrors`) -> `qa/antigravity-phase5/results-browser.json` |
| Baseline Verify | `npm run verify` | `0` | **`45/45` passed**, `0` console errors |
| Baseline Branches | `node qa/sentinel-journey-branches.mjs` | `0` | **`45` options** (`43` accepted, `42` recorded, `19` omissions, `5` autopilot, `10` compound) |
| Baseline E2E | `npm run e2e` | `0` | **`35/35` passed**, `0` console errors (`4m 50s` combined baseline chain) |

### 4.3 Coverage Matrix (`A01–A14` and `M01–M08`)

- **A01–A14 (14/14 Passed):**
  - `A01` **passed** (`5B-OPEN-REVIEW`), `A02` **passed** (`5B-ACTIVITY-RESTORE-AU2214`), `A03` **passed** (`5A-3` + `5C-COLLISION-6M30`), `A04` **passed** (`5A-2` + `5A-4`), `A05` **passed** (`5B-OUTCOME-LAUNCHED-COVERED-AMBIGUOUS`), `A06` **passed** (`5B-OUTCOME-UNAVAILABLE-OFFLINE`), `A07` **passed** (`5B-OUTCOME-LAUNCHED-COVERED-AMBIGUOUS`), `A08` **passed** (`5B-CONTINUOUS-90S`), `A09` **passed** (`5B-CONTINUOUS-90S`), `A10` **passed** (`5C-FORECAST-AB` + `5A-5`), `A11` **passed** (`5C-FORECAST-B`), `A12` **passed** (`5C-FORECAST-NONE-T115-AND-NO-FT02`), `A13` **passed** (`5B-OUTCOME-UNAVAILABLE-OFFLINE`), `A14` **passed** (`5A-6` + `5B-CONTINUOUS-90S`).
- **M01–M08 (7 Passed Behaviorally, 1 Partial Deferred to Phase 6):**
  - `M01` **passed** (`evaluateAttentionPolicy`: `<200ms` no sweep; external waits static; final CSS animation timing deferred to 6B),
  - `M02` **passed** (`5B-OPEN-REVIEW`),
  - `M03` **passed** (`evaluateAttentionPolicy`: `duringVoiceTx` suppresses non-critical chimes while keeping critical notice & TX destination),
  - `M04` **passed** (`5A-7` + `5C-FORECAST-NONE-T115-AND-NO-FT02`),
  - `M05` **passed** (`5C-FORECAST-NONE-T115-AND-NO-FT02`),
  - `M06` **passed** (`5C-FORECAST-A`, `5C-FORECAST-AB`, `5C-FORECAST-B`),
  - `M07` **partial — deferred to Phase 6** (keyboard & static text work without motion, while full monochrome, 200% zoom pass, and screen-reader wording polish for the new study cards await Phase 6 visual pass),
  - `M08` **passed** (`5C-COLLISION-6M30`).

### 4.4 Decisions Needing Rudra's Visual Direction Before Phase 6A

1. **Study workspace density vs. baseline S-05 card visual rhythm:** In `02-live-coverage-choice-90s.png` and `04-unavailable-degraded-source.png`, stacking Mission + Coverage + Dispatch + Checkpoint cards inside the `400 px` `#cards` column is readable functionally; Phase 6A should decide how tightly Mission/Dispatch disclosure collapses when Coverage is focused.
2. **Header Review/Live switcher vs. urgent strip prominence:** Decide whether `View live` stays duplicated across `#topbar` and `#urgentStrip` when inside `AU-2214` Review or lives strictly in one primary home.
3. **Forecast A vs. B portfolio diptych:** Which visual callout/chip treatment best contrasts `Suppresses duplicate split` (`forecast-b`) against `Attach −14 min update to pending PKT-PLAN-B-v2` (`forecast-ab`) without introducing extra alert banners.
4. **S-03 County Report Bay (`Evacuation` vs. `Communications`):** Confirm for Phase 6 whether S-03 keeps Evacuation labeled `"No evacuation proposed"` while routing all county report packets solely into `05 · Communications`.
5. **Simulator Limitations Reminder:** All scenarios, aircraft tracks, partner responses, TAK syncs, and permissions remain simulated training exercises verified in headless Chromium; no field operator trial or real dispatch/FAA flight integration is claimed.
