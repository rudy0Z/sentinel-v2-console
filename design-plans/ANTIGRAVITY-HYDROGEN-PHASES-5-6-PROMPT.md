# Sentinel · Hydrogen implementation brief for Phases 5A–6C

**Run instruction — start 5A now, complete 5B and 5C, then stop for visual direction.** Sections 6A–6C define the continuation after Rudra supplies the visual handoff. Reading those sections does not authorize starting them. If a later user message explicitly changes the boundary, follow that message.

You are the implementation owner for Sentinel, a desktop wildfire response coordination prototype for a product design portfolio. Work in `D:\Downloads\Sentinel new version`. Implement and verify the working experience in the existing app. This is a build assignment. Begin with a short inspection, then write code. Do not finish with another planning document.

## What Rudra needs from this run

Deliver a working, explicitly labeled exercise that Rudra can open locally and operate without developer tools. While reviewing an older incident, the operator receives a live report, supervises the work already underway, decides how to cover a missing view, updates the right dispatch incident, manages an interruption and returns to the exact earlier task. A second, separately selectable exercise checkpoint demonstrates how the same forecast changes TALON's behavior under different active plans.

Use the current visual system as the working shell. Rudra is developing the final visual direction in parallel. Do not race that work by designing new layouts or polishing the entire app. Make all new behavior visible and operable through the existing console. Do not leave the result accessible only through a test hook.

## First read and precedence

Read the following files in this workspace. Follow their relative links when a particular decision needs context. Do not repeat the prior research, reference hunt or full Pass 4 audit.

1. `docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md` for the original challenge.
2. `design-plans/SENTINEL-PHASES-5-6.md` and `design-plans/SENTINEL-PHASES-5-6-REVIEW.md` for scope and objections.
3. `design-plans/SENTINEL-OPERATOR-AUTHORITY.md`, `design-plans/SENTINEL-FIRST-90-SECONDS.md` and `design-plans/SENTINEL-AUTHORITY-AND-90S-HANDOFF.md` for the study, its seven outcomes and A01–A14.
4. `design-plans/SENTINEL-TALON-ATTENTION.md` and `design-plans/SENTINEL-TALON-UI-MOTION.md` for presentation rules, the journey ledger, existing defects and M01–M08. Implement the underlying attention behavior now. Reserve the final motion and visual treatment for Phase 6.
5. `design-plans/SENTINEL-PHASE-5-OPERATING-MODEL.md`, `design-plans/SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md`, `design-plans/SENTINEL-PHASES-5-6-SCENARIOS.md` and `design-plans/SENTINEL-PHASES-5-6-EVALUATION.md` for the detailed scenarios, stable workspace and evaluation criteria.
6. `DESIGN.md`, `docs/TALON-INTERACTION-ARCHITECTURE.md` and the relevant sections of `design-plans/ANTIGRAVITY-PASS4-IMPLEMENTATION.md` and `design-plans/ANTIGRAVITY-PASS4-VERIFICATION.md` for the existing design contract, prior fixes and available test tooling.

Rudra's latest instructions govern. For the new study, use the later authority, 90-second and attention documents where earlier examples differ. For the original exercises, preserve the existing delegation model and outcomes. Keep the distinction visible in the exercise label and reports. Do not silently rewrite the source documents or amend design principles to justify an implementation choice.

## Protect the existing work

