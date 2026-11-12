# Sentinel v3 · Direct Production Implementation Specification & Handover
**Target Audience:** Autonomous Coding Agent (Traycer / Carbon Gemini)  
**Workspace:** `D:\Downloads\Sentinel new version`  
**Base Commit:** `856e9d0` on branch `main`  
**Verification Baseline:** `tools/verify.mjs` (45/45 PASS) · `tools/e2e.mjs` (35/35 PASS) · TypeScript (0 errors)

---

## ⚠️ ABSOLUTE CARDINAL RULES FOR THIS SESSION

1. **DIRECT CODE MODIFICATION ONLY:**  
   **DO NOT** generate standalone HTML prototypes, temporary demo files, or zip archives in scratch folders. You must modify the actual production source files directly:
   - `commandConsole.ts` (and rebuild to `commandConsole.js`)
   - `console.css`
   - `terrainEngine.ts` (and rebuild to `terrainEngine.js`)
   - `data/scenarios/*.json` (if scenario metadata is enriched)

2. **MANDATORY GIT COMMIT DISCIPLINE:**  
   Because uncommitted worktree clones are ephemeral, you **MUST** run:
   ```bash
   git add -A && git commit -m "<descriptive message>"
   ```
   at each completed milestone and before concluding the session.

3. **100% TEST INTEGRITY & ZERO REGRESSIONS:**  
   After every code change, execute:
   ```bash
   npm run typecheck
   npm run build
   node tools/verify.mjs
   node tools/e2e.mjs
   ```
   Every test must pass (45/45 verify, 35/35 e2e).

4. **CONSTITUTIONAL DESIGN INVARIANTS (DESIGN.md §10):**  
   - **Red Discipline:** Pure vermilion (`#FF5B4E` / `--color-alarm`) is strictly rationed for active P0 life-safety alarms (structures threatened, entrapment, mandatory evacuation).
   - **Zero Raw Hex:** All colors outside `:root` must use CSS variables or `var(--token)`.
   - **No AI Slop:** No purple/lavender AI copilot branding, no 24px fuzzy radial card glows, no puffy 999px pills on rectangular containers, no walls of prose where visual telemetry can be used.

---

## 📂 LOCAL REFERENCE ASSETS (PRE-STAGED IN REPO)

All necessary code, tokens, and visual assets are pre-staged right inside this workspace:
- **Prior Full Conversation & Context:** `qa/reference-v3/sentinel-prior-chat-transcript.txt`
- **Complete Working Prototype (955 lines of HTML/CSS/JS):** `qa/reference-v3/prototype-spatial-capsule.html`
- **Skin & Contrast Workbench (1,168 lines):** `qa/reference-v3/prototype-skin-workbench.html`
- **Voice-First Spatial Architecture Prototype (990 lines):** `qa/reference-v3/prototype-voice-spatial.html`
- **6 Target 1920×1080 Reference Renders:** `qa/reference-v3/target-renders/`
  - `shot-01-replay-coldstart.png`: 03:47 AM Cold-Start Archive Replay
  - `shot-02-90s-sprint.png`: 90-Second Risk Sprint with Radial 89% Gauge
  - `shot-03-plan-gate-night.png`: Plan P-1 Statutory Gate (Night Obsidian)
  - `shot-04-plan-gate-daylight.png`: Plan P-1 Statutory Gate (2027 Tactile Porcelain)
  - `shot-05-firetrace-bento.png`: Crew Deck L2 Bento Stage & Drone Gimbal
  - `shot-06-genui-voice.png`: Generative UI Bento & Ambient Voice Copilot

---

## 🛠️ EXACT IMPLEMENTATION TASKS

### Phase 1: Fix the 5 Production Visual & Layout Regressions

#### 1. Fix Broken 3-Column `.coa` Comparison Grid
- **Location:** `console.css` (around line 1332)
- **Problem:** `.coa` uses `grid-template-columns: 96px 1fr 1fr;`. The `.time-lens` row was inserted as the first child without `grid-column: 1 / -1;`, shifting all subsequent COA table cells by +1 column.
- **Fix:** Add `grid-column: 1 / -1;` to `.time-lens`:
  ```css
  .coa .time-lens {
    grid-column: 1 / -1;
    display: flex;
    gap: 6px;
    align-items: center;
  }
  ```

#### 2. Replace Redundant Floating `#rail` with Minimal `getone.one` Edge Capsule
- **Location:** `commandConsole.ts` (`renderRail`, line 595+) and `console.css`
- **Problem:** When `#panel` is visible, `#rail` floats beside it with duplicate mascot orbs and mic controls.
- **Fix:** Style `#rail` as a sleek, minimal 44px-wide obsidian capsule (`.one-edge-dock` from `prototype-spatial-capsule.html#L498-L560`):
  - **Top:** TALON dot-matrix orb (`mascot(orbMood)`).
  - **Middle:** Dynamic sub-agent track (rendered **only** when agents are `working` or `needs`).
  - **Bottom:** Ambient PTT Voice Mic button.
  - When `#panel` is open (`ui.panel = true`), hide duplicate rail controls or collapse into the docked edge.

