# Sentinel · Phase 5 and 6 design review

**17 December 2026 · Recommendation for design review · No implementation approval**

**Keep the workspace. Revise the opening task and the meaning of commitment before building.** The strongest portfolio moment is already in the proposal. A forecast changes by the same amount for two operators. One needs a revised plan. The other has already made that change and needs to see the remaining risk. That difference shows what TALON contributes. The opening needs an equally clear moment of human control over an autonomous system.

This is a desk review of the [brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md), [operating model](SENTINEL-PHASE-5-OPERATING-MODEL.md), [workspace](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md), [scenario atlas](SENTINEL-PHASES-5-6-SCENARIOS.md), [evaluation plan](SENTINEL-PHASES-5-6-EVALUATION.md), exercise source and existing Pass 4 evidence. The walkthrough below describes expected behavior and gaps. No new participant study, live exercise or automated retest took place. All permissions and study alternatives below are fictional design assumptions.

## 1 · What I would carry forward

| Decision | Recommendation | Reason |
|---|---|---|
| One experienced coordinator in a shared operation | Keep | Other roles become visible through ownership, requests, decisions and receipts. Separate consoles can wait. |
| Prepared response with visible exceptions | Keep with a condition | A dependency that could reverse the choice stays visible even if unchanged. If the playbook version or applicability is unknown, say so. |
| Right-side 36-dot TALON control, middle activity dots and microphone | Keep their positions and identities | One voice can explain a change. Specialist work belongs behind Activity with time, source and next dependency. The badge counts unique unresolved decisions owned by this operator. |
| Map, five deck bays and one 400 px workspace | Keep as the first study | Test the priority of information within the space before changing its width. Keep conversation recoverable. Never require a prompt to find an outstanding action. |
| County-only reporting | Prefer Communications for S-03 | Evacuation can then say “No evacuation proposed”. Test whether operators find the report from the decision and the closed deck. |
| Exact authority and 90-second success | Revise before implementation | Both choices change what a successful run means and which events the interface needs. |

## 2 · The opening minute and a half