- Inspect the working tree, local changes and untracked files first. This workspace contains substantial existing work. Treat the current working files as the starting point, including uncommitted changes. Record a small before-manifest of files you expect to touch. Avoid reset, checkout, clean, stash, mass formatting, unrelated rewrites, commits, pushes and deployments. Never discard another agent's or Rudra's work.
- Existing app entry is `index.html`. Inspect `commandConsole.ts`, `scenarioPlayer.ts`, `talon.ts`, `talonAgent.ts`, `scenarioFixtures.ts`, `tools/encinal-scenario.mjs`, `data/scenarios/`, `console.css`, `tools/build.mjs` and `tsconfig.json` as needed. Use the TypeScript sources and normal build. The build emits root JS and inlines selected modules in `harness.html`. Do not hand-patch generated bundles. Preserve existing harness operation when adding imports.
- Keep the default entry, original five scenarios, 20 authored decisions and 45 existing options available and behaviorally intact. Isolate new study data and run state. Add a discoverable study entry using existing scenario or watch controls plus reproducible direct URLs. Keep study-only choices outside the original ledger. Do not run a wholesale data fetch or regenerate unrelated fixtures.
- Preserve the terrain engine, right-side TALON capsule, upper 36-dot control, middle Activity dots, microphone position, five deck categories and order, one default contextual workspace with a 400 px starting width, deliberate pinned comparison and explicit Live/Review distinction. Preserve conversation, Why, shortcut safety, keyboard focus, drafts, evidence links, manual camera ownership and accessibility. No move to the header, permanent chat pane, new dashboard, floating agent windows or separate application.
- Use local deterministic events and mock partner responses. No real dispatch, device control, public alerting, active radio, live AI calls, secrets or new external services. No fabricated agency authority, model performance or operator research. Label the new experience as a simulation. Do not introduce a framework, animation dependency or unrelated infrastructure.
- In Phase 5, allow narrowly scoped presentation changes needed for new controls, clear labels, focus, status, recovery or inaccessible content. Reuse tokens and patterns. Preserve typography, palette, visual hierarchy outside the active task, global geometry, imagery, branding and motion styling for Phase 6. Keep any necessary CSS changes small, isolated and listed in the report.

## 5A · Operational intelligence and authority — implement first

Build a single consistent account of what happened, what is currently true and who owns the next action. Extend existing abstractions where practical. Avoid parallel stores for separate UI components.

1. Define study records for assignment and permissions, observations, coverage, mission, dispatch relationship, versioned packets, decisions, follow-ups, effective plans and saved review state. Bind them to exercise run, incident, subject, source and applicable times. Keep observation time separate from arrival time and effective time.
2. The main operator is an Autonomous Response Coordinator. They can inspect, assess, request coverage, review and send authorized evidence, submit proposals to command, explain dissent and request a handoff. They cannot approve their own external request, pilot multiple aircraft, commit field units, declare road closure or issue a public alert by selecting a recommendation.
3. Retain standing and operator execution paths. A standing action needs a current cited instruction, valid conditions, identified executor and result evidence. TALON can reconcile and prepare drafts within scope. A partner decision is an incoming event. Never infer execution from a model reply, simulation clock alone, silence, missing data or a previous role.
4. Check permissions and material evidence again on activation across pointer, keyboard and other entry points. An expired grant, changed location, stale draft or changed recipient blocks only the affected action. Preserve the draft and offer a reason and permitted recovery. Prevent stale Enter, option shortcuts, typed approvals and spoken text from committing a different action. Keep manual evidence and contact paths usable when TALON is unavailable.
5. Distinguish draft, submitted, received, accepted or declined, assigned, airborne, on scene and useful observation. Keep proposal submission, command decision, effective version, field action, publication by channel and delivery separate. Bind late receipts to their own versions. Handle unknown send result, retry of the same packet, amendments, withdrawal and handoff without duplicates or automatic resubmission.
6. For the study, do not connect submission to legacy `@authorize`, `@approve` or time-based publication effects. Check player, visual overlays, status copy, map layers, Activity, Why, conversation, history and export for contradictions. Preserve the original exercise as a comparison.

**5A exit evidence.** Demonstrate a permitted request, changed permission before send, duplicate activation, lost response, late receipt and command denial. Show that none creates an unearned flight, resource commitment or issued alert. Run targeted logic checks and typecheck, then proceed directly to 5B.

## 5B · First 90 seconds and multi-drone coordination

Build a complete opening study with local, repeatable variants. Make the primary journey easy to launch. Study controls may choose an initial condition before a run. During the exercise the operator acts only through their assigned role.

