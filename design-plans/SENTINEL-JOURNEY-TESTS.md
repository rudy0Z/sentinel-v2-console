# Sentinel journey test evidence

26 November 2026 · Fixture and state-machine audit

## Coverage and method

I ran the shipping `ScenarioPlayer` and `Talon` JavaScript against all five current scenario fixtures. A small adapter recorded the exact layer, state, unit and time calls the player would send to terrain. It did not predict fire, fly a drone, call dispatch, or send alerts. The route styling, board data, open/closed items, timestamps, recorded answers, receipts and role restrictions are actual outputs of the prototype logic. WebGL pixels and clicked affordances require the companion browser audit.

Each option ran on a fresh player with autoplay off. I added only its prerequisites, such as authorizing P-1 before the handover, stall and revision questions. For each branch I inspected the open state, attempted the choice, inspected the decision ledger, and compared the rest of the incident with a matching run where that choice was omitted. I sampled fixture and log event boundaries and traced route roles, draft overlays, closures, clearance, unit state and track changes. The decline tests use an example dissent note to verify the option, without asserting that every decline shows a reason dialog. The terminal state for an isolated option reflects its chosen prerequisite and unanswered subsequent items.

| Exercise | TALON fixture items | Items with options | Options tried | What the scripted playback reaches |
| --- | ---: | ---: | ---: | --- |
| S-01 Standby | 5 | 1 | 2 | A · Standby |
| S-02 Small incident | 9 | 2 | 5 | F · Operations |
| S-03 Containable | 20 | 5 | 11 | F · Contained |
| S-04 Permitted burn | 10 | 2 | 5 | C · Permit verification |
| S-05 WUI breakout | 48 | 10 | 22 | G · Revision, Route B primary |
| **Total** | **92** | **20** | **45** | **Five terminal recordings** |

- All **45 options** were exercised while their associated items were open. The operator was correctly blocked from the two delegated supervisor answers. The other 43 were accepted from their ordinary prerequisites. 42 create a terminal answer. P-1's route swap edits the proposal and leaves it open.
- **45 before-opening attempts** and **43 after-window attempts** changed no state. The supervisor choices have no operator close deadline. **19 omission runs** cover every operator decision. **10 compound runs** exercise route edits, commit versus draft, late approval, explicit rejection, expiry, re-raise and rewind.
- An accepted API return establishes that the branch was runnable. It does not mean the result was coherent or that a physical consequence was simulated. See the findings below.

