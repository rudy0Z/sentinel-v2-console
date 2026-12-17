# Sentinel Pass 4 Implementation — Interaction Integrity, Decision Reliability & Workspace Corrections

**Status:** Implemented and verified (Pass 4A P0.1–P0.4, Pass 4B P1.1–P1.5, Pass 4C workstation/axe/journey/ledger checks, Gate 1 9/9 runs, and Gate 2 audits all PASS)  
**Working Tree:** `d:\Downloads\Sentinel new version`  
**Related Spec:** `SPEC.md` (Teamwork orchestrator specification covering P0.1–P0.4 and P1.1–P1.5 contracts)  
**Artifact Scope:** Existing `qa/independent-review/` artifacts remain untouched; all Pass 4 reproduction, verification scripts, traces, and screenshots live under `qa/antigravity-pass4/`.

This document records the pre-Pass-4 baseline reproduction, the recoverable pre-edit snapshot, and the complete Pass 4A (P0.1–P0.4) and Pass 4B (P1.1–P1.5) engineering fixes across the codebase, together with regression mitigations and current verification status.

---

## 1. Pre-Pass-4 Baseline Reproduction & Recoverable Snapshot

Before modifying any `.ts`, `.css`, `.mjs`, or scenario `.json` files, a full recoverable baseline snapshot and an automated defect reproduction suite were captured so every Pass 4 change remains diffable and reversible.

### 1.1 Recoverable Snapshot (`pass4-pre-snapshot/`)

A pre-Pass-4 snapshot of the working tree is stored at `C:\Users\rudra\.gemini\antigravity\brain\9ebbeb1d-d235-44cf-afdc-6abd90323444\scratch\pass4-pre-snapshot\`. It preserves:

- **Source and compiled console files:** `commandConsole.ts`, `commandConsole.js`, `console.css`, `scenarioPlayer.ts`, `scenarioPlayer.js`, `talon.ts`, `talon.js`, `talonAgent.ts`, `talonAgent.js`, `terrainEngine.ts`, `terrainEngine.js`, `scenarioFixture.ts`, `scenarioFixture.js`, `index.html`, and `harness.html`.
- **Scenario generator and data:** `tools/encinal-scenario.mjs` and all five generated scenario files under `data/scenarios/` (`standby.json`, `small-incident.json`, `contain.json`, `falsepos.json`, `wui-breakout.json`).
- **Working-tree state metadata:** `git-status.txt` and working-tree diff capture.

### 1.2 Baseline Reproduction Evidence (`qa/antigravity-pass4/before/` & `before-reproduction.json`)

Running `qa/antigravity-pass4/reproduce-baseline.mjs` against the pre-Pass-4 snapshot produced structured measurements in `qa/antigravity-pass4/before-reproduction.json` and 12 screenshots in `qa/antigravity-pass4/before/`:

| Defect | Reproduced Baseline Evidence (`before-reproduction.json` & `qa/antigravity-pass4/before/`) |
|---|---|
| **P0.1** | Pressing `1` while `#cards` was hidden in the **Log** tab (`p01-log-tab.png`), **Review** tab (`p01-review-tab.png`), or expanded thread (`threadExpanded = true`) committed `plan` (`committed: true`, `authorizedRoute: 'route-a'`, `planVersion: 1`). |
| **P0.2** | In Node headless replay at `t = 91` (after approving Route B `v2`), `talon.issuedState('plan', 91).route` mutated from `'route-a'` to `'route-b'`, `talon.review(91)` rewrote TALON's original recommendation for `plan` from `Authorize P-1 · Route A (v1)` to `Authorize P-1 · Route B (v1)`, and historical `auth-local` / `order-ack` log rows rewrote from `P-1 v1 · Route A` to `P-1 v2 · Route B`. |
| **P0.3** | Under `Pin dual` at `1680×1050` (`p03-dual-1680.png`), `1920×1080` (`p03-dual-1920.png`), and `2560×1440` (`p03-dual-2560.png`), `#cards` stayed nested inside `#panel` (`overflow: hidden` + `.glass` `backdrop-filter`). `document.elementFromPoint(...)` over both option buttons resolved to `CANVAS.tte-canvas` (`hitContainsBtn: false`). |
| **P0.4** | Typing `w` into an empty `#dissentText` (`p04-dissent-before.png`, `p04-dissent-wind.png`) hijacked the first keystroke, producing `"Crew or aircraft safety margin.ind"` when typing `"wind"`; `renderCards()` destroyed `#dissentText` on `0.5`-minute ticks (`Math.floor(ps.t * 2)`), dropping text and focus. |
| **P1.1** | Switching from `wui-breakout` to `standby` (`p11-leak.png`) carried `#cmd.value = "Old incident draft"` and unscoped `takSync` state into `standby`. |
| **P1.2** | Selecting Route B in `wui-breakout` (`p12-rec-vs-sel.png`) kept `REC` on Route A and `SEL` on Route B in the comparison tiles while labeling the button `1 Authorize P-1 · Route B (v1)` with `<span class="tag">Model rec</span>`. |
| **P1.3** | Approving Route B `v2` (`p13-routeB-copy.png`) showed `"Route A is projected cut"` and `"projects the primary egress cut at the hairpin"` above `"Route B north egress (v2) is committed and in force"`. |
| **P1.4** | Mocked async `Why?` calls (`mockRequestsSent: 3`) allowed a fast `escalate` reply (`FAST_ESCALATE_WHY_REPLY`) to land after `plan` was already closed and answered out of order. |
| **P1.5** | At `1920×1080` default (`p15-1920-default.png`), `wstage` (`scrollHeight: 997`, `clientHeight: 641`) pushed **2 Reject plan** (`y: 895.25..939.25`) out of `#wstage`'s clip (`hitContainsBtn: false`, hitting `#suggest` `BUTTON.chip`); expanding comparison (`p15-1920-compare.png`, `scrollHeight: 1231`) pushed both **Authorize** and **Reject** offscreen. |