- Begin in the earlier S-04 permit review with a selected plot, playhead, map view and editable private note. A live Trancas ridge report arrives while the operator is working. Keep the current task and controls in place. Show one persistent live notice and explicit **View live**. The live incident advances independently while the operator remains in Review. Do not auto-mount Live on a timer.
- At detection, show the caller report and S-7 observation with uncertainty. Represent the existing FT-01 patrol diversion and SO-2 notice as one mission with separate event times. Show the paused sweep, replacement coverage if known, who owns the task, last reliable evidence and how to contact aviation. Avoid any claim that a missing observation implies a clear area.
- In parallel, check the dispatch relationship. The main study uses a fictional linked incident. Add supported paths for a verified new report, ambiguous candidate matches, and an unavailable link. Never silently merge or duplicate incidents. Do not block an authorized urgent contact because an automated lookup failed.
- Supply an explicit exercise fact or attributed assessment about a missing far-slope view. Show FT-02 as a candidate only when supported. Explain the displaced standby capacity and continuing sweep gap. Let the operator request a second view, keep current watch with a next check, or inspect another available source. A coverage request goes to aviation. Flight decisions and telemetry arrive separately.
- Use the study's relative timeline. FT-01 arrives at about 64 seconds. Corroborating heat appears at 78 seconds. The 90-second point is an observation checkpoint. No forced submission, fabricated countdown, early confirmation, autopilot choice or 84-second teaching pause. Keep the original scenario holds in the baseline. Separate real elapsed time, prompt-visible time, exercise time and partner latency.
- At the second observation, show source, location, time, uncertainty, destination, relevant attachments and draft content. Share only the new evidence with the correct recipient. Preserve manual contact, deliberate wait, unsent state and unknown outcome. Do not replace a focused coverage choice when a new update appears. A later standing dispatch does not acknowledge an earlier packet.
- Support all seven outcomes in the opening document. Cover pending review, an independently evidenced launch, equivalent current camera coverage, unavailable aircraft, unanswered live notice, contrary evidence and an uncertain send result. A late request can miss the 90-second milestone. Preserve the actual result.
- Allow explicit return to the earlier record and back to live work. Restore playhead, plot, camera, drawer, scroll, note, caret and focus where applicable. Show what changed while the operator was away. Do not leak private work between incidents, users or independent runs.
- Close the opening at an explicitly labeled reviewable checkpoint with outstanding work visible. Keep the checkpoint separate from a decision expiry. If the study continues, reconcile the existing fixed FT-02 launch at minute four and every downstream observation, track, dock label, battery handoff, forecast and export. If those dependencies are not modeled, end the study cleanly and use the independent later checkpoint in 5C. Do not splice an unavailable aircraft into a later simulated success.

**5B exit evidence.** Operate the main path in a real browser through visible controls at 2560 × 1440. Include at least one continuous run through the checkpoint using the actual study clock. Record elapsed time and holds honestly. Use deterministic jumps for other branch checks, labeled separately. Capture proof of the previous task restored and a failed or unavailable resource handled. Continue directly to 5C.

## 5C · TALON attention, decisions and recovery

Implement the actual attention policy and its functional UI states. Use existing visual treatments for now. Leave the final animation, sound design and visual polish to 6B.

