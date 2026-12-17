# Sentinel · Antigravity implementation audit

13 December 2026 · Independent review of the three passes · Training prototype

**Decision — keep the unified workspace and return the implementation for corrections.** The operator can authorize a hidden plan, lose a written objection and later see an incorrect account of what was authorized. The new dual view also hides the decisions it promises to expose. Resolve those before expanding the styling or recording a portfolio walkthrough.

I compared the [refinement brief](SENTINEL-REFINEMENT-HANDOFF.md), the supplied completion report, Antigravity's saved baseline and test logic, and the working build. I made no application changes. The findings distinguish newly exposed behavior from defects already present in the baseline.

## What held up

| Claim | Independent result | Evidence |
|---|---|---|
| Build and decision coverage | TypeScript compiled to a separate folder. All six matching JS files were byte-identical. The branch suite returned 45 options, 43 accepted, 42 recorded, 19 omissions, 5 terminal runs and 10 compound cases. Antigravity's Pass 1 logic checks passed. | [Branch data](../qa/independent-review/branches.json) |
| Browser ledger | At 1920 × 1080 I reproduced 42 recorded choices, one proposal edit and two supervisor-only outcomes across five scenarios. No failed ledger rows. | [Results](../qa/independent-review/final-ledger.json) · [Driver](../qa/independent-review/ledger.mjs) |
| Route B sequence | Selecting B left the plan uncommitted. After authorization at 6.50 scene minutes, the settled card showed local authorization at 6.50, receipt at 6.71 and public issuance at 6.76. At 90.5 the existing split was recognized without proposing it again. | [Settled states](../qa/independent-review/focus.json) · [Daylight comparison](../qa/independent-review/selectedB.png) |
| Interrupt while composing | With escalation visible at 4.8, typing “Checking” and advancing to 6.2 kept the field, text and escalation in place. Focus alert switched to P-1 deliberately. P-1 appears twice in the strip, once as urgent and again as waiting. | [Screen](../qa/independent-review/urgent1920.png) · [Trace](../qa/independent-review/interrupt.json) |
| Scripted Why and formal Review | Why named P-1, then the heat disagreement when promoted. At 116 with autopilot, R opened read-only Review. Focus decision revealed a disabled acknowledgement. Clicking it had no effect. After R returned to Live the alert remained and could be acknowledged. | [Settled retest](../qa/independent-review/recheck.json) |
| Spatial direction | The dotted right capsule, map, five deck positions and one composer survive. At 2560 both P-1 actions were reachable with the thread open and after T collapsed it. Resources opened in a compact 712 × 168 drawer alongside the workspace. | [Open](../qa/independent-review/base2560.png) · [Collapsed](../qa/independent-review/shut2560.png) · [Resources](../qa/independent-review/resources2560.png) |

## Four blockers

### 1. A number key commits a decision the operator cannot see

In S-05 at 6.5, open **Log** and press **1**. Repeat from a fresh run on the **Review tab**. In each case the plan was uncommitted before the keypress. The operator record then contained both an authorization and the plan answer. Neither view showed the numbered options. The Review tab left the header in LIVE. Formal Review via R behaved differently.