---

## 2. Pass 4A Implementation (P0.1–P0.4 — Critical Decision Integrity)

Pass 4A eliminates silent/hidden decision execution, viewing-time corruption of historical records, invisible `Pin dual` rendering, and editable dissent/draft loss.

### 2.1 P0.1 — Unified Action-Eligibility, `Summary` vs `Review`, Preemption Guard & View Inset Seam

**Root causes:**
1. Folding hid `#cards` (`cardsEl.hidden = folded`), but the `1`–`9` and `Alt+1`–`Alt+9` `keydown` handlers queried `talon.state().open` without checking DOM visibility, active tab, modal/popover/ground-probe occlusion, dissent state, or scroll bounds.
2. Clicking the third tab (`data-tab="review"`) set `ui.tab = 'review'` without setting `ui.review = true`, leaving `canDecide()` (`true`) and `#topbar` (`LIVE`) active while rendering after-action review content; `renderReview(ps)` omitted `ui.review`, `ps.t`, and `ui.liveT` from its cache key; `setReview(false)` did not guard `ui.recordMode === true`.
3. The 180ms commit latch in `answer()` did not re-validate run, incident, `Talon` instance, or decision eligibility before calling `commitAnswer()`.
4. `runPreemption()` assigned `ui.bookmark` before `await mount('wui-breakout', 'B')` and lacked a re-entrancy guard against double invocation during boot preemption or manual `return-live`.
5. `Engine` / `TacticalTerrainEngine` exposed `setViewInsets(...)` without a matching read-only `getViewInsets()` getter for layout verification.

**Implemented fixes (`commandConsole.ts`, `terrainEngine.ts`, `tools/verify.mjs`):**
- **Unified eligibility helpers (`commandConsole.ts`):**
  - `canDecide()` now enforces `!ui.review && !ui.recordMode && !isPast()`.
  - Added `isBlockingChromeOpen()` (checks `!!ui.pop`, `#overlay.childElementCount > 0`, and `!#mapProbe.hidden`), `isCardsSurfaceVisible()` (checks `#cards` exists, `!c.hidden`, `c.childElementCount > 0`, `!isBlockingChromeOpen()`, and `!ui.dissent`), and `isElementVisiblyActionable(btn)` (checks `!btn.disabled`, `getClientRects().length > 0`, positive dimensions, intersection against every ancestor with `overflow`/`overflowX`/`overflowY` in `['hidden', 'clip', 'auto', 'scroll']` and the viewport within `2px` tolerance, and `document.elementFromPoint(...)` center hit-test).
  - Number keys `1`–`9`: return immediately unless `canDecide() && isCardsSurfaceVisible()`; resolve the focused `.opt` button and commit only if `isElementVisiblyActionable(btn)` is `true`. If `btn` exists inside a visible `#cards` surface but is scrolled out of clip/viewport bounds, `keydown` calls `btn.scrollIntoView({ block: 'nearest', inline: 'nearest' })` and toasts `"Revealed option — press key again or click to confirm"` without committing.
  - Queue promotion `Alt+1`–`Alt+9`: requires `canDecide() && !isBlockingChromeOpen() && !ui.dissent && isCardsSurfaceVisible()`, ignores editable elements (`input, textarea, select, [contenteditable="true"]`), and verifies `isElementVisiblyActionable(promoteBtn)` on `[data-act="promote"][data-item="..."]`.
  - 180ms commit latch in `answer()`: captures `cap = { runId: ui.runId, sitId: ui.sit, targetTalon: talon }` before `setTimeout(..., 180)` and aborts cleanly (clearing `.is-latching`) if `talon !== cap.targetTalon || ui.runId !== cap.runId || ui.sit !== cap.sitId || !canDecide()`.
- **`Summary` vs `Review` mode separation (`commandConsole.ts`, `tools/verify.mjs`):**
  - Tab 3 (`data-tab="review"`) renders as **Summary** (`title="Live incident summary & evidence export (read-only)"`) when `ui.review === false`, and **Review** when `ui.review === true`.
  - `renderChat()` sets `folded = ui.panel && (ui.tab === 'review' || (!isWideSplit() && (ui.tab !== 'now' || ui.threadExpanded)))`, ensuring `#cards` stays hidden in both **Summary** and **Review** tabs even when `Pin dual` is active.
  - `renderReview(ps)` includes `ui.review`, `ps.t`, `ui.liveT`, and `d.titleAtRaised` in cache key `k`; in `Summary` mode it renders a read-only header with **Enter After-Action Review (R)** (`data-act="review"`) and **Export evidence** (without hindsight/replay controls or clickable jump rows), while formal `Review` mode (`ui.review === true`, entered via `R`, Watch menu, or the Summary CTA) renders hindsight, replay, clickable jump rows, and an **Exit review (R)** button in `#topbar`.
  - `setReview(on)` rejects `on === false` while `ui.recordMode === true` (record mode exits only via `return-live`).
  - `tools/verify.mjs` was updated to enter formal review through the Watch menu (`[data-pop=watch]` → `#pop [data-act=review]`) and exit via `#topbar [data-act=review]`.
- **Preemption re-entrancy guard (`commandConsole.ts`):**
  - `runPreemption()` introduces `let preempting = false;` with `if (preempting || !ui.recordMode || ui.bookmark) return;`, `try/finally` reset, and assigns `ui.bookmark = bm` after `await mount('wui-breakout', 'B')` completes so `mount()` never races with bookmark creation.
- **View inset introspection seam (`terrainEngine.ts`):**
  - Added `getViewInsets(): ViewInsets;` to the `Engine` interface and `getViewInsets(): ViewInsets { return { ...this.insets }; }` on `TacticalTerrainEngine`.

### 2.2 P0.2 — Immutable Event-Time Historical Snapshots & Export Truth

