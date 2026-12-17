# Sentinel / Pixel and operator audit

10 December 2026 · Encinal Canyon · Chrome desktop exercise · Before refinement

**Recommendation — keep the terrain, five-bay deck and right-edge TALON capsule. Resolve contradictory instructions before polishing the surfaces.** The strongest part of this design is what happens when a forecast changes. At T+89.5, the correction explains the new infrared evidence and the shift from T+2:09 to T+1:55. At T+92, a person who rejects the proposed revision can still be told that it is in force. That single transition is the best test of whether the copilot deserves trust.

[Inspect the pixel atlas](SENTINEL-PIXEL-ATLAS.html) · [Read all choice timings](SENTINEL-PRECISION-CHOICES.md) · [Operator tasks, real systems and participant protocol](SENTINEL-OPERATOR-EVALUATION.md) · [Original journey report](SENTINEL-JOURNEY-REPORT.md)

## Decision before the next design pass

| Lens | Judgment | Why |
|---|---|---|
| Visual identity | 4/5 | The topographic view, telemetry type and dotted capsule are distinctive. Preserve them. |
| Geometry and typography | 3/5 | Consistent outer frame and action heights. Small telemetry, inconsistent gutters and a hidden queue reduce legibility. |
| Responsive behavior | 2/5 | At 1280 × 800, opening the thread leaves about 36% of tested screen points available to the map. The operator loses the deck when asking a question. |
| Decision feedback | 2/5 | Records and visible updates arrive separately. The selected question, route and revision can drift apart. |
| Operational credibility | Hold | An observer cannot rely on the approved route, historical controls or even the type of request in every scenario. |

These are design judgments, not user scores. This is a browser-based expert walkthrough. No operator participated, no agency was contacted, and no aircraft or external AI service was used. The result establishes observable behavior. It cannot measure a person's situation awareness, reaction time, trust, or real-world benefit.

## 1 / Findings that change an operator's answer