1. Evaluate authority independently from presentation. For each material event, determine source, freshness, affected dependency, current assignment, effect of delay, owner and supported action. Then select quiet record, in-place update, question or recommendation, or interruption. Store a brief reason that can be inspected. No opaque urgency score or invented time threshold.
2. Use a stable event identity and obligation identity across map, deck, Activity, decisions, notices, badge, sound and history. Group results requiring the same response. Count each outstanding personal obligation once. Keep supervisor decisions, background work, external waiting and interruption-budget pips separate. Never infer resolution from opening the panel, changing a layer, muting or changing a label.
3. Handle mandatory critical alerts independently of the study's ordinary interruption allowance. Keep the existing optional two-per-ten-scene-minute setting as an exercise assumption. Suppress duplicate cues and routine success sounds. Preserve independent critical conditions, stage-specific acknowledgements and follow-up ownership. Replaying history must not replay notifications. A genuine live condition during Review still needs a live notice.
4. Keep urgent information visible without changing keyboard targets, moving the map, opening conversation or changing a microphone destination. Preserve the upper T control, Activity access and the mic's fixed footprint. Reuse existing audio cues only where the study policy calls for them. Preserve sound-off and reduced-motion settings. Keep the actual event readable in static text.
5. Implement two practical collision cases. First, at S-05 minute 6½, show the permit discrepancy, escalation and P-1 proposal with independent ownership, deadlines and preserved selection. Second, deliver a correction during a draft or simulated transmission without replacing the focused action. Show the reason if the prior action becomes invalid.
6. Implement a separately selectable later study checkpoint, labeled as such and independent of the opening. At minute 89, use a valid FT-02 observation to move the forecast from 2 h 09 min to 1 h 55 min. At minute 90, distinguish the following conditions.

| Actual effective assignment | Required TALON response |
|---|---|
| A active | Warn about the changed exposure. Offer a reviewable split proposal when available. |
| A active, B submitted | Keep A's exposure visible. Link the new evidence to the pending B request for review. No duplicate submission. |
| B active | Keep the warning and lower-canyon exposure visible. Suppress the redundant split. Flag older public wording if the exercise supplies it. |
| No effective assignment | Show the changed evidence and any actual pending owner. Do not invent a revision. |

At minute 115 present the elapsed projection as its own condition. An earlier acknowledgement does not clear it. The model cannot confirm road closure. Do not infer public issuance or household movement. Distinguish modeled travel plus queue time from the separately authored progress series. Keep estimates, observations and previous values attributable across the workspace, Why, history and export.

7. Apply the attention guide to the full journey through shared policy logic and focused fixture checks. Include routine S-03 line-held progress, reporting lapse versus deliberate hold, S-04 permit correction, S-05 escalation, coverage loss, handoff and Review. Retain the baseline's authored option outcomes. Do not expand this assignment into five full scenario rewrites.

**5C exit evidence.** Demonstrate correct attention, independent permissions, live/review isolation, manual fallback, no duplicate obligations, a material interruption during another task, and the four forecast cases. Complete the Phase 5 report below. Stop before 6A.

## Verification and time discipline

The previous pass took too long. Use a single implementation sequence and a compact evidence set. Do not restart multi-reviewer gate cycles, run a full 45-option browser matrix at each phase, or wait for redundant approval between 5A, 5B and 5C. Use the existing browser helpers and dependency versions. Keep external AI and operational services disconnected.

- Start with focused checks on changed logic. Keep new tests and output under `qa/antigravity-phase5/`. Prefer deterministic fixtures for rare branches and real DOM interactions for focus, keyboard, visible decisions and restoration. Never alter existing tests simply to produce a pass.
- After the final Phase 5 source edits, run `npm run typecheck`, `npm run build`, `npm run verify`, and `node qa/sentinel-journey-branches.mjs`. Inspect where legacy scripts write evidence and preserve prior reports. Use isolated output paths or a safe copy when needed. Run `npm run e2e` once for changed shared console paths when applicable. Use relevant Pass 4 probes only if a specific regression warrants them. Do not rerun the entire Pass 4 gate.
- Run focused browser checks at 2560 × 1440 first, with 1920 × 1080 for the highest-risk states. Test actual user-visible actions, protected text, Enter and number keys, accidental submission, radio destination, panel return, missing data, duplicate cues and study reset. Use 4K for presentation later. Do not optimize the design around 1280 × 800.
- Map every A01–A14 and M01–M08 to **passed**, **failed**, **blocked**, **deferred to Phase 6**, or **not applicable to this bounded study**, with a reason and evidence. Exercise the behavioral parts of M checks now. Final timing, motion, visual and assistive-technology validation may remain for Phase 6. A baseline branch pass cannot prove the new study works. A scripted browser run cannot establish human performance.
- Fix problems introduced by this work. Rerun affected checks after fixes. If a command stalls, capture the failure, isolate its cause, try a narrower check and continue independent work. Avoid unbounded retry loops. Report a genuine external blocker precisely. Do not repeatedly rebuild unchanged sources or regenerate screenshots for unrelated states.
- Give short progress updates after 5A, 5B and 5C, and surface any serious blocker promptly. Keep going through authorized work. Do not wait for a response to routine updates.