**Root causes:**
1. `Talon.state()`, `Talon.issuedState()`, `Talon.review()`, `Talon.dissents()`, `Talon.dynamicDraftItem()`, `Talon.markers()`, and `exportPackage()` evaluated `{primary}` / `{plan_ver}` at viewing time `t` instead of event time (`L.at`, `ans.at`, `L.expires`, `L.until`), conflated scheduled vs occurred timestamps, emitted duplicate `ack` rows when `kind === 'ack'`, and hardcoded `itemId === 'plan'` / `'order'` / `'revised'` assumptions that mislabeled non-evacuation authorizations (`S-03` `notify`).
2. `ScenarioPlayer.decide()` did not prune conflicting same-timestamp overrides or notify `Talon` to truncate orphaned future thread items (`truncateThread(d.at)`), and `getState().gate.open` stayed `true` after explicit rejection until expiry.

**Implemented fixes (`scenarioPlayer.ts`, `talon.ts`, `commandConsole.ts`, `tools/encinal-scenario.mjs`, `data/scenarios/*.json`):**
- **Immutable `DecisionSnapshot` & timeline branching (`scenarioPlayer.ts`):**
  - Exported `DecisionSnapshot` (`primary`, `authorizedRoute`, `planVersion`, `draftRoute`, `prePrimary`, `prePlanVersion`) on `AppliedDecision.snapshot`.
  - Extracted `initRouteState()` and `stepRouteState(acc, d, c)` so `ctx(t)` and `routeState(c)` share one causal replay implementation; `ctx(t)` attaches `d.snapshot` to every `AppliedDecision`.
  - Extended `PhaseDef.gate` with `item?: string` (set to `'plan'` in `wui-breakout` phase `D` and `'notify'` in `contain` phase `D` in `tools/encinal-scenario.mjs`) and updated `getState()` so `gate.open` closes immediately once an `answer` for `g.item` exists at `a.at <= t + 1e-6`.
  - Updated `decide(d)` with `conflictsAtSameTime(o)` pruning at `d.at` (while preserving paired same-turn `authorize`/`approve` + `answer`) and added `onTruncate(fn)` listener registration so `Talon` automatically calls `truncateThread(t)` on timeline branching.
- **Event-time rendering & issuance classification (`talon.ts`, `tools/encinal-scenario.mjs`):**
  - Added `TalonItem.issuance?: 'local' | 'ack' | 'public'`, `TalonGate.kind`, and `TalonGate.target`. Tagged `auth-local` / `rev-local` (`'local'`), `order-ack` / `wea-ack` (`'ack'`), and `order` / `revised` / `reported` (`'public'`) in `tools/encinal-scenario.mjs` (and regenerated `data/scenarios/*.json`).
  - Added `IssuedState` fields `ackOccurred`, `issuedOccurred`, `hasRoutes`, and non-optional `issuedAt`, `route`, and `version`.
  - Added `ReviewRow` fields `titleAtRaised`, `routeAtDecision`, `versionAtDecision`, `authority`, and `note`.
  - Extended `Talon.text(s, t, routeOverride?)` so fixed event snapshots and model recommendations resolve `{primary}`, `{primary_desc}`, `{primary_short_instr}`, `{primary_control}`, and `{plan_ver}` against `routeOverride` and `situation.routes?.defs`.
  - Updated `Talon.dynamicDraftItem(id)` to derive route labels from `situation.routes?.defs`, resolve `prePrimary` / `prePlanVersion` from the `draft` decision's `snapshot`, and include `gate` metadata (`kind: 'revision'`, `target: 'Draft'`, `expires`, `onExpire`, `reqs`).
  - Updated `Talon.state(t)` to render scripted log entries at `L.at`, answer log entries (`ans:${it.id}`) via `choiceLabel(..., ans.at, ans.snapshot)` and `ans.at` title context, expired entries (`exp:${it.id}`) at `L.expires` / `L.until`, and to synthesize `ack:${it.id}` only when `it.ack && it.kind !== 'ack'`.
  - Updated `Talon.issuedState(itemId, t)` to read `snap = ans.snapshot ?? P.routeSummary(ans.at)` (zero `itemId === 'plan'` hardcoding), evaluate `ackOccurred = ackAt !== null && t >= ackAt - 1e-6` and `issuedOccurred = issuedAt !== null && t >= issuedAt - 1e-6`, skip `issuance === 'local'` follow-ups, and match `issuance === 'ack'` / `kind === 'ack'` and `issuance === 'public'` generically.
  - Updated `Talon.review(tEnd)`, `Talon.dissents(t)`, and `Talon.markers(t, horizon)` to resolve titles, recommendations, and choices at event time (`L.at` / `ans.at` / `d.at`) using `recommendedRoute(it)` and `DecisionSnapshot`.
- **Generic `issuedCard()` & `exportPackage()` (`commandConsole.ts`):**
  - `issuedCard()` reads `s.ackOccurred` and `s.issuedOccurred`, and branches on `s.hasRoutes` so non-evacuation authorizations (`S-03` `notify`) render `"Local authorization · Report the fire to the county authority"` / `"CAD report sent · ..."` instead of `"P-1 v1"` or `"Public alert issued"`.
  - `exportPackage()` collects `issuances` generically across all answered items via `talon.issuedState(it.id, tEnd)`, preserves `pkg.plan.authorization` / `pkg.plan.revision` from `hasRoutes` entries, separates `agencyReceiptStatus` (`'none' | 'received' | 'scheduled'`) / `scheduledAgencyReceiptAt` and `publicIssueStatus` (`'none' | 'issued' | 'scheduled'`) / `scheduledPublicIssuedAt`, adds `pkg.events` (`status: 'occurred' | 'scheduled'`) and `pkg.scheduledEvents`, and writes `d.titleAtRaised` and `fmtT(d.raisedAt)` in both JSON and Markdown.

### 2.3 P0.3 — `Pin dual` `#cards` Reparenting & Map Inset Framing