#### 3. Deconflict Drone Feed PiP & Dock Bottom-Left
- **Location:** `console.css` (`#feedWing`) and `terrainEngine.ts` (`.tte-pip-view`, line 2372+)
- **Problem:** `#feedWing` sits bottom-right (bleeding behind `#cards`), and `.bl`, `.bc`, `.br` text elements collide inside the 240px container.
- **Fix:**
  - In `console.css`: Dock `#feedWing` bottom-left: `left: 16px; bottom: 68px; width: 288px; z-index: 15;`. When `#timeline` is visible (Replay mode), lift `bottom: 120px;`.
  - In `terrainEngine.ts`: In `.tte-pip.is-compact`, hide the middle `.bc` link readout (`display: none;`) to give `.bl` and `.br` telemetry ample breathing room.

#### 4. Resolve Road-Cut Status Contradiction at `T+116`
- **Location:** `commandConsole.ts` (`renderNow()`, around line 789)
- **Problem:** Header counts `cutPending` and shows `1 needs you`, while `renderNow()` checks `if (!mine.length && !routed.length)` without checking `cutPending`, displaying `Nothing needs you.`
- **Fix:** Include `cutPending` in the empty state guard of `renderNow()`:
  ```ts
  const cutPending = !ui.cutAcked && engine.getOverlayLayerIds().some((id) => id === 'route-a-cut' || id === 'cut-marker');
  if (!mine.length && !routed.length && !cutPending) {
    // render "Nothing needs you" box
  }
  ```

#### 5. Snap Fractional Typography & Clean Scroll-Fade Mask
- **Location:** `console.css`
- **Problem:** `10.5px`, `11.5px`, `12.5px` cause blurry sub-pixel antialiasing on Windows 125%/150% scaling. The 32px CSS `mask-image` on `.cards` dissolves bottom buttons.
- **Fix:**
  - Snap font tokens: `--fs-badge: 11px; --fs-caption: 12px; --fs-body: 13px; --fs-readout: 22px;`.
  - Remove or reduce the bottom fade mask so action buttons (`Authorize P-1`, `Reject plan`) remain crisp and opaque.

---

### Phase 2: Visual Information Telemetry in Decision Cards

Port the visual telemetry from `qa/reference-v3/prototype-spatial-capsule.html` into `commandConsole.ts` (`renderGate()`):

1. **Side-by-Side Visual COA Clearance Bars (`.coa-visual`):**
   - Replace the dense text-only comparison with two side-by-side clearance cards:
     - `COA A (Recommended)`: Big `38 MIN` readout, cyan clearance progress bar (`vbar-fill`, 82% width), and `+17 MIN BUFF`.
     - `COA B (Alternate)`: Big `21 MIN` readout, muted progress bar (44% width), and `+0 MIN TIGHT`.
2. **Household Exposure Segmented Strip (`.exposure-strip`):**
   - Segmented bar showing `37 Mandatory` (vermilion) and `345 Warning` (amber).
3. **89% Historical Risk Radial Arc Gauge:**
   - Visual SVG circular arc gauge in the 90-Second Sprint card showing 89% correlation with historical breakout datasets.

---

### Phase 3: Crew Deck (`L1` 58px) & Risen Bento Stage (`L2` 320px)

1. **58px L1 Glance Bar:**
   - 5 distinct mission bays: `01 Recon` (drone status & link), `02 Fire/Wx` (wind vector & RH trend), `03 Egress/Homes` (evacuation clearance), `04 Fleet/Units` (ground crews E-31, E-32, SH-12), `05 Comms/Bridge` (ICS-205 tactical bridge).
2. **320px L2 Bento Stage:**
   - Non-scrolling 2-up Bento grid using Scrolltide `Signal` shared-hairline styling (`border: 1px solid var(--border-sub)` with `border-collapse` aesthetic).

---

### Phase 4: 2027 Tactile Daylight Porcelain Skin

Port the daylight theme tokens from `qa/reference-v3/prototype-spatial-capsule.html#L101-L126` into `console.css`:
```css
body[data-skin="daylight"] {
  --color-background-primary: #DCE3EA;
  --color-card-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(246, 248, 251, 0.98) 100%);
  --color-well: #EFF2F6;
  --color-rail: #12151B; /* Retains dark obsidian contrast capsule */
  --color-border-primary: rgba(15, 23, 36, 0.11);
  --color-text-primary: #0E131B;
  --color-text-secondary: #4A5565;
  --color-shadow: 0 14px 34px rgba(15, 23, 36, 0.12);
}
```

---

## 🚀 VERIFICATION CHECKLIST & FINAL COMMITS

Run in terminal:
```bash
npm run typecheck
npm run build
node tools/verify.mjs
node tools/e2e.mjs
```

Once all tests pass:
```bash
git add -A
git commit -m "feat(v3): integrate spatial UI, getone.one edge capsule, visual COA clearance bars, and porcelain daylight skin"
```
Ensure working tree is clean and `git status` reports nothing untracked or uncommitted.