| Priority and reproduction | Observed consequence | Fix and retest |
|---|---|---|
| **Blocker · Type of decision.** Open S-03 at T+6.4. Read the county report card and the evacuation bay. | The card explicitly says no evacuation is proposed. The bay says “Evacuation plan pending.” [Capture](../qa/precision/contain.png) · [Cause](../commandConsole.ts#L1547) | The bay checks any open gate. Bind it to an evacuation decision ID. Show “No evacuation proposed” here and “County report pending” under Communications. Test every non-evacuation gate. |
| **Blocker · Approved route.** At P‑1 compare, select B, authorize, open Evacuation. | The player commits B. The board still labels B as proposed alternate while the request awaits receipt. At the later checkpoint the earlier journey also found A primary. [Immediate](../qa/precision/authorized-b.png) · [Later](../qa/journey-audit/route-b-contradiction.png) · [Pointer trace](../qa/precision/retry.json) | Distinguish “B authorized locally” from “agency receipt pending.” Bind route, version, packet, board and log to the same decision. Verify A, B, rejection and expiry separately. |
| **Blocker · Rejected change.** Authorize A, reject the north draft at T+90.5, inspect T+92. | The decision says keep A. The warning says the north reroute is committed. [Decision](../qa/precision/dissent.png) · [Result](../qa/precision/declined.png) · [Branch](../commandConsole.ts#L1117) | Read the authorized revision ID. State “A remains approved. North revision declined. Road status unconfirmed.” Keep the hazard separate. |
| **Blocker · Historical action.** At T+116 enter after-action review, acknowledge, press R. | Review identifies itself as read-only yet the live alert disappears. The earlier test also shows forecast acknowledgement suppressing the later threshold. [Review](../qa/precision/history-2.png) · [Live](../qa/precision/back-live.png) · [Handler](../commandConsole.ts#L2439) | Make every historical route action inert at the command boundary. Key acknowledgement to exercise run, hazard, severity and revision. Verify the next hazard still interrupts. |
| **High · Evidence conflict.** Promote the two-source disagreement, then choose its own Why. | The log answers “Why: Plan P-1” while the operator is inspecting heat. [Capture](../qa/precision/why.png) · [Log](../qa/precision/tasks.json) | Pass the selected item, evidence and timestamp into Why. Test each queued item before and after promotion. Match the response title and source to the clicked card. |
| **High · Certainty.** At T+116 compare the warning and latest Egress entry. | The warning still lacks ground confirmation. The thread asserts fire is on the road. At T+92 the draft already speaks of closure as definite. [Threshold](../qa/precision/time-116.png) · [Draft](../qa/precision/time-92.png) | Maintain one evidence status. Use “Projected time reached · field check pending” until a separate observation exists. Preserve precautionary language separately. |
| **High · Clock.** Compare the two themes at T+6.5. | The header and camera move from 03:53 to 10:18 PST, a 6 h 25 min shift. The fixture has two epochs and the clock chooses one by lighting. [Dark](../qa/precision/expanded.png) · [Light](../qa/precision/sun.png) · [Clock](../scenarioPlayer.ts#L830) | Fix the incident epoch at mount. If daylight is a distinct exercise, make it a scenario choice. Changing color preference should preserve every timestamp, including exports. |
| **High · Missing context.** Open the deck and then the orb, and repeat in reverse. | Opening either closes the other. The card stays. The operator cannot consult the board and TALON's explanation side by side even at a wide desk. [Deck handler](../commandConsole.ts#L2432) · [Render rule](../commandConsole.ts#L516) | Keep the capsule fixed. Preserve the last selected bay, selected object and scroll position. On small screens attach the relevant evidence row to the answer. Test concurrent surfaces at wide sizes only when neither obscures the map target. |

## 2 / Layout measurements

CSS pixels at device scale 1. These widths are exercise samples, including a 1024 px stress test. They do not define the supported range. “Map” estimates the fraction of a 20 px viewport grid whose top hit is a canvas. It includes map-related canvas surfaces and ignores pointer-transparent overlays. It measures pointer access, not visible fire area. Same scene, T+6.5. A dash means that combination was not sampled.

| Viewport | Compact map | With evacuation deck | With thread | Stack below fold | At initial scroll |
|---|---:|---:|---:|---:|---|
| 1024 × 640 | 43.3% | 24.7% | — | 287 px | Evidence links and queue out of view |
| 1280 × 720 | 53.4% | 35.2% | 36.2% | 207 px | Why, map link and queue out of view |
| 1280 × 800 | 56.1% | 39.5% | 36.1% | 127 px | Both queue centers hidden |
| 1366 × 768 | 55.4% | 39.1% | 36.3% | 159 px | Both queue centers hidden |
| 1440 × 900 | 60.5% | 47.9% | 42.6% | 27 px | Second queue center hidden |
| 1536 × 864 | 62.5% | 50.2% | 44.3% | 63 px | Second queue center hidden |
| 1680 × 1050 | 68.5% | 58.8% | 49.8% | 0 px | Both queue centers available |
| 1920 × 1080 | 72.1% | 64.0% | 56.0% | 0 px | Both queue centers available |
| 2560 × 1440 | 82.6% | 78.0% | — | 0 px | Fixed-width compact stack |
| 3840 × 2160 | 90.8% | 88.7% | — | 0 px | Fixed-width compact stack |

[1280 default](../qa/precision/native.png) · [1280 compact](../qa/precision/plan-1280-800.png) · [1440 with thread](../qa/precision/expanded.png) · [1920 with thread](../qa/precision/reverse-1920.png) · [3840 compact](../qa/precision/plan-3840-2160.png)

**The queue is the weak point.** At 1280 × 800 the first queued item starts at y=732.4. The deck starts at y=732. The second begins at y=807.6. The rail shows three requests, but the other two subjects are effectively offscreen. Scrolling can reveal them. The [stack hides its scrollbar](../console.css#L641). Keep the number, highest-priority subject and nearest deadline visible in a persistent queue control. A badge alone cannot answer what is waiting.

**Expanding comparison makes the explanation harder to reach.** At 1440 × 900 the stack overflow rises from 27 to 230 px. Authorize moves from y=470.3 to 673, while Why moves from y=661.1 to 863.8 behind the dock. During [dissent](../qa/precision/dissent.png) the form receives a conspicuous cyan focus ring, but the earlier alert's acknowledgement has scrolled above the visible card area. Preserve a one-line alert summary and return focus to the originating control on cancel. [Expanded comparison](../qa/precision/compare.png)

**At 1280 × 720, expanding comparison pushes both decision buttons out of the visible scroll region.** The available stack ends at y=654. Authorize starts at y=673 and Reject at y=721. Overflow reaches 410 px. At 1024 × 640 the open deck spans x=12–624 and the decision card begins at x=580. The 44 px collision covers the close button and structure times. The bay toggle remains an alternative. Constrain the bay to the space before the card or put its close target on the left. [Short comparison](../qa/precision/short-compare.png) · [Narrow deck](../qa/precision/ready-1024.png)

**There is a 2 px geometric overlap in the vertical budget.** The stack starts at 68 and can extend to viewport height minus 66. The deck begins at height minus 68. At 1440 × 900 this means y=834 versus 832. The overlap is between container bounds. It does not imply all buttons are blocked. Use one computed bottom boundary, preferably 8 px above the dock. Card and panel tops differ by 4 px. Align them at y=72 or make the offset serve a clear grouping purpose. Keep the 12 px side margins and 12 px horizontal seams.

### Component ledger

| Surface | Measured construction | Assessment and proposed refinement |
|---|---|---|
| Header | At 1440, x=12 y=12, 1416 × 48, radius 10, gap 8, left/right padding 12/8. | Good posture hierarchy. T+0:07 in the header and a 9:30 countdown at T+6.5 mix rounding and precision. Show seconds during a gate and label issued time separately. |
| Map and tools | Map tools at x=12 y=72, about 111 × 44. At 1280 × 800 with thread, opening Layers reduces the canvas-hit share to 22.2%. | The toolbar is compact. Labels beneath the proposal and at the left edge lose context. Frame the selected feature inside unobstructed bounds and test the whole label, including the hairpin. Close the layer list without losing selection. |
| Right rail | 44 × 140, right inset 12, centered. Face and mic 36 × 36, agent control 18 × 44. | Keep the dots and footprint. Widen only the invisible agent hit area to 36 px. Distinguish net mic from speech input in visible feedback. Explain whether 2/2 is used or remaining. |
| Thread | x=1000 y=72, 372 × 698 at 1440. Width becomes 400 at 1680. The body is 370 × 453 with 1066 px of overflow at P‑1. | Keep history scrollable. Put the newest answer and its target together. A long thread should not be the only record of a pending exception. |
| Decision | x=612 y=68, width 376. Inner width 342 after 16 px padding and borders. Two 342 × 44 actions separated by 4 px. | Good acquisition size. Avoid duplicating prose between card and thread. Order the evidence, decision delta, recipient and action in that sequence. Keep rejection equally reachable. |
| Composer | Help is cut at the right edge of the 372 px panel. The suggestion row uses hidden horizontal scrolling. | Surface three relevant suggestions and a labeled More control. Keep free text and guard typed authorization. [Rule](../console.css#L878) |
| Crew deck | At 1440, x=12 y=832, 1416 × 60. Five 282.8 × 58 segments. Open bay 712 × 320 at 1280 × 800, two 355 × 320 articles. | Strong rhythm. The articles exceed the panel's inner height by 2 px. Fit them to the inner height. The main issue is which evidence is visible while closed. |
| Log, Review and timeline | At 1280 × 800 the Log body has 1978 px beyond the viewport. The Review tab body has 577. The after-action mode is separate. | Label the tab “Summary” if it only previews a record. Reserve “Review” for historical mode. Show selected time and live head together. [Log](../qa/precision/log.png) · [Tab](../qa/precision/review.png) · [Mode](../qa/precision/history.png) |
## 3 / Typography, contrast and targeting

The browser loaded Geist and Geist Mono. Preserve the sans/mono split. The hierarchy inside the card is more successful than the hierarchy between status, evidence and secondary commentary.

| Role | Computed at 1440 × 900 | Design action |
|---|---|---|
| P‑1 title | 15 px, weight 600, line 19.5 | Keep one short decision title. Put the selected route and version here so the authorization is unambiguous. |
| Body and option labels | 13/19.24 at 400 and 500 | Keep this scale for prose. Reduce repeated narrative first. |
| Countdown | 12/12 at 600 | Specify “Decision expires in” or “Road impact in” so two clocks cannot be confused. Use stable tabular digits. |
| Authority and model basis | 11/15.4 and 11/16.28 | Try 12/17 for the receiving authority and critical evidence age. Verify the short-height action remains visible. |
| Hairpin and video data | 10 px, including thermal reading and coordinates | Below the [documented 10.5 px data floor](../DESIGN.md#L39). Move decision-relevant readings to 12 px with an opaque backing. Leave secondary video ornament subordinate. |
| Evidence targets | 22 px tall. Camera 01 is 23.8 × 22 and IR 22.4 × 22. | Start with 28 px minimum for compact evidence and camera controls. Preserve the 44 px primary decisions. Validate spacing at the crowded edges. |

**Measured contrast.** On the dark card the title measured about 15.72:1, body 9.77:1 and model basis 6.44:1. The same authorization consequence moved from about 9.97:1 in dark to **4.02:1 in daylight**, with foreground rgb(0,121,168) on sampled rgb(223,235,240). The daylight pending count measured **3.56:1** in the capture. Darken the former or lighten the tint and use white on the dark amber badge. Recheck both themes at rest and on hover. The native camera reading sampled at 4.26:1 on a changing scene. Give it a solid backplate and test the brightest and darkest feeds.

The atlas estimates contrast from the computed RGB foreground and the most frequent local screenshot color sampled under a text rectangle, excluding weak samples. Translucency, moving labels, anti-aliasing and overlaps can bias individual estimates. These observations flag review candidates. They do not certify accessibility. [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) generally requires 4.5:1 for normal text. [Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) includes spacing and other exceptions to the 24 × 24 CSS px criterion. A single small dimension alone does not prove failure.

**Keyboard.** In the pointer and keyboard trace, ArrowRight and End left Thread selected. Tab reached Log and Review separately. T closed and reopened the panel, with focus observed on the document body. After recording dissent, focus also fell back to the body. Adopt one tab stop with arrow navigation for the tab list. On dismissal, restore the invoker. On completed decisions, focus the next actionable heading or receipt. Verify focus remains visible when the card scrolls. [Focus guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

**Motion.** Reduced motion removes the 2.4 s attention pulse. Panel entry shortens from 200 to 120 ms and the face transitions shorten from 120 to 80 ms. Keep a static pending count in both modes. The suggestion strip measures 363 px inside 346 px, leaving 17 px outside the initial view. [Computed styles](../qa/precision/motion.json)

## 4 / What each bay should tell the operator

| Bay and its two panels | What works | Refinement and pass condition |
|---|---|---|
| [Drone feed · Gimbal / Sensor & link](../qa/precision/recon-ready.png) | A specific aircraft and sensor remain identifiable. | Add capture age, connection and pilot handoff state. A stale image must never imply live coverage. Make camera choice distinct from command. |
| [Fire and weather · Weather / Growth](../qa/precision/firewx.png) | The deck shows 5.7 ac, the chart rounds to 6, and the thread retains the earlier 4 ac observation at T+4. These can coexist. | Add “as of” to each and use consistent precision at the same time. Label measured area, projection issue and horizon separately. Keep the dashed forecast. |
| [Evacuation · Zones and routes / Structures](../qa/precision/both-1280-800.png) | The paired geographic and structure view is useful. | At approval, “No homes projected in 60 min” displaces the decision status despite a pending agency request. Prioritize current plan, affected zone and agency receipt. Give projections a separate horizon and explicit unknown state. |
| [Resources · Aircraft / Ground](../qa/precision/resources.png) | Unit identity and state are available on expansion. | “7 units · min 14%” mixes all units with the minimum drone battery. Put the aircraft ID and battery together. Keep total ground and air counts separate. |
| [Communications · Command bridge / Timeline](../qa/precision/comms.png) | Contact and channel are visible. | “4 field contacts” says little about a pending request. Prefer the oldest overdue receipt, then pending count. Replace “1 marks” and “1 units” in low-count cases. Distinguish local sync from a field reply. |

At 1680 × 1050 the dock label “Evacuation plan pending” triggered a width-overflow check even though it fit at 1536 and 1920. It also triggered at 1024. Test the entire 1560–1920 interval with realistic strings. A wider breakpoint can introduce additional content. Avoid abbreviating a critical state merely to keep a decorative element.

## 5 / TALON responsiveness

**45 options checked across five scenarios.** The retained run recorded 42 decisions, including 14 dissent flows. One comparison edited the proposal. Two supervisor choices stayed outside the operator interface. All measurements use the scripted copilot. Each choice has one sample, so the high percentiles describe this mix of choices on this machine. They do not predict production performance.

| Observation | Median | P95 | Worst |
|---|---:|---:|---:|
| Handler return, 42 | <1 ms | 2 ms | 5 ms |
| Dissent form available, 14 | 54 ms | 685 ms | 685 ms |
| Log length changed, 42 | 188 ms | 201 ms | 212 ms |
| Card, thread and rail text changed, 42 | 607 ms | 3177 ms | 4081 ms |

**A decision can be recorded long before the working surface catches up.** Nine of 42 card text changes took over one second in software-rendered Chrome. On the WUI stalled-clearance choice, the log changed around 189 ms and the next card text around 3984 ms. The small-incident release took 4081 ms. These are DOM observations during scene remounts, not screen-paint timings or a diagnosis of the rendering bottleneck. Repeat on the target hardware with a warm scene and a performance trace before changing animation durations.

The 28 direct answers use a deliberate 180 ms latch. Their median observed log change was 191 ms. The 14 dissent confirmations logged in under 1 ms at the median after the separate form. Keep the chosen action visibly pending until the decision ID is recorded. Show “Recorded locally” separately from acceptance by an agency. Exercise duplicate input and delayed redraw. For Route B selection the primary changed without an observed card text change in the sample window. A persistent “Selected B” near Authorize would remove dependence on color or map movement.

One center check failed during rapid incident switching. An assignment toast covered “FT‑01 EO look at the plot.” A DOM click still succeeded. Treat this as a stress-case obstruction. Scope or clear prior incident toasts, then repeat with physical pointer input. Do not infer that every user can click every option from successful event handling alone.

[All option rows, seven command probes and timing method](SENTINEL-PRECISION-CHOICES.md) · [Raw samples](../qa/precision/timing.json) · [Task trace](../qa/precision/tasks.json)

## 6 / Refinement order and exit checks

1. **Correct the record.** Across A, B, decline, lapse, revision and history, require zero disagreements among the decision, board, map, thread and packet. Check every non-evacuation gate and both themes.
2. **Make the next question answerable.** Keep active route, model versus observation, authority, source age, unresolved queue and recipient status available without reopening a panel. Verify Why with every promoted item.
3. **Fit the work to the viewport.** Compare 1280 × 720, 1366 × 768, 1440 × 900 and 1920 × 1080 with comparison expanded, a dissent form open and an interrupt arriving. Require accessible actions, an obvious queue and unobscured focus. Check real browser zoom separately.
4. **Measure with people.** Run the [moderated protocol](SENTINEL-OPERATOR-EVALUATION.md) with practitioners. Compare the same incident evidence with and without TALON assistance. Track wrong-plan handoffs and missed changes before comparing speed.

For the portfolio, lead with the change in road-impact time and let the operator disagree. Show the logged dissent, unchanged plan, unresolved road status and revised handoff together. That tests the value of a copilot much more clearly than its ability to produce a polished summary.

## Scope and reproducibility

The atlas contains 65 captures across ten screen sizes, five exercises, two themes and selected live, review, correction, dissent and projected-loss states. It includes 8,764 text-range observations and 3,215 control observations. Repeated components count again in each state. Range centers can fall behind overlays. A missed center is a prompt for inspection, not proof that an element is unreachable. Geometry was read just before each screenshot, so animated map labels may move. Three captures taken mid-transition were replaced with settled samples. Keep the atlas alongside the qa/precision folder.

From the repository root, use Node to run [layout](../qa/precision/layout.mjs), [operator](../qa/precision/operator.mjs), [corrected paths](../qa/precision/retry.mjs), [short screens and motion](../qa/precision/extra.mjs) and [choice timing](../qa/precision/timing.mjs) individually. The timing harness reads the [existing branch inputs](../qa/sentinel-journey/branches.json). [Atlas generator](../qa/precision/atlas.mjs) and [ledger generator](../qa/precision/ledger.mjs) produce the drill-down files. Reruns overwrite QA output and performance values will vary. The application used its installed Puppeteer harness because the local Python launcher was inaccessible.

The [prior visual audit](SENTINEL-DESIGN-AUDIT.md), [token register](SENTINEL-TOKEN-REGISTER.md) and [action inventory](SENTINEL-JOURNEY-ACTIONS.md) provide baseline coverage. This measurement pass samples rendered states and the full authored choice set. It is not an exhaustive pixel diff against a supplied master, a test of every possible sequence, a screen-reader audit, a live model benchmark or validation of emergency operations. No app source, fixtures or design tokens were edited.