**Root cause:** `#cards` lived inside `#wstage` inside `#panel`, whose `.glass` `backdrop-filter` (`console.css`) established a containing block for `position: fixed` descendants while `.chat` (`overflow: hidden`) clipped `#cards` (`right: 480px`) to zero visible pixels and blocked pointer events.

**Implemented fixes (`commandConsole.ts`, `console.css`):**
- Added `syncCardsSlot()` in `commandConsole.ts`, invoked at the start of `render()` immediately after `app.classList.toggle('wide-split', isWideSplit())`. When `isWideSplit()` is `true`, `syncCardsSlot()` moves `#cards` directly under `#app` (`app.insertBefore(cardsEl, panelEl)`); when `false`, it prepends `#cards` back into `#wstage` (`wstageEl.prepend(cardsEl)`). Moves occur only when `cardsEl.parentElement !== targetParent`, and synchronously preserve `#dissentText` focus, `selectionStart`/`selectionEnd`/`selectionDirection`, `ta.scrollTop`, `#cards.scrollTop`, and `#wstage.scrollTop`.
- Replaced `.app.wide-split #panel:not(.shut) #cards` in `console.css` with `.app.wide-split.panel-open > #cards` (`position: fixed; z-index: var(--z-talon); top: calc(var(--gap) * 2 + var(--topbar-h)); right: calc(var(--gap) * 3 + var(--rail-w2) + var(--panel-w)); width: 376px; max-height: ...; overflow-y: auto; scrollbar-width: thin;`) and styled `.app.wide-split.panel-open > #cards .mini` and `.chat.shut.has-cards #cards .mini` with `background: var(--bg-surface-2); border: 1px solid var(--border);` for legibility over terrain.
- `updateInsets()` now reads the true visible `#cards` bounding rect (`insets.right` shifts from `474` to `862` when `Pin dual` is active and returns to `474` on toggle-off), verified via `engine.getViewInsets()`.

### 2.4 P0.4 — Editable Draft Preservation, Literal Typing & Expiry Notice

**Root causes:**
1. `renderCards()` included `Math.floor(ps.t * 2)` in cache key `k` and rebuilt `#cards.innerHTML` on 0.5-minute ticks without backing or restoring `#dissentText` state.
2. `keydown` intercepted `q`, `w`, and `e` inside an empty `#dissentText` to insert doctrinal chips, corrupting literal words such as `"wind"`.
3. The stranded-focus handler lacked chrome/DOM guards, `#cmd.value` had no per-run draft store across `mount()` / `returnLive()`, and expired windows silently discarded unsent dissent notes.

**Implemented fixes (`commandConsole.ts`, `talon.ts`):**
- **Draft stores & synchronous restoration (`commandConsole.ts`):**
  - Added `ui.dissentDrafts` (`Map<string, string>` keyed by `draftKey(itemId, optionId, runId, sitId)`), `ui.cmdDrafts` (`Map<string, string>` keyed by `cmdDraftKey(runId, sitId)`), and `ui.expiredDissent`.
  - Delegated `input` listeners on `#cards` and `#composer` persist live `#dissentText` and `#cmd` edits; `submit`, `voice` recognition, `askabout`, and `message` actions keep `ui.cmdDrafts` in sync; `commitAnswer()` deletes the `ui.dissentDrafts` entry on acceptance; `returnLive()` re-hydrates `#cmd.value` after restoring `bm.runId`.
  - Removed `Math.floor(ps.t * 2)` from `renderCards()` cache key `k`. When `k` changes, `renderCards()` synchronously captures `wstageEl.scrollTop`, `cardsEl.scrollTop`, and `#dissentText` (`value`, focus, `selectionStart`, `selectionEnd`, `selectionDirection`, `scrollTop`) before replacing `el.innerHTML`, then restores them synchronously after DOM replacement.
  - `case 'focusgate'` synchronously renders and focuses/scrolls the active card control; `case 'focusurgent'` saves the active `#dissentText` draft before clearing `ui.dissent`.
- **Literal typing & explicit chip controls (`commandConsole.ts`):**
  - Removed the `q`/`w`/`e` first-letter intercept inside `#dissentText` and removed `[Q]`/`[W]`/`[E]` shortcut claims from `.dchip` buttons and `shortcuts()`.
  - `Ctrl+Enter` / `Cmd+Enter` inside `#dissentText` submits via `answer(...)`; `.dchip` buttons remain clickable and `Tab`-accessible, appending into `ui.dissentDrafts` and restoring focus + end caret synchronously.
  - Guarded the stranded-focus handler with `!isBlockingChromeOpen() && !!document.getElementById('dissentText')`, using `ta.focus({ preventScroll: true })` and syncing typed characters into `ui.dissentDrafts`.
- **Expiry retention & late-answer rejection (`commandConsole.ts`, `talon.ts`):**
  - `talon.answer()` checks `this.state(t).open` and returns `{ ok: false, reason: 'Decision window expired — late response was not recorded.' }` when `L && !P.answerOf(itemId, t) && t >= L.until - 1e-6`.
  - In `renderCards()`, when `ui.dissent` is active for an item that drops out of `mine` without an answer, and in `commitAnswer()` when `!r.ok`, the preserved note is stored in `ui.expiredDissent` (scoped by `runId`, `sitId`, and `ps.t >= expiredAt - 1e-6`).
  - `renderCards()` renders `.card.expired-notice` (even when `!mine.length && !routed.length`) with a read-only `<pre class="expired-note">` and a **Dismiss** button (`data-act="dismiss-expired-dissent"`).

### 2.5 Pass 4A Regression Risks Mitigated