The new folding behavior hides the card while the existing shortcut still resolves the top item. The tab handler changes the tab independently of the operational mode. See [folding](../commandConsole.ts#L701), [tab selection](../commandConsole.ts#L2767), [number keys](../commandConsole.ts#L3308) and [formal Review](../commandConsole.ts#L2553).

**Acceptance test** — exercise 1, 2 and 3 in Log, Review, expanded history, the comparison, behind a menu, and when the action is below the scroll boundary. A hidden action must never write a decision. Focus decision may reveal it. Require a separate intentional action to commit. Give Review one predictable meaning, or clearly name a live summary differently. Preserve shortcuts for visible options when T hides only the conversation.

[Log records](../qa/independent-review/checks.json) · [Review tab before the key](../qa/independent-review/reviewTab.png) · [Review tab records](../qa/independent-review/focus.json)

### 2. Approving a revision rewrites the earlier history

Authorize A at 6.5. Read the record at 7. Approve the B revision at 90.5. Read the same record at 91. The test used the real player and TALON with the repository's minimal engine adapter. Times below are decimal simulation minutes.

| Same record | At 7 | At 91 |
|---|---|---|
| Local authorization at 6.52 | A v1 | **B v2** |
| Agency receipt at 6.65 | A v1 | **B v2** |
| Public order at 6.75 | A v1 | **B v2** |
| Original authorization passed to export | A v1 | **B v1** |
| Original recommendation in Review | A v1 | **B v1** |
| Original operator choice | A v1 | A v1 |

The current route legitimately becomes B v2. The earlier entries must still say A v1. [Log rendering](../talon.ts#L433) resolves new dynamic labels against the viewing time. [Issuance](../talon.ts#L598) and [Review](../talon.ts#L666) also use later state. [Export](../commandConsole.ts#L1369) consumes those values. I checked its input directly, without downloading an export. The source also copies scheduled receipt and issuance times into the package even before those moments occur. Distinguish scheduled from observed events.

**Acceptance test** — bind the recommendation, selected route, authority, version and times to each event. Compare the original rows before and after approval, rejection, expiry, rewind and export. A later revision may append new rows. It must never change the original ones. Verify every saved receipt against its own version.

[Before and after](../qa/independent-review/history.json) · [Reproduction](../qa/independent-review/history.mjs)

### 3. Pin dual hides the entire decision surface

At 1680 × 1050, 1920 × 1080 and 2560 × 1440, enable **Pin dual** with P-1 open. The thread stays. The card has a layout rectangle, but its two button centers resolve to the map canvas. At 1680 the centers were (943, 779) and (943, 827). At 1920 they were (1183, 779) and (1183, 827).

Antigravity's check compared the card's right edge with the panel's left edge. That assertion passes even when the card is clipped. The [fixed card](../console.css#L711) sits inside a [clipping panel](../console.css#L636) with an active backdrop filter and an overflow-scrolling stage. This is the first layout boundary to investigate.

**Acceptance test** — give the split panes independent visible space. At all three widths verify both button centers and the queue via pointer, Tab and Enter, then close, reopen and resize. Disable the optional split until this passes. Keep the single-column default and right capsule.

[1680 screenshot](../qa/independent-review/dual1680.png) · [2560 screenshot](../qa/independent-review/dual2560.png) · [Hit tests and ancestor styles](../qa/independent-review/focus.json)

### 4. Writing an objection is unreliable

Reject P-1 and type “Field report”. At 6.2 the textarea held the exact words and owned focus. Advancing to 6.7 emptied the field and lost focus. I also reproduced it at 6.5 → 7.1 with “Field check outstanding”. In a separate run, entering “wind” into an empty reason field produced **“Crew or aircraft safety margin.ind”**. An ordinary first letter activates a reason shortcut.

The baseline already had the half-minute render key and single-letter interception. The new focus lock preserves which item is active but does not preserve its draft. See [render key](../commandConsole.ts#L1275), [DOM replacement](../commandConsole.ts#L1338), [key handling](../commandConsole.ts#L3272) and [Focus alert](../commandConsole.ts#L2744).

**Acceptance test** — preserve text, caret and selection across ticks, incoming alerts, switching away and returning. Keep ordinary letters literal inside text fields. Offer explicit reason buttons. On expiry show what happened and retain the unsent note for inspection. Confirm the recorded text matches the input exactly.

[Repeated clock test](../qa/independent-review/interrupt.json) · [First-letter test](../qa/independent-review/recheck.json)

## Other issues worth fixing before polish

1. **Incident state leaks.** In Communications, click TAK, type an unsent “Old incident draft”, switch to standby and then start S-05 again. The old text followed into standby. The fresh run displayed the old text and Synced without a new push. The [reset](../commandConsole.ts#L417) clears some caches but the [sync flag](../commandConsole.ts#L2926) is keyed only by recipient. Scope drafts to the incident, and delivery state to incident, recipient and plan version. Indicate that the acknowledgement is simulated. [Fresh run](../qa/independent-review/fresh.png) · [Trace](../qa/independent-review/checks.json)
2. **The recommendation changes meaning.** In the B comparison, A carries REC and B carries SEL. After scrolling, the button reads “Authorize P-1 · Route B (v1)” with “Model rec”. The [action badge](../commandConsole.ts#L932) follows the general authorization option. Keep the recommendation on the route it describes. The commit button should name only the selected route and version. [Card text](../qa/independent-review/layout.json)
3. **The projection contradicts the selected route.** With B committed at 90.5, the card calls the hairpin the “primary egress” and then says B is in force. The [fixed sentence](../commandConsole.ts#L1312) obscures which part of the split is affected. Identify the affected segment, the current plan and the outstanding confirmation separately. [Projection](../qa/independent-review/B90.png)
4. **Delayed model responses are only partly covered.** The [sequence check](../commandConsole.ts#L2505) protects map focus. The [provider loop](../talonAgent.ts#L144) can append replies and process tool calls without that same check. The scripted inline Why result worked. I did not test a live provider. Simulate reversed response order, a closed item and an incident switch before claiming that every late result is isolated. A historical reply can remain attached to its original item without taking over active controls.

## Workstation visual review

| Default P-1 at 100% CSS scale | Visible workspace | Map sample | First view of actions |
|---|---|---|---|
| [1920 × 1080](../qa/independent-review/base1920.png) | 400 × 930 | 68.8% | Authorize visible. Reject below the scroll boundary. |
| [2560 × 1440](../qa/independent-review/base2560.png) | 400 × 1286 | 76.7% | Both visible. Recent activity fits beneath. |
| [3840 × 2160](../qa/independent-review/presentation3840.png) | 400 × 1286 | 88.2% | Both visible. Physical readability depends on display scaling. |

Map sample means the percentage of points on a 20 CSS pixel grid whose top hit was a canvas. It estimates pointer access, not attention or map accuracy. [Measurements](../qa/independent-review/layout.json) · [4K measurements](../qa/independent-review/recheck-layout.json)

**Keep the 400 px column.** The strongest visual improvement is the comparison's explicit tradeoff of one modeled minute versus 21 fewer homes through the hairpin. The biggest remaining hierarchy problem is that a fixed composer receives space before the complete decision. At 1920, Reject spans y=895–939 and its center hits a suggestion chip. Scrolling reaches it. With the [daylight comparison expanded](../qa/independent-review/selectedB.png), both actions start below the viewport.

Try one compact decision footer within the existing column. While a proposal needs action, give both choices equal access, collapse suggested prompts and keep the composer available on demand. Put the scope in words, for example “37 homes under order request · 345 under warning request”. Keep channels, assumptions and expiry accessible before confirmation. A shorter waiting title such as “Request Type 3 mutual aid?” would preserve the decision verb and object. Avoid duplicating an urgent item in the queue.

Geist and Geist Mono loaded. At both desktop widths the title is 15 px, the comparison labels and assumption 12 px, and hairpin values 11 px. The type hierarchy is tight. Test 13–14 px for decision-critical comparisons, with tabular numbers and shorter labels, before shrinking any other content. On the dark map the weather labels overlap, and at 1920 the route text collides with the hairpin label. In the daylight selection frame the background labels fade strongly while the active tether crosses the map. Keep the affected route legible while reducing secondary labels. Verify the result with the pointer away and on the evidence control.

## How to close this review

1. Block hidden commits and preserve dissent. Replay every adverse keyboard and draft case above.
2. Repair historical truth and run isolation. Compare the actual exported package with the event timeline at each step.
3. Repair or withhold Pin dual. Verify first-view action visibility with the composer open, closed and focused.
4. Repeat the ledger and the workstation tests. Then observe people completing the same tasks unaided. Ask which route TALON preferred, which was selected, who received the request, what has actually been issued and what changed after revision. Record misinterpretations, missed choices and recovery, including a participant who disagrees with TALON.

**Evidence limits.** This was a code review and scripted Chromium walkthrough with real pointer and keyboard input on selected journeys. The test driver set scene time directly. The 45-row ledger uses DOM clicks, direct prerequisites and simulated data. The branch suite and ledger share fixtures. The separate browser runs exposed timing-sensitive reads, so settled retests take precedence over early samples and driver errors in the raw traces. I did not rerun every narrow-screen, inspector, voice, zoom or export path, validate field procedures, measure production latency or conduct a human usability study. The linked QA directory is local and Git-ignored. Preserve it with this report if sharing the evidence.