## Phase 5 deliverables and stop point

Save one concise report to `design-plans/ANTIGRAVITY-PHASE5-IMPLEMENTATION.md` and machine-readable results, focused screenshots and test scripts to `qa/antigravity-phase5/`. Preserve original Pass 4 evidence.

Include the following in the report and summarize the results in your final message.

1. Exact command to serve the app, working local URLs for the baseline, primary opening, alternate conditions, collision and correction cases, and a short click-by-click walkthrough. Make clear which links start a separate checkpoint. If a server is needed after the run, state its status.
2. Completed behavior by phase, intentional deviations, files touched and changes to shared code. Identify any necessary CSS work and any new assumptions.
3. A compact integration map for the upcoming visual work. For each surface list the real component or function, data fields, possible states, longest labels, control priority, protected focus and what can be styled independently. Include the capsule, urgent notice, right workspace, map annotations, five bays, Activity, mic, handoff and Review. **Do not design their final appearance.**
4. One representative capture per materially different state. Include interrupted Review, coverage choice, evidence update, degraded source, restored earlier work and the comparative forecast cases. Limit extra screen sizes to evidence of actual risks. No screenshot dump.
5. Commands, durations, pass/fail counts, unresolved problems, A/M coverage, any deferred checks and a short list of decisions that need Rudra's visual direction. Separate inherited defects from regressions. Be honest about what you actually ran.

**STOP HERE FOR THIS RUN.** Deliver the working Phase 5 study and report. Do not edit Phase 6 visuals, begin a new review cycle or self-authorize the rest of the brief. Rudra will supply the visual handoff separately.

---

## Continuation only after Rudra authorizes Phase 6

Use the latest visual handoff alongside the Phase 5 implementation report. Reconcile any conflicts before changing protected surfaces. Keep Phase 5 behavior, records and evidence stable. Work in the order below.

### 6A · Contextual workspace and information hierarchy

Implement the approved visual hierarchy and content-responsive layouts. Preserve the right-side capsule, map ownership, deck order, single default workspace, explicit comparison and keyboard return. Make the decision, recommendation versus selection, effective state, material uncertainty, authority, consequence and complete actions legible together. Replace duplicate route summaries when comparison opens. Resolve sticky-footer overlap, clipped waiting titles, stale values and panel competition. Keep specialist evidence and chat accessible with deliberate disclosure. Cover quiet, pending, blocked, degraded, long-content and recovery states.

### 6B · Visual identity, motion and sound

Apply Rudra's approved direction to typography, spacing, surfaces, map treatment, state colors, iconography and the original dotted TALON identity. Use the motion specification as a starting point, subject to the approved design. Verify static states first. Implement bounded cues tied to actual events, accessible status announcements, independent audio controls, stable mic placement, reduced motion and a static equivalent. No endless thinking effects, decorative agency chatter, new floating orb or automatic camera takeover. Use semantic design tokens and maintain critical-color discipline.

### 6C · Pixel refinement and end-to-end verification

Inspect rendered states at 2560 × 1440 and 1920 × 1080, then review 3840 × 2160 presentation. Check meaningful zoom and text scaling, daylight and dark contrast, keyboard and assistive technology, focus visibility, button reachability, clipping, spacing, long labels, competing notices, time units, map alignment, stale inputs, restored drafts and motion interruption. Repeat the representative operator journeys and resolve A01–A14 and M01–M08 with evidence or explicit limitations. Run the applicable baseline regression checks against the final build once, then rerun only affected checks after fixes. Provide a final change report, before/after comparisons and any remaining assumptions. Never present software checks as evidence that a trained operator has validated the system.