- **Legacy DOM / selector stability:** Preserved all `data-act`, `data-tab`, `data-item`, `data-opt`, and IDs (`#panel`, `#cards`, `#rail`, `#phead`, `#ptabs`, `#wstage`, `#pbody`, `#composer`, `#cmd`, `#dissentText`); updated `tools/verify.mjs` only for the intentional Watch-menu Review/Settings entry paths.
- **IME / focus disruption on reparenting:** `syncCardsSlot()` moves `#cards` only on actual parent transitions (`cardsEl.parentElement !== targetParent`) and restores selection/scroll synchronously.
- **Non-evacuation authorization regression (`S-03`):** Explicit `issuance` tagging and `hasRoutes` gating ensure `S-03` `notify` CAD reports never regress into `"P-1 v1"` or false public evacuation banners.
- **Dual-compile parity:** Rebuilt root `.js` files and `harness.html` via `npm run build` and regenerated `data/scenarios/*.json` via `node tools/encinal-scenario.mjs`.

---

## 3. Pass 4B Implementation (P1.1–P1.5 — Cross-Surface Consistency)

Pass 4B resolves cross-incident state leakage, model-recommendation vs operator-selection label contradiction, route/forecast copy contradictions, asynchronous TALON response races, and action-button accessibility below the fold.

### 3.1 P1.1 — Incident and Communications Isolation (`commandConsole.ts`)

- **Unique per-run identity & full `mount()` reset:**
  - `ui.runId` uses randomized suffixes on boot (`run-boot-...`) and on every `mount(id)` (`run-${id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`).
  - `mount()` calls `abortAllAiRequests()`, stops any active Web Speech recognition instance `rec`, clears `batHist`, `wxHist`, `structOpen = false`, `ui.coaToggled`, `ui.whyCache`, `ui.whyItemSeq`, `ui.deckMemory`, `latching = false`, `tetherSrc = null`, `tetherTarget = null`, `brushKey = ''`, `keys`, and resets `ui.review`, `ui.dissent`, `ui.expiredDissent`, `ui.suggestOpen = false`, `ui.lens = 0` (calling `applyLens()` and `drawTether()`), `ui.deckPanel`, `ui.logAgent = 'all'`, and `ui.listening = false`.
  - `#cmd.value` resets to `ui.cmdDrafts.get(cmdDraftKey()) ?? ''` (empty string for any fresh run).
- **Scoped simulated TAK sync:**
  - Replaced `ui.takSync: Set<string>` with `Map<string, { at: number; wall: string; route: string | null; version: number; simulated: boolean }>` keyed by `takSyncKey(id, ver, runId, sitId) = ${runId}|${sitId}|${id}|v${ver}`.
  - Updated both `renderWidget('bridge')` and `popContent('authority')` to read scoped entries, render `✓ TAK synced (sim · v${ver})` / `Synced (sim)`, and toast a clear local exercise disclosure (`Simulated TAK sync · ... Local exercise record only — no external ATAK link.`).
- **Guarded `hail` timer & bookmark round-trip:**
  - `case 'hail'` captures `capRunId` and `capSitId` before `setTimeout(..., 3800)` so delayed radio-copy toasts abort if the operator switched runs or incidents.
  - Extended `ui.bookmark` in `resumeRecord()` / `returnLive()` to serialize and restore `cmdDraft`, `dissentDrafts`, `takSync`, and `whyCache` alongside `overrides`, `lastDecisionT`, `runId`, and `hazardAcks`.

### 3.2 P1.2 — Model Recommendation vs Operator Selection (`talon.ts`, `commandConsole.ts`)

- Added `Talon.recommendedRoute(it)` in `talon.ts` (`it.compare?.cols.find((c) => c.recommended && c.route)?.route ?? null`).
- In `focusCard()` (`commandConsole.ts`), computed `optIsRec = !!x.recommended && (!recRoute || ps.primary === recRoute)` and `optTag = optIsRec ? 'Model rec' : (x.effect?.kind === 'authorize' && recRoute && ps.primary !== recRoute ? 'Selected' : '')`. When the operator selects Route B, **Authorize P-1 · Route B (v1)** drops `.rec` styling and displays `Selected` instead of `Model rec`.
- In `talon.ts` (`review()` and `dissents()`), TALON's original recommendation resolves `recOpt.label` with `recommendedRoute(it)` at `L.at` / `ans.at`, preserving `Authorize P-1 · Route A (v1)` in after-action review and dissent records regardless of operator selection.

### 3.3 P1.3 — Contextual Route & Forecast Copy Accuracy (`commandConsole.ts`, `scenarioPlayer.ts`, `tools/encinal-scenario.mjs`, `data/scenarios/wui-breakout.json`)

- **`cutHazardState()` & `cutCard()` (`commandConsole.ts`):**
  - `cutHazardState()` computes `eventT` from `cutLog?.t` (elapsed) or `corrLog?.t ?? cutLayer?.since` (projected) and uses accurate unconfirmed labels (`Route A cut forecast elapsed · ground check pending` and `Route A cut projected (...) · unconfirmed`).
  - `cutCard()` renders `fmtT(hz.eventT)` and explicitly separates **Affected segment** (`Route A above the hairpin`), **Current authorized route** (`P-1 v${Math.max(1, ps.planVersion)} · ${primName}` or `No evacuation order in force`), and `rerouteClause` (pending alternate, rejected, lapsed, or already routed north via Route B), eliminating the contradictory `"primary egress cut"` / `"Route B ... in force"` pairing.
- **`bayGlance('situation')` (`commandConsole.ts`):**
  - Replaced `"Route A closing / projected cut"` with `"Route A cut projected"` (`unconfirmed forecast`), and added an explicit `authorized-pending` / `revision-pending` branch returning `P-1 v${Math.max(1, ps.planVersion)} · awaiting receipt` before falling through to structure counts.
- **`syncEvacBoard()` (`scenarioPlayer.ts` & `EvacBoard` in `commandConsole.ts`):**
  - When `r.planVersion >= 2 && prim === 'route-b'`, Route A's board row reads `Lower canyon (${ver}) · upper cut projected ${projTime} (model)` or `Lower canyon (${ver}) · open below hairpin` instead of falsely calling Route A `"Primary"`.
- **Scenario script (`tools/encinal-scenario.mjs` & `data/scenarios/wui-breakout.json`):**
  - Updated `draft` item body from `"Route A closes at ..."` to `"Spread model projects Route A cut at ... (unconfirmed)."`