[Raw results](../qa/sentinel-journey/branches.json) · [Repeatable logic harness](../qa/sentinel-journey-branches.mjs) · [TALON answer guard](../talon.ts#L468) · [Scenario player](../scenarioPlayer.ts#L454)

## Branch results

Times use **scenario minutes relative to detection**. A fractional minute is not a narrative second. For example, WUI triage opens at T+1.30 minutes (78 seconds), the simulation's next confirmation at T+2 minutes (120 seconds), and P-1 at T+6 minutes. The compressed playback, displayed elapsed time and simulated wall clock are separate concepts.

### S-01 Standby

| Decision | Choice | Observed outcome |
| --- | --- | --- |
| Pre-position E-31 | **Pre-position** | Records the choice, changes E-31's movement and station. The two scheduled sweep updates continue. |
| Pre-position E-31 | **Not now** | Records the decline. No E-31 movement or different follow-up. |
| Pre-position E-31 | *No answer* | Closes at T+25. No dispatch or proposed pre-position movement. |

### S-02 Small incident

| Decision | Choice | Observed outcome |
| --- | --- | --- |
| Initial heat | **Wait for FT-01** | Logs the choice. FT-01 looks on the standing workflow. Confirmed at T+2. E-32 and C-5 dispatched from T+2.2. |
| Initial heat | **Confirm now** | Logs the choice. Same confirmation time, dispatch, tracks and terminal state. |
| Initial heat | **Dismiss as false alarm** | Logs the choice. Same confirmation, dispatch, tracks and terminal state. This exercise has no specific dismissal correction. |
| Release FT-01 | **Release** | FT-01 changes from detection orbit to canyon sweep. The IC's T+49 line report still occurs. |
| Release FT-01 | **Keep overhead 15 min** | Logs the choice. The drone remains on its existing orbit. No distinct release or end-of-extension event appears within the period tested. |
| Initial heat or release | *No answer* | Closes at T+2 or T+45 respectively. Confirmation and run-card dispatch still occur on detection omission. FT-01 is not released by the omitted handoff. |

### S-03 Containable

| Decision | Choice | Observed outcome |
| --- | --- | --- |
| Pre-position E-31 | **Pre-position** | E-31 moves to the junction. Subsequent attack deployment acts on the later choice. |
| Pre-position E-31 | **Not now** | Records decline, engine stays in the unmodified standby state. |
| Initial heat | **Wait for FT-01** | Logs the choice. The standing confirmation and E-32 dispatch follow. |
| Initial heat | **Confirm now** | Logs the choice without advancing confirmation or deployment. |
| Initial heat | **Dismiss** | TALON re-raises when the fixture confirms the vegetation fire at T+2. The real-fire simulation and standing E-32 response are unchanged. |
| County report | **Send** | Records authorization. County report at answer +0.2, advisory layer at +0.3, P-2 ask at +1 and simulated DZ-4 resource. No evacuation. The issued-state object has no county receipt time. |
| County report | **Hold** | No authorization, external report, advisory or P-2. The gate still reads open until T+14 internally. TALON then claims it lapsed without a decision, even though the hold is logged. |
| Direct attack P-2 | **Commit** | E-31 anchors flank, designated dozer line follows, and phase F/Contained opens. The final log contains both IC containment and line-held milestones. |
| Direct attack P-2 | **Monitor only** | Logs the wind-turn warning at answer +35 and says the flank runs toward 11 advisory homes. The asserted wind change has no paired route, layer or unit difference compared with omission. |
| Release FT-01 | **Release** | Changes FT-01 to canyon sweep. Can occur in phase D with no report authorization or containment because the ask is fixed at T+71. |
| Release FT-01 | **Keep overhead 15 min** | Records the choice without a distinct 15-minute completion, automatic release, or task transition. Also offered without containment. |
| Report, attack or release | *No answer* | Report lapses and produces a simulated supervisor receipt. With sent report and no attack answer, dozer/advisory remain and phase F is blocked. Release closes at T+81 without moving FT-01. Pre-position and detection have the same fixed closure behavior as the other exercises. |

There is no named civilian A/B route in this exercise. The advisory polygon, engine approach, dozer movement and dozer line are distinct components. With P-2 committed at T+7.45, the IC's `Contained` record is T+69, earlier than the `The line held` record at T+71.45. The exercise should either bind both milestones to the same actual progression or explain why they describe different evidence. [Containable fixture](../data/scenarios/contain.json) · [Generator's P-2 setup](../tools/encinal-scenario.mjs#L954)

### S-04 Permitted burn

| Decision | Choice | Observed outcome |
| --- | --- | --- |
| Initial heat | **Wait for FT-01** | Logs the choice. EO and registry verification recognize permitted plot at T+2.3. |
| Initial heat | **Confirm now** | TALON corrects the early confirmation at answer +0.8. Sterile confirmation has no dispatch or alert effect. |
| Initial heat | **Dismiss early** | TALON records that the operator dismissed before the look at T+2.5. Verification still runs. |
| Close permitted burn | **Close** | Releases FT-01 to the canyon sweep and logs closed with permit AU-2214 at answer +0.2. No engines or report. |
| Close permitted burn | **Watch 20 min** | Drone stays on original orbit. TALON asserts watched to the end and closed at answer +15, with no timed aircraft release. |
| Close or initial heat | *No answer* | Initial heat option closes at T+2.5 and verification continues. Close option expires at T+12 and TALON explicitly stays on watch. |

### S-05 WUI breakout

| Decision | Choice | Observed outcome |
| --- | --- | --- |
| Pre-position E-31 | **Pre-position** | E-31 changes standby route and later receives a shorter approach if P-1 authorizes. |
| Pre-position E-31 | **Not now** | Leaves its existing farther standby position. |
| Initial heat / 911 report | **Wait for FT-01** | Logs answer. Standing retask and T+2 confirmation continue. |
| Initial heat / 911 report | **Confirm now** | Records the confidence choice. Does not advance confirmation or E-32 dispatch. |
| Initial heat / 911 report | **Dismiss** | TALON re-raises when the fixture confirms fire. Run-card dispatch still occurs at T+2.2. |
| Initial engine assessment | **Request** | TALON adds the simulated sent packet and says receipt pending. The branch has no separate dispatch-receipt event. E-32's standing response still occurs after confirmation. |
| Initial engine assessment | **Keep recon** | TALON adds an explicit decision note. No request packet. FT-01 keeps looking and E-32's standing response still occurs after confirmation. |
| Source conflict | **FT-01 EO look** | At answer +1.2, TALON records a stale permitted-burn registry match and wildfire determination. The branch does not alter aircraft track or slide the plan opening. |
| Source conflict | **Proceed on live IR** | At answer +0.1, TALON records that the source mismatch remains unresolved. The rest of the plan timing is unchanged. |
| Type 3 escalation | **Escalate** | TALON records mutual aid request at answer +0.1, updates Type 3 incident state and adds DZ-3, with on-scene milestone at +37.9. The generator promises two engines as well. The observed branch adds one unit object, DZ-3. |
| Type 3 escalation | **Hold** | Logs both positions. Re-raise to Regional Duty Supervisor at answer +4, acknowledgement at +4.3, scripted Escalate decision at +7. The same escalation outcomes follow on that later clock. |
| Supervisor re-raise | **Escalate** | Operator input is correctly refused. The supervisor script itself applies Escalate. |
| Supervisor re-raise | **Uphold hold** | Operator input is correctly refused. An option exists in data but no supervisor control or current fixture makes this actual outcome reachable. |
| Initial Plan P-1 | **Authorize** | Activates selected route representation and all relevant evacuation layers. Order at answer +0.2 and simulated sheriff/OES receipt 0.05 minutes later. Executes SH-12, E-31 and FT-03 on the fixture. |
| Initial Plan P-1 | **Switch route** | Edits primary to B, changes map roles and leaves the decision pending. A repeated raw TALON toggle still targets B. Offer A/B choice via actual comparison controls or map inspector. |
| Initial Plan P-1 | **Reject** | Records rejection and closes the TALON question. Sends nothing. At T+16, records an erroneous unanswered lapse. |
| Clearance stall | **Send FT-03** | Changes the drone's task to the upper canyon, then broadcasts. Zone 1 rises from 84% to 91% on the fixture. |
| Clearance stall | **Leave it to the Sheriff** | Logs choice. No distinct human receipt or changed clearance by itself. |
| Low battery | **Hand over** | FT-02 takes the head track; FT-01 returns to dock D-2 and lands. TALON asserts continuous head coverage. Battery, unit details and model corrections can subsequently disagree. |
| Low battery | **Keep up 20 min** | Failsafe return triggers after 18 minutes. TALON logs that the head watch is lost temporarily. Overlays and displayed battery should be synchronized with the return. |
| North revision | **Approve** | B becomes primary, draft is cleared and update sends at answer +0.2. Fixture has both a named county acknowledgement and a delayed generic acknowledgement. |
| North revision | **Reject** | Leaves A committed, closes the draft and logs rejection. The road-cut card condition still misreports the north reroute as in force when A is committed and no draft exists. |
| North revision | *No answer* | At T+107, closes the ask, leaves the draft overlays in the map, keeps A as primary and logs an escalation promise. No later event indicates that the supervisor received it. |
| Other options | *No answer* | Pre-position, detection, triage, escalation, conflict, stall and battery each reach a finite closure. The unanswered conflict explicitly proceeds on live IR. P-1 lapse sends no order and simulates supervisor escalation. Battery omission never invokes the explicit hold-option failsafe. |

[WUI fixture](../data/scenarios/wui-breakout.json) · [TALON generator](../tools/encinal-scenario.mjs#L586)

## Route transitions and compound failures

Route A runs down Encinal Canyon Road toward Pacific Coast Highway. Its single-lane hairpin is the chokepoint. Route B is the upper-canyon alternate toward Mulholland. The recommended A and alternative B are course-of-action options for the same initial plan. The late order is narrower: send the upper canyon north while accounting for people on the lower segment. The two route IDs remain stable. The resolver tracks one primary ID, alternate role, a separate draft layer, route-specific map geometry, a compromised Route A segment, the advisory/evacuation zones, and evacuation board text. A single global primary ID alone cannot describe two segment-specific directions.

| Test | Observed result | Assessment |
| --- | --- | --- |
| A proposed → authorize at T+7.60 | Primary A, commit instruction and sealed gate. At T+7.80, order event and board changes. T+7.85 sheriff/OES ACK. At T+8, phase E. | Correct distinction between plan approval and simulated receipt in engine timing. |
| A committed → model correction T+89 → B draft T+90 → approve at T+92.40 → T+115 cut → rewind T+106 → return T+116 | B is primary, draft clears, T+92.60 update, T+94.80 named acknowledgement, T+95.10 generic acknowledgement. The cut log is absent before T+115 and restored on return. | Engine rewind is deterministic. App-level feedback has a separate acknowledgement scope defect. |
| B selected for initial P-1 → authorize | Engine rail styles B primary. Board still states `Route A · Open · primary` and B alternate. FT-03 task remains `Leave now via Encinal south`. At T+90 the ‘send north’ card appears with no draft. Approval fails. | **Critical coherence defect.** This sends media and operators conflicting route states. |
| A authorized → reject north B → T+116 | Engine retains A, B alternate. `kept` log names A, board says A cut above hairpin. The card copies ‘north reroute committed and in force’ when `ps.committed` and no draft exist. | **Critical wording defect.** Base-plan authorization is not evidence of a north revision. |
| A authorized → omit B revision | At T+107, approval card disappears and TALON denies a late click. B draft overlays remain at T+116. Direct player `approveDraft()` still accepts and changes B to primary despite no open card. | Stale proposal state and inconsistent guard. Direct player probe is an internal-boundary test, not a claim that the UI exposes a late-approve button. |
| Generic operator draft from map, before scripted revision | At T+20, B draft exists but no decision is open to review or approve. In a direct player test, re-selecting A returns ‘unchanged’ but emits `@reject`; at T+90 this earlier event prevents the scripted B proposal from opening, while B is again overlaid as a draft. | Drafts and their rejections need proposal/version identity. The current inspector exposes stage, not re-select/cancel actions for the current route. |
| Initial Reject versus initial silence | Both send no order. Explicit rejection immediately closes the question, but the engine gate remains open until T+16. At expiry the same ‘without a decision’ note appears in both branches. | Reject, defer, expire and no response should remain distinguishable. The Containable report has the same mismatch. |
| Initial authorization at T+15.999 versus T+16 | Authorization succeeds immediately before the deadline and fails at expiry. The former produces order and ACK after the deadline because the decision was timely. | Gate edge belongs to simulated clock and keeps the correct acceptance boundary. |
| Hold escalation → T+9.3 re-raise → supervisor receipt → T+12.3 ruling | Re-raise cites new evidence, rejects operator attempts to choose for the supervisor, applies a scripted external ruling and adds DZ-3. | Good authority partition for the sample. A real supervisor decision still needs independent actor acceptance or hold verification. |
| With authorized plan, explicitly keep FT-01 up compared with doing nothing | Explicit hold returns FT-01 after 18 minutes; omission lets the asked deadline expire with FT-01 still active at 6% in the terminal state. At the explicit failsafe event, task copy says 6% but telemetry still says 14%. Successful handover later shows ‘Gimbal lock · head’ for docked FT-01 after the global T+89 patch. | Safety fallback must follow battery state and aircraft handoff. A declined proposal and no response are different from a suppressible safety trigger. |

Compound branch details additionally show that the simulated ‘Acknowledged’ WEA revision note at approve +2.4 has its own `ack`, causing a second synthesized entry at approve +2.7. One receipt for each recipient and alert ID, with status transitions and correct ordering, would avoid the duplicated semantics. The initial order's route guidance needs to resolve at send time against the operative plan. The spoken route instruction should use that same object.

[Route guard and role reducer](../scenarioPlayer.ts#L454) · [Receipt synthesis](../talon.ts#L347) · [Route threat copy](../commandConsole.ts#L1100) · [Inspector route controls](../commandConsole.ts#L1810)

## Acceptance criteria for repair

1. **One authoritative route state per plan version and segment.** The selected route, role styling, board, alert wording, drone task, inspector, decision basis and exported record agree from proposal through completion. Confirm both A and B before authorizing and confirm the actual split route on revision.
2. **Transitions belong to a particular decision.** Proposed → rejected, expired, or approved. Approved → delivery queued → simulated receipt. Draft cancellation or expiry removes the live overlay without changing the underlying authorized order and cannot close a later unrelated proposal.
3. **A cut warning is evidence with a version.** Projection and observed closure are separate milestones. A receipt on the earlier forecast cannot silence an arrival/closure update. Review is read-only and can reconstruct acknowledgements at their actual times. Acknowledgement records that the warning was seen. It does not reopen or reroute the road.
4. **The handoff has observable ownership.** Take the absent-response branches to the same validation points as approve/reject. Show who received the advisory, who is on head watch, who controls the choke, and whether each is observed, scripted or unknown.
5. **Alerts and geometry update atomically.** Before applying the new route, display the exact displaced proposal, accepted segment, impact, geofence and named recipients. Issue simulated alert and resource instructions using the same revised plan object. A route change should supersede the prior advice rather than leave conflicting directions on opposing surfaces.
6. **Explicit timing and evidence.** Record simulated times, observed states, projection issue times, and corrected evidence separately. Reconcile local measurements and TALON statements. The renderer must show why a timed option failed when the clock advances.

This test matrix covers observed options, boundary cases and selected combinations with the five shipped fixtures. It does not exercise every possible tap order or physical interaction, certify model estimates, or verify field integration. Raw traces make the effects and negative outcomes inspectable.