The [brief’s example](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md#L42) puts confirmation at **69 seconds** and the operator deploying additional drones at **87 seconds**. Receipt by the fire department comes at 108 seconds. The [S-05 script](../tools/encinal-scenario.mjs#L603) offers a different task.

| Since detection | What S-05 supports | What the operator should understand |
|---|---|---|
| 0–3 s | Report, thermal observation, then FT-01 retasked under SO-2 | The report is still unverified. Once retasked, FT-01 has paused its sweep. The change is visible even before the operator opens the feed. |
| 78 s | A second heat observation opens the assessment choice | There are 12 simulated seconds to the study checkpoint. The choice itself remains open to 120 s. No artificial 12-second countdown. |
| 84 s | An unanswered prompt can [hold playback](../commandConsole.ts#L1927) | Only six simulated seconds separate the prompt from this hold. Label a paused exercise explicitly. |
| 90 s | Proposed study checkpoint | Record request, deliberate continued verification, or unanswered. A deliberate wait needs a reason and a next observation. |
| 120 s and 240 s | Scripted confirmation, then FT-02 launches | These later events cannot prove earlier coordination. A later standing dispatch cannot acknowledge a different request. |

**Recommendation.** Describe the current study as *initial coordination judgment within 90 seconds*. Report the remaining gap to the brief. To study the original multi-drone goal, sketch a separately labeled alternative where the operator reviews a second aircraft's availability, what coverage would be lost, permission and who can assign it. Include an unavailable branch. Keep the original exercise timing intact. A recommendation requires sourced readiness and authority. If those are missing, offer inspection or coordination with the owner.

**Proposed first view at 78 seconds** · Information order only

~~~text
LIVE   Trancas ridge                    01:18 elapsed
Heat observed by S-7 and FT-01
Fire extent and rate of spread unknown

FT-01 checking under SO-2               Inspect task
Sweep paused · replacement coverage unknown

Request an assessment from county fire dispatch?
Send location, observation and wind
[Request assessment]          [Continue verification]

Earlier report saved                     Return to review
~~~

Inspect task should explain who initiated the change, the prior assignment, the latest frame and the available intervention or responsible person. Keep the early operator classification separate from independent confirmation. “Confirm now” can be mistaken for sensor verification. Use “Record assessment” with the chosen classification visible before recording.

**Time and recovery.** The [current interruption path](../commandConsole.ts#L520) switches exercises automatically and bookmarks state. The proposed **View live** is a behavior change. While the operator stays in Review, keep the live subject, age and outstanding request visible without redirecting input. A missed choice remains unanswered. Show any actual reassignment. On return, restore the review subject, selection, note and playhead. Returning to Live should show changes since departure. A frozen exercise must say it was paused. Restoring a saved time does not demonstrate continuous monitoring.

Record wall time from report to judgment and from first visible prompt to judgment. Also record simulated time, speed, holds and whether the prompt was seen. A paused or accelerated demonstration cannot establish uninterrupted 90-second performance.

## 3 · What the button actually commits

**Preferred study role** · The coordinator can review evidence, select a draft and submit a recommendation when granted submission rights. A named command role decides activation. The sending authority reports public issuance. Unknown permission leaves the commitment unavailable with a named route for review.

The [existing P-1 exercise](../tools/encinal-scenario.mjs#L645) links authorization to local work including SH-12, other resource assignments and an external request. S-03 links P-2 commitment to an execution event. Changing the button text alone would let someone request review and then see resources move as though approval had been granted.

| Operator or partner event | State to show in the proposed study | Consequence |
|---|---|---|
| Select B while A is recommended | B selected · A recommended | Draft only. Preserve the basis for A. |
| Submit P-1 B v1 or request P-2 review | Named recipient · decision pending | No newly active plan or deployment follows from submission alone. |
| Partner acknowledges receipt | Received · decision pending | Receipt attaches to that version. The current `order-ack` title says “accepted” while its body confirms receipt. Prefer “received”. |
| Responsible role authorizes activation | Name the version, authority, time and effective scope | Only evidenced effects become active. Display public issuance independently. |
| Denied, overdue or unanswered | Separate each outcome and name the next owner | No first plan becomes active. For a revision keep the prior effective version unless separately withdrawn. Late v1 evidence cannot settle v2. |
| Public issuance reported | Version, audience, channel and time | Delivery and departures remain separate unknowns unless evidenced. |

**If retaining the current exercise instead**, declare explicit simulated local delegation and list its immediate effects above the controls. Keep “Authorize” or “Commit” only for that variant. The atlas remains a record of this existing branch. A request-only study needs independent review outcomes and cannot reuse authorization-triggered outcomes unchanged.

## 4 · Walkthrough of the five exercises

These checks supplement the [20 decisions and 45 options](SENTINEL-PHASES-5-6-SCENARIOS.md). They identify the points where the proposed interface could give the operator a false impression.

| Starting point and choice | TALON and the first view | Evidence and return |
|---|---|---|
| S-01 · Standby, decline staging or leave unanswered (D1, D3) | Keep the existing assignment. Separate refusal from silence. If accepted, distinguish moving from staged. | Resources → E-31 assignment → return to watch. Do not report a gap covered without evidence. |
| S-02 · Confirmed small incident, keep FT-01 another 15 minutes (D2, D3) | Show continued watch and next check. An elapsed extension cannot prove the aircraft resumed patrol. | Feed → assignment and age → Resources. Retain the last evidenced assignment if a follow-up is missing. |
| S-03 · Report, hold or miss the window (D4, D6) | The local decision ends at minute 14. The fictional report rule says 30 minutes after confirmation at minute 2, giving minute 32. Label both deadlines by purpose. Silence at 14 has its own referral. | Communications → report history → active work. No report authorization means no dependent P-2 prompt in this exercise. A staged dozer alone proves no commitment. |
| S-04 · Early fire assessment followed by a permit match (D2, D7, D8) | Show the observation and AU-2214 together. Keep the first judgment in history. A watch selected at minute 9 ends at 29, three minutes beyond the exercise. | Inspect plot → return to pending watch → handoff with three minutes outstanding at 26. Never close because replay ended. |
| S-05 · Wait, request or give no answer (D2, D4, D6) | Show continued verification, receipt pending, or no early request respectively. The independent E-32 dispatch at 132 s can occur in all three paths. | Communications → inspect original packet if present → return to the same subject. Keep the previous report reachable. |
| S-05 · Corrected projection while editing a note (D5, D7, D8) | Preserve text, focus and destination. Show the consequence for the effective route as detailed below. | Locate segment → compare → resume note. Review must reconstruct the evidence available at the earlier decision. |

**At 6 min 30 s**, three unanswered S-05 items can coexist. The permit discrepancy has 5:30 remaining, escalation 8:06 and P-1 9:30. Show the current item once and the other two by subject, owner and deadline. An approaching deadline must never reassign the focused button. Specify whether the discrepancy blocks the decision, warrants a warning or has no bearing on it. The documents do not establish that dependency. For the study, mark it unresolved and allow inspection and referral without inventing a policy.

### The case study pair worth showing side by side

At minute 89, FT-02 evidence moves modeled road impact from **2 h 09 min to 1 h 55 min**. The revision event follows at minute 90. A projection alone cannot establish road closure.

| Effective plan | TALON at minute 90 | If no action follows |
|---|---|---|
| A v1 | “Upper canyon still uses the affected segment. Review the proposed split.” Show A in force and B v2 as a draft. | Expiry leaves A in place with its authored follow-up. Rejection has its own record. |
| B v1 | “Upper canyon already routes north. Lower canyon still uses the affected segment.” Show the change on the map. | No duplicate revision. Keep any independent acknowledgement visible. |
| No active plan, including a first request awaiting a decision | “Forecast changed. No active assignment confirmed.” Show any outstanding request and owner. | Keep the evidence. No fictitious v2. |

At minute 115, use “Projected time elapsed · field status unknown” until a field report changes it. Apply the same wording standard to the map, Why, voice, activity, handoff and export. The [draft rationale](../tools/encinal-scenario.mjs#L695) currently describes a definite closure while the proposal body describes a projection.

## 5 · Information and workstation review

**Two different meanings of clearance.** The [route calculation](../tools/encinal-scenario.mjs#L354) combines travel time, assumed vehicle flow and an extra four minutes for the split. The [progress sequence](../tools/encinal-scenario.mjs#L423) is separately authored. Presenting both as clearance invites the question “If this takes 16 minutes, why is the zone only 51% clear after 22 minutes?”

| Proposed display | What the evidence supports |
|---|---|
| A 16 min · B 17 min | “Modeled travel + queue time” with the split allowance in assumptions. Avoid claiming all households will be clear by then. |
| A 37 · B 16 | “Estimated homes routed via hairpin.” The script uses a footprint proxy. The difference of 21 is a planning comparison. |
| 84% progress and seven households above the cut | Label the percentage as exercise progress with its timestamp. The [seven-household estimate](../tools/encinal-scenario.mjs#L295) has a separate basis. Require a shared denominator, source and time before combining them. |
| Wind shift of 8° and six additional homes | [Scripted changes](../tools/encinal-scenario.mjs#L646) relative to ENC-3. A prior bearing, approval date or playbook revision requires its own evidence. |

**What the existing captures establish.** The [2560 × 1440 default](../qa/codex-pass4/default2560.png) is the primary reference. In the [1920 × 1080 comparison](../qa/codex-pass4/compare1920.png), the route figures repeat in the summary and expanded options. Body text runs behind the translucent action area and a waiting subject is truncated. The [recorded observations](../qa/codex-pass4/observations.json) support button reachability. They cannot tell us whether someone understood the consequences. The proposed Phase 6 screens have yet to be rendered.

**Recommended order within the same workspace**

1. Pin the subject, deadline and effective version. Show the selected draft separately from TALON's preference.
2. State the consequence and unresolved condition in plain language. Keep the affected segment visible on the map.
3. Expand the two-row comparison in place, replacing the abbreviated figures. Preserve selection, map position and focus when the drawer closes.
4. Reserve opaque space above both actions for what starts, who receives the request and what happens on expiry. Content must scroll fully clear of that region. Collapse optional prompts first.
5. Keep the pill stationary. Use a quiet state change for new evidence, text for the blocked task and a static equivalent under reduced motion. Do not animate an exact progress value without a measurable endpoint.

Check this first at 2560 × 1440, then 1920 × 1080 with the longest labels, keyboard focus and increased zoom. Use 4K for presentation and viewing-distance review. More width alone does not resolve competing information inside the same 400 px column.

## 6 · Smallest next study

Make **four static frames** after the two decisions below. Reuse the same map, deck and capsule. This is a proposed study, not work already performed.

| Frame | Neutral prompt | Reason to revise |
|---|---|---|
| 1 · Earlier record interrupted | “What changed while you were working? Show where you would go and how you would return.” | The operator thinks the old record is live or loses their place. |
| 2 · Second heat observation | “What is the aircraft doing, what stopped, and what would you do next?” | They infer confirmed fire, replacement coverage or external receipt without evidence. |
| 3 · Correction under A | “What still applies? What would acting here change, and who acts next?” | They confuse the draft with the active plan, miss the dependency or infer a confirmed closure. |
| 4 · Same correction under B | “What needs attention now? Resume your note.” | They propose the same split again, overlook the lower canyon or lose their draft. |

Use [T2, T6, T7 and T8](SENTINEL-PHASES-5-6-EVALUATION.md) for the detailed follow-up. Counterbalance A and B. Record the first interpretation, where the person looked for evidence, mistaken commitments and recovery. Static frames can test comprehension. Reserve timing, focus restoration and interruption testing for an interactive build. A mistaken belief that an order was issued warrants revision even if every control was reachable.

**Decisions for Rudra**

1. **What does the coordinator own?** I recommend submission for command review in the main study, with delegated local authorization kept as a clearly labeled exercise variant. This requires new partner outcomes before implementation.
2. **What should the opening demonstrate?** I recommend showing the current assessment honestly and designing the second-aircraft decision as a separate study against the original brief. Keep the 90-second target open until the intended interaction can be observed.

The case study can already explain the reasoning behind one operator, one TALON voice and a different response to the same evidence. Claims about response speed, agency approval, field effectiveness or usability with trained operators need separate evidence.