### 3.4 P1.4 — TALON Asynchronous Response Integrity (`talonAgent.ts`, `commandConsole.ts`)

- **`TalonAgent` lifecycle & test seam (`talonAgent.ts`):**
  - Added optional `fetcher?: typeof fetch` on `AiConfig` (defaulting to `globalThis.fetch` in `callProvider`).
  - Extended `TalonAgent.ask(text, facts, meta?, opts?: { signal?: AbortSignal; isValid?: () => boolean }): Promise<string | null>` and `callProvider(messages, signal?)` + `execTool(name, args, sheet, opts?)`.
  - Checks `valid()` (`!opts?.signal?.aborted && (!opts?.isValid || opts.isValid())`) before and after each provider round, before `this.talon.agentReply()`, and before/after tool execution; swallows `AbortError` or invalid-state errors and returns `null` without polluting the thread.
- **Shell cancellation, sequence & context guards (`commandConsole.ts`):**
  - Added `activeAiControllers` (`Set<AbortController>`), `itemAiControllers` (`Map<string, AbortController>`), `ui.whyItemSeq` (`Map<string, number>`), and `abortAllAiRequests()` (invoked in `mount()` and `setReview(true)`).
  - Each `command()` async launch aborts any superseded `Why?` controller for the same `reqItemId`, captures `{ reqSeq, itemSeq, runId, sitId, itemId, routeAtSend, targetTalon, isWhy }`, and enforces `isValid()` (`!ctrl.signal.aborted && talon === cap.targetTalon && ui.runId === cap.runId && ui.sit === cap.sitId && !ui.review && !ui.recordMode`).
  - Guards `onItem`, `onMessage` delayed reply, `onFocus` (`reqSeq`, `curFocus`, `whyItemSeq`, `routeAtSend`, and 4500ms clear timer), `.then(reply)` (`openNow && seqCurrent && routeCurrent` before updating `whyCache` with `routeAtSend` and `seq`), and scripted `hoverEv` / `res.to` timers.
  - `focusCard()` filters `whyCached` by matching `routeAtSend` when `it.compare` is present, and `renderCards()` includes `whyKey` (`title|seq|routeAtSend|bullets`) in cache key `k`.
  - Supports `window.__sentinelTestFetcher` in `commandConsole.ts` for deterministic mocked-provider browser tests with zero external network traffic.

### 3.5 P1.5 — Equal Authorize / Reject Accessibility (`commandConsole.ts`, `console.css`)

- **Collapsible `#suggest` during active decisions (`commandConsole.ts`, `console.css`):**
  - Added `<button type="button" class="chip suggest-tog" data-act="suggest-toggle" aria-expanded="false" aria-controls="suggest" hidden>Prompts</button>` in `#composer` (`SHELL`), wired `case 'suggest-toggle'` to toggle `ui.suggestOpen`, and updated `renderChat()` to collapse `#suggest` while `decidingNow` (`ui.panel && ui.tab === 'now' && !ui.threadExpanded && mine.length > 0`) unless toggled open.
- **Sticky `.opts` / `.dissent` footer & compact vertical rhythm (`console.css`):**
  - Styled `.card .opts, .card .dissent` with `position: sticky; bottom: 0; z-index: 2; background: var(--bg-surface-2); border-top: 1px solid var(--border-subtle); padding-top: 6px;` so the sticky footer always stays strictly inside `#wstage` and `#cards` clip bounds across all viewports.
  - Added `@media (max-height: 760px)` tightening on `.card .dissent`, `.dchips`, and `textarea` so `#dissentText`, **Cancel**, and **Record** stay unclipped and comfortable at `1280×720` and `1024×640`.
  - Tightened spacing on `.card:not(.issued)`, `.card .gate`, `.coa-brief`, `.coa-brief-row`, `.gate-auth`, and `.basis-group`.
  - Enabled visible thin scrollbars (`scrollbar-width: thin; scrollbar-color: var(--n-5) transparent;`) on `.cards`, `.chat.shut > .wstage`, and `.app.wide-split.panel-open > #cards`.
  - Replaced raw `rgba(...)` literals on `.chat:not(.shut)` with `color-mix(in srgb, var(--bg-surface-1) 96%/98%, transparent)` and added `.card.expired-notice`, `.expired-draft`, and `.expired-note` styles using existing design tokens (preserving `verify.mjs` zero-raw-hex and red-discipline CSS checks).

### 3.6 Pass 4C & Gate 2 Targeted Corrections

Following Gate 1 visual/axe checks and Gate 2 shard/challenger audits, targeted fixes were applied across layout, accessibility, causal event ordering, dissent detection, and scenario templates to bring every automated and audit check to PASS.

- **`console.css` (sticky footer, low-height dissent, `#ptabs` flex group):**
  - Changed `.card .opts, .card .dissent` from `bottom: calc(var(--s-3) * -1)` to `bottom: 0` (removing the redundant `.wide-split` and `.chat.shut.has-cards` overrides), eliminating the `1280×720` dissent **Cancel** clip overflow (`565.89px > 563.73px`).
  - Added `@media (max-height: 760px)` rules for `.card .dissent` (`gap: 6px; padding: var(--s-2);`), `.card .dissent .dchips` (`margin-top: 2px; gap: 4px;`), and `.card .dissent textarea` (`min-height: 48px; padding: 6px var(--s-2);`).
  - Added `.ptabs .ptab-group { display: inline-flex; align-items: center; gap: var(--s-1); }` to preserve exact tab spacing and underline alignment.
- **`commandConsole.ts` (`#ptabs` ARIA scoping & Dev menu live refresh):**
  - Removed `role="tablist"` from `<nav class="ptabs" id="ptabs" aria-label="TALON views"></nav>` and wrapped only the three `<button role="tab">` elements in `<div class="ptab-group" role="tablist" aria-label="TALON views">...</div>`, keeping **Pin dual** (`<button type="button" class="ptab-split" ...>`) as a sibling outside `role="tablist"` to resolve the `axe-core` `aria-required-children` violation.
  - Updated `case 'play'`, `case 'speed'`, and `case 'autopilot'` to refresh `#pop` in place (`popEl.innerHTML = popContent('dev')`) when `ui.pop === 'dev'` so Dev menu speed (`1×` → `2×` → `4×`), **Run/Pause**, and **Autopilot** controls update immediately on click.
- **`scenarioPlayer.ts` (equal-timestamp causality & evac board timing):**
  - Updated `ctx(t)` in both `evs.sort(...)` and `c.applied.sort(...)` so when `Math.abs(dt) < 1e-6`, `kind === 'answer'` sorts after route/authority-mutating kinds (`primary`, `authorize`, `draft`, `approve`, `reject`) before tie-breaking by insertion order, preventing autopilot same-timestamp `answer` records from capturing stale `planVersion: 0` snapshots.
  - Aligned `syncEvacBoard()` `approveOrderAt` from `refIn('@approve+0.25')` to `refIn('@approve+0.3')` so the board transitions off `'revision-pending'` simultaneously with `revised` (`issuance: 'public'`) after `wea-ack` (`@approve+0.2`).
- **`talon.ts` (fractional draft lookup, route-override dissent & routeless issuance gating):**
  - Updated `dynamicDraftItem()` to query `this.player.getDecisions(atMin + 0.01)` (retaining `routeSummary(atMin)` as fallback) so rounded `op_draft_<round(t*100)>_<route>` IDs resolve `draft` decisions up to `+0.005` ahead (`Math.abs(d.at - atMin) <= 0.02`).
  - Updated `Talon.dissents()` to compute `routeDiverged` when an `authorize` or `approve` decision executes on a route different from `recommendedRoute(it)`, recording route-override dissents (`Plan P-1` authorized on Route B when TALON recommended Route A) in agreement with `Talon.review()`.
  - Gated `route` and `version` in `Talon.issuedState()` on `hasRoutes` (`route: null, version: 0` when `!hasRoutes`) so non-evacuation routeless scenarios (`contain`) stay consistent across manual and autopilot execution.
- **`tools/encinal-scenario.mjs` & `data/scenarios/*.json` (draft expiry, dynamic copy & script ordering):**
  - Changed `draft.until` to `['@answer:draft:approve', '@answer:draft:reject', Math.round(cutRev.t - 8)]` so an earlier manual `op_draft_*` approval or rejection cannot resolve `draft.until` before `draft` opens at `t = 90`.
  - Replaced hardcoded `v2` / `Route B` / `Route A` strings on `rev-local`, `wea-ack`, `revised`, and `kept` with `{plan_ver}`, `{primary}`, and `{primary_short_instr}` templates.
  - Ordered `{ kind: 'authorize' }` / `{ kind: 'approve' }` ahead of `{ kind: 'answer', ... }` in `wui-breakout` and `contain` autopilot script pairs, and regenerated `data/scenarios/*.json` via `node tools/encinal-scenario.mjs`.
- **Verification script & E2E reconciliation (`tools/e2e.mjs`, `qa/antigravity-pass4/`):**
  - Updated `tools/e2e.mjs` `F2` (`player.setTime(23.5)`) and `V3` (expanded `details.tools` `.map-controls button` hit-testing).
  - Hardened `qa/antigravity-pass4/verify-pass4a.mjs` (`p02-gate2-autopilot-syncEvac-dynamicDraft-regression`), `qa/antigravity-pass4/pass4-journeys.mjs` (`J19` async timing under SwiftShader), and `qa/antigravity-pass4/verify-pass4.mjs` (`runAxeOnCurrent` `#deckPanel` opacity settle check) without product or fixture edits.

---

## 4. Modified Files & E2E Reconciliation Summary

This table summarizes every source, stylesheet, generator, verification script, and compiled asset updated across Pass 4A, Pass 4B, Pass 4C, and Gate 2.

| File | Pass(es) | Summary of Changes |
|---|---|---|
| `terrainEngine.ts` | 4A | Added `getViewInsets(): ViewInsets` to `Engine` and `TacticalTerrainEngine`. |
| `scenarioPlayer.ts` | 4A, 4B, 4C / Gate 2 | Added `DecisionSnapshot`, `PhaseDef.gate.item`, `initRouteState()` / `stepRouteState()`, `onTruncate()`, same-timestamp conflict pruning in `decide()`, `ctx(t)` equal-timestamp `answer`-after-mutation ordering, and `syncEvacBoard()` Route A/B status copy plus `@approve+0.3` alignment. |
| `talon.ts` | 4A, 4B, 4C / Gate 2 | Added `issuance`, `TalonGate.kind`/`target`, `IssuedState.ackOccurred`/`issuedOccurred`/`hasRoutes`, `ReviewRow` event-time fields, `recommendedRoute()`, `routeOverride` in `text()`, `DecisionSnapshot` in `choiceLabel()`, event-time `state()` / `issuedState()` / `review()` / `dissents()` / `markers()`, `hasRoutes` gating in `issuedState()`, `routeDiverged` check in `dissents()`, `getDecisions(atMin + 0.01)` in `dynamicDraftItem()`, duplicate `ack` guard, `onTruncate` hook, and explicit expiry rejection in `answer()`. |
| `talonAgent.ts` | 4B | Added `AiConfig.fetcher`, `AbortSignal` + `isValid` gating across `ask()`, `execTool()`, and `callProvider()`, and clean `AbortError` handling. |
| `commandConsole.ts` | 4A, 4B, 4C / Gate 2 | Added `runPreemption()` guard, unified action eligibility (`isBlockingChromeOpen`, `isCardsSurfaceVisible`, `isElementVisiblyActionable`), `Summary` vs `Review` separation, 180ms latch validation, `syncCardsSlot()`, `dissentDrafts` / `cmdDrafts` / `expiredDissent` + synchronous DOM restore, literal `#dissentText` typing, generic `issuedCard()` / `exportPackage()`, full `mount()` isolation + scoped `takSync` + bookmark round-trip, `Model rec` vs `Selected`, `cutCard()` / `bayGlance()` copy fixes, AI `AbortController` / `reqSeq` / `whyItemSeq` guards, collapsible `#suggest` toggle, `#ptabs` `.ptab-group` `role="tablist"` scoping, and Dev menu live `#pop` refresh. |
| `console.css` | 4A, 4B, 4C / Gate 2 | Fixed `.app.wide-split.panel-open > #cards` positioning and `.mini` surface styling, added `.suggest-tog`, `.ptabs .ptab-group`, sticky `.card .opts`/`.dissent` at `bottom: 0`, `@media (max-height: 760px)` dissent tightening, compact card rhythm, thin scrollbars, `.expired-notice` styling, and token-compliant `.chat:not(.shut)` surfaces. |
| `tools/encinal-scenario.mjs` | 4A, 4B, 4C / Gate 2 | Added `gate.item` (`'plan'`, `'notify'`), `issuance` tags (`'local'`, `'ack'`, `'public'`), unconfirmed `draft` cut forecast wording, `draft.until` `@answer:draft:*` guards, dynamic template tokens on `rev-local` / `wea-ack` / `revised` / `kept`, and `authorize`/`approve`-before-`answer` autopilot script ordering; regenerated `data/scenarios/*.json`. |
| `tools/verify.mjs` | 4A | Updated `Review` and `Settings` clicks to route through `[data-pop=watch]` and exit via `#topbar [data-act=review]`. |
| `tools/e2e.mjs` | 4C | Reconciled `W1` cut regex (`/Rd is cut\|Projected cut time elapsed/i`), `F2` (`player.setTime(23.5)`), updated `V3` to verify unified default (`#cards` inside `#panel`, zero overlap), `Pin dual` (`#cards` reparented to `#app` left of `#panel` at `>= 1680px`), and expanded `details.tools` `.map-controls button` hit-testing, and expanded `.card.coa-shut` in `V4` before time-lens probing. |
| Compiled artifacts | 4A, 4B, 4C / Gate 2 | Rebuilt root `.js` files and `harness.html` (`terrainEngine.js` 237.7 KB, `scenarioFixtures.js` 13.9 KB, `scenarioPlayer.js` 38.8 KB) via `npm run build`. |

---

## 5. Verification Status

All Gate 1 automated runs (`9/9`) and Gate 2 independent audits (`Reviewer Shard 1`, `Reviewer Shard 2`, and `Empirical Challenger`) completed with `PASS` on the unchanged final build; complete metrics live in `design-plans/ANTIGRAVITY-PASS4-VERIFICATION.md`.

- **Gate 1 Build & Core Suites:**
  - `npm run typecheck`: exit `0` (`tsc --noEmit -p .`).
  - `npm run build`: exit `0` (`terrainEngine.js` 237.7 KB, `scenarioFixtures.js` 13.9 KB, `scenarioPlayer.js` 38.8 KB inlined into `harness.html`).
  - `npm run verify`: exit `0` (`45/45` passed, `0` console errors).
  - `node qa/sentinel-journey-branches.mjs`: exit `0` (`options: 45`, `accepted: 43`, `recorded: 42`, `earlyAttempts: 45`, `lateAttempts: 43`, `omissions: 19`, `autopilot: 5`, `compound: 10`).
  - `npm run e2e`: exit `0` (`35/35` passed, `0` console errors).
  - `node qa/antigravity-pass4/challenger-probes.mjs`: exit `0` (`15/15` passed, `0` failed).
- **Pass 4A Verification (`qa/antigravity-pass4/verify-pass4a.mjs` → `qa/antigravity-pass4/pass4a-results.json`):**
  - **22/22 checks passed** (`0` failed, `0` page errors, `8` screenshots under `qa/antigravity-pass4/pass4a/`):
    - **P0.1:** `12/12` passed.
    - **P0.2:** `6/6` passed (including `p02-gate2-autopilot-syncEvac-dynamicDraft-regression`).
    - **P0.3:** `1/1` passed (`Pin dual` across `1680×1050`, `1920×1080`, `2560×1440`, `T` collapse, toggle-off, `engine.getViewInsets()`, and keyboard `Enter`).
    - **P0.4:** `3/3` passed (draft/caret/selection/focus preservation, literal typing `"wind quiet east"` + `.dchip`, expiry retention + late-answer rejection).
- **Pass 4B Verification (`qa/antigravity-pass4/verify-pass4b.mjs` → `qa/antigravity-pass4/pass4b-results.json`):**
  - **11/11 checks passed** (`0` failed, `0` page errors, `0` external network requests, `10` screenshots under `qa/antigravity-pass4/pass4b/`):
    - **P1.1:** `2/2`, **P1.2:** `1/1`, **P1.3:** `2/2`, **P1.4:** `5/5`, **P1.5:** `1/1` (`8` viewports including `1280×720` default, collapsed `T`, expanded comparison + `Why?`, and dissent Cancel/Record).
- **Pass 4C Verification (`qa/antigravity-pass4/verify-pass4.mjs` → `pass4c-results.json`, `ledger-results.json`, `journeys-results.json`):**
  - **PASS (`overallPass: true`)**: **45/45** option ledger rows, **25/25** mandatory journeys (`J01`–`J25`), **12/12** workstation/zoom viewports, **6/6** `axe-core` accessibility audits (`0` violations), **6** responsiveness timing profiles (`n = 5` each), `0` `pageErrors`, `0` `consoleErrors`, and `0` `externalNetworkRequests`.
- **Gate 2 Audits:** Reviewer Shard 1, Reviewer Shard 2, and Empirical Challenger all reported **PASS**. See `design-plans/ANTIGRAVITY-PASS4-VERIFICATION.md` for full evidence tables and scope constraints.
