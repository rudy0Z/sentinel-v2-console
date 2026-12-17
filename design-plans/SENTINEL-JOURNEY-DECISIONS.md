# Sentinel decision and route ledger

26 November 2026 · Source and reducer audit

This appendix traces the five fixture journeys, their **20 authored decision items, 45 options, 92 TALON records and two selectable egress routes**. Timings are raw scene minutes from the fixture through the incident's T0, so `1.3` is 1 minute 18 seconds. The live clock rounds to whole scene minutes. A named outcome can be a simulation event, UI state or field action represented by a fixture. A recorded TALON message alone does not establish a real request, delivery, observation or approval.

## How a decision becomes a consequence

1. **Inputs arrive.** The fixture supplies the DEM and roads, timed layers, units and telemetry, scenario clock and TALON script. In live exercise mode a captured event can be visible while its interpretation is still being tested.
2. **TALON changes what needs attention.** Each event has an authority, priority, clock and optional evidence or feed suggestion. Log stays in the ledger. Feed enters the conversation. Ask waits. Interrupt can draw focus. Interrupts are limited to two per ten scene minutes, with a life-safety exception and logged demotion. Proposals, unanswered requests and foregrounded evidence can affect the decision stack, rail, panel and map.
3. **The correct actor takes a decision.** The operator answers an open local item. A proposed egress alternative edits the proposal without answering it. A routed re-raise is shown as copied to the operator. A simulated supervisor ruling belongs to that authority. Ordinary typed commands explain or locate evidence and refuse typed approvals.
4. **The player records the input.** A response creates `@answer:item:choice`. Initial authorization, draft approval and draft rejection have separate ledger entries. Missing decision references resolve to infinity. A fixed-time fixture event will still arrive at its scheduled time even if no decision was taken unless it has its own condition.
5. **Consumers resolve the ledger.** Time and decisions determine layers, units, phase, board, conversation, receipt and review. A timed write to the current interface can bypass that discipline. The route-cut acknowledgement is the important example in this build.
6. **The record persists within the exercise.** Log distinguishes standing action, recommendation, answer, dissent, expiry and some external receipts. Hindsight and review should query the record as it was known then. Manual top-level branching and pending provenance need particular scrutiny.

[TALON arbitration and answer handling](../talon.ts#L318) · [Player gate and route transitions](../scenarioPlayer.ts#L450) · [Player references and phase resolution](../scenarioPlayer.ts#L525)

## S-01 · Standby and pre-positioning

**Journey:** red-flag watch and prepared playbooks → optional E-31 staging → continued aerial sweep and watch. No active fire, suppression release, statutory alert or selectable egress route is authored. Docks, registry-independent mast, terrain and unit readiness establish the initial position.

| Decision and window | Operator action | TALON reaction and resulting state |
| --- | --- | --- |
| `prepos` · 1–25 · pre-position E-31? | **Pre-position E-31** `yes` · recommended | Logs agreement. E-31 leaves PCH east for Encinal junction and is marked staged after 2.9 min. The claimed two-minute response saving is exercise rationale. |
| Same | **Not now** `no` | Records a declined recommendation. No authored E-31 move or re-raise. |
| Same | **Silence** | Logs the question as closed without a decision. E-31 remains available. |

[Docket and unit patches](../data/scenarios/standby.json)

## S-02 · Small incident and resource release

**Journey:** normal watch → uncertain coastal heat → drone look → confirmed smoldering spot → E-32 and hand crew initial response → IC on scene → release choice → line around it. The view has a detection marker and hand line. It carries no fire spread projection, evacuation or selectable egress.

| Decision and window | Operator action | TALON reaction and resulting state |
| --- | --- | --- |
| `detect` · 0–2 · heat on coastal slope | **Wait for FT-01** `wait` · recommended | Records agreement. Standing SO-2 look starts at 0.05. At 2 scene minutes the fixture confirms an isolated smolder, then ENC-N dispatches E-32 and C-5 at 2.2. |
| Same | **Confirm now** `confirm` | Records the operator's choice. Confirmation, time and resource behavior still use the same fixed evidence/dispatch sequence. |
| Same | **Dismiss as false alarm** `dismiss` | Records the choice. Fixed drone look, confirmation and dispatch continue. No distinct authored reversal note in this situation. |
| Same | **Silence** | Logs closed without a decision. Standing verification and initial response remain independent. |
| `release` · 26–45 · return FT-01 to sweep? | **Release FT-01** `release` · recommended | Records agreement and changes FT-01 to its canyon patrol. The hand line and IC containment timeline continue. |
| Same | **Keep it overhead 15 min** `keep` | Records dissent. No timed +15-minute return or follow-up question is defined; the release patch only matches the affirmative option. |
| Same | **Silence** | The ask closes. No release patch occurs. |

[Small incident](../data/scenarios/small-incident.json)

## S-03 · Containable fire, reporting and suppression

**Journey:** red-flag watch → heat → infrared confirmation → Type 4 and initial attack → advisory scope → authorization of county report → proposed P-2 → suppression and release or monitoring consequence. No editable evacuation route is defined. Here `@authorize` means the county report. Treat that event differently from a WUI evacuation order.

| Decision and window | Operator action | TALON reaction and resulting state |
| --- | --- | --- |
| `prepos` · −8 to −2 | **Pre-position E-31** `yes` · recommended | Moves E-31 toward the junction and marks staged 2.9 min later. Its downstream approach depends on staging. |
| Same | **Not now** `no` or **silence** | Records dissent or closes unanswered. Leaves pre-position movement unapplied. |
| `detect` · 0–2 | **Wait for FT-01** `wait` · recommended | Logs choice. SO-2 retasks FT-01 at 0.05 and the fixed confirmed-fire and E-32 dispatch events follow at 2 and 2.2. |
| Same | **Confirm now** `confirm` | Logs early confirmation choice. Fixed sensor confirmation and initial dispatch still happen on the authored schedule. |
| Same | **Dismiss as false alarm** `dismiss` | At 2, TALON cites FT-01 IR flame at 388 °C, says it opened the incident on new evidence and copied the Regional Duty Supervisor. Normal confirmation and standing response also follow. |
| Same | **Silence** | Closes without answer. Standing verification and initial dispatch continue. |
| `notify` · 5.5–14 · county fire report | **Send the report** `send` · recommended | Creates authorization. Report note at +0.2, 11-home advisory layer at +0.3, P-2 proposed at +1, county dozer spawned at +12 and cutting at +40.5. Issued status has a destination without a receipt on this branch. |
| Same | **Hold the report** `hold` | Records dissent. Nothing sends, no dozer mobilizes and P-2 is gated out. At 14 the fixed `lapsed` note inaccurately says there was no decision; the simulated supervisor acknowledgement follows it. |
| Same | **Silence** | Gate lapses at 14. Report stays unsent; supervisor escalation and simulated acknowledgement appear. |
| `attack` · report authorization +1 to 20 | **Commit P-2** `commit` · recommended | Line becomes committed. Execution note +0.2; E-31 anchors, FT-02 continues mapping. Line-held note and fire cap patch occur +64. IC containment event is fixed at 69 when the acceptance exists. |
| Same | **Monitor only** `monitor` | Logs dissent; +35 the wind-turn note says the flank now runs toward the advisory homes. No attack completion or capped field. DZ-4 still shows cutting on the report-authored schedule, despite the line remaining a proposal. |
| Same | **Silence** | P-2 closes at 20. Suppression line remains proposed; the report-triggered dozer schedule still proceeds. No monitor-specific warning is tied to silence. |
| `release` · 71–81 | **Release FT-01** `release` · recommended | Logs choice and returns it to sweep. Ask has fixed time and no commit/line-held condition. After a monitor or hold path its body can assert a line is holding that was never committed. |
| Same | **Keep it overhead 15 min** `keep` | Logs dissent. No timed follow-up or release patch. |
| Same | **Silence** | Closes unanswered. No release patch. |

At T+3.5 the fire, ignition and wind layers arrive. Advisory and dozer line only appear after report authorization. An advisory scope of 11 homes is not an evacuation order. Containment order-of-events can disagree: the fixed T+69 IC containment statement can precede the attack-relative line-held event. The operation needs distinct phases for **report authorized**, **resource queued**, **assignment confirmed**, **line holding** and **contained**.

[Containable fire](../data/scenarios/contain.json)

## S-04 · Permitted burn and false alarm

**Journey:** normal watch → heat with only a probabilistic sensor match → EO look and permit registry cross-check → matched permit AU-2214 → close or watch. The heat/permit geometry stays visible. There is no modeled fire field, engine dispatch, report or egress route.

| Decision and window | Operator action | TALON reaction and resulting state |
| --- | --- | --- |
| `detect` · 0–2.5 | **Wait for FT-01** `wait` · recommended | SO-2 EO observation continues. At 2.3 TALON matches rows and control line with permit and checks no spread past the polygon. |
| Same | **Confirm now** `confirm` | At input +0.8 the fixture records it was a permitted plot and stands down the confirmation. It preserves the original decision. Early choice can trigger this branch before the general 2.3 verification note. |
| Same | **Dismiss as false alarm** `dismiss` | At 2.5 TALON says the overhead look continued and the evidence now supports dismissal. |
| Same | **Silence** | Detection question closes; the permitted-burn decision still opens after the EO/registry result. |
| `dismiss` · 3–12 · close as permitted? | **Close as permitted burn** `close` · recommended | Record closes +0.2 and the drone resumes its patrol. No engine or report. Scenario has no authored future reopening inject. |
| Same | **Keep FT-01 overhead 20 min** `watch` | TALON keeps watch and marks the plot closed at choice +15 min, although the button says 20. No return-to-patrol patch is tied to the timed close. |
| Same | **Silence** | Records closure of the question and explicit continued watch at 12. It does not record incident closure. |

[Permitted-burn fixture](../data/scenarios/falsepos.json)

## S-05 · WUI breakout

**Journey:** Red Flag watch → heat and triage → confirmed fire and initial response → competing evidence and resource escalation → evacuation authorization and egress comparison → traffic control and field requests → sensor loss and battery handover → forecast correction and revised egress → modeled cut and review. In the default branch A is initially primary. The supervisor re-raise responds to changed evidence. The initial authorization unlocks phases E, F and G at or after 8, 12 and 90 scene minutes.

| Decision and window | Operator action | TALON reaction and resulting state |
| --- | --- | --- |
| `prepos` · −28 to −5 | **Pre-position E-31** `yes` · recommended | E-31 goes to the Encinal junction and is staged after 2.9 min. Later structure-protection arrival is earlier when the engine pre-positioned. |
| Same | **Not now** `no` or **silence** | Records the refusal or expiry. Unit stays in its standard posture before initial authorization. |
| `detect` · 0–1.3 | **Wait for FT-01** `wait` · recommended | Follows standing SO-2 verification. Triage proposal follows at 1.3. |
| Same | **Confirm now** `confirm` | Records operator confirmation. The 1.3 triage, 2.0 fire confirmation, 2.2 dispatch and 2.4 intel share still follow their fixed times. |
| Same | **Dismiss as false alarm** `dismiss` | At 2 TALON cites 412 °C active flame and opens the incident on new evidence, with the Regional Duty Supervisor copied. Standing dispatch proceeds. |
| Same | **Silence** | Logs closed without decision. Independently continues verification and confirmed-fire response. |
| `triage` · 1.3–2 | **Request initial engine assessment** `notify` · recommended | At +0.01 records a simulated packet to county fire dispatch with location, drone observation and wind. Receipt says pending. This path has no ensuing receipt or route/dispatch fork; the ENC-H standing dispatch is still fixed after flame confirmation. |
| Same | **Keep recon until flame confirmation** `watch` | +0.01 records request held, FT-01 continues verification; standing run card still applies after confirmation. |
| Same | **Silence** | Closes unanswered; no assessment packet note. |
| `conflict` · 4.4–12 | **FT-01 EO look at the plot** `verify` · recommended | +1.2 reports the plot is unlit and detection is beyond its bounds. Registry discrepancy is resolved and carried with the report in the simulation record. |
| Same | **Proceed on live IR** `proceed` | +0.1 reports using the two live sources. Preserves unresolved registry discrepancy and dissent. |
| Same | **Silence** | At 12, TALON reports the unanswered EO look and proceeds on live IR with discrepancy retained. |
| `escalate` · 4.6–14.6 | **Escalate · request DZ-3 + 2 engines** `escalate` · recommended | Logs Type 3 and request at +0.1. DZ-3 appears +16, TALON says on scene +37.9, cutting unit patch uses +41.9. |
| Same | **Hold at initial attack** `hold` | Preserves reason and prior evidence. At +4 re-raises to Regional Duty Supervisor citing faster head, 10 homes exposed and E-32's report of spotting. The fixture rules at original hold +7. |
| Same | **Silence** | Closes unanswered. No mutual aid branch or supervisor re-raise uses this condition. |
| `escalate_rr` · escalation hold +4 · routed supervisor | **Escalate** `escalate` · recommended | Authored supervisor ruling at hold +7, including with operator Autopilot off. Same Type 3/DZ-3 branch. A console operator cannot take either option. |
| Same | **Uphold the hold** `hold` | Defined supervisor choice but no normal path triggers it. Supplying a supervisor event instead would leave escalation-dependent DZ-3 absent, with no separate narrative branch in the fixture. |
| `plan` · 6–16 or authorization | **Authorize P-1** `authorize` · recommended | Commits selected egress style and zone states. At +0.2 simulates order and warning, +0.25 records authority acknowledgement, +0.4 executes traffic control/structure protection/speaker, +0.6 shares intel. Fixed payload/intel strings assume Route A. |
| Same | **Switch route** `swap` · proposal edit | Inline compare tiles expose A and B and change displayed primary, without answering the plan. The `swap` fixture option calls B directly but is filtered out of the visible choices when comparison exists. Enabling B changes route role/style and leaves the approval gate open. |
| Same | **Reject plan** `reject` | Logs the decision and closes the card. Player gate remains true until 16. No order issues and committed phases remain gated, but fixed `expired` text later says the plan lapsed without a decision. |
| Same | **Silence** | At 16, logs no send, lapse and supervisor escalation; no committed order. Fire forecast, correction and eventual cut facts still progress. |
| `stall` · authorization +64 to +74 | **Send FT-03 · speaker + strobes** `send` · recommended | Redirects FT-03, broadcast begins +2.4 and clearance rises from 84% to 90% at +8. No field receipt independently verifies that change. |
| Same | **Leave it to the Sheriff** `no` | Logs dissent. No extra FT-03 patch; clearance remains on the existing series until another branch changes it. |
| Same | **Silence** | Window closes with no redirection. The original support mission after authorization is independent. |
| `battery` · 74–82, initial authorization required by 74 | **Hand over to FT-02** `handover` · recommended | FT-02 shifts to head watch, FT-01 returns to D-2 and charges; +0.5 records no gap. The narrative says 14% before choice and 34% on arrival, with no explanatory recharge or revised estimate in between. |
| Same | **Keep FT-01 up 20 min** `hold` | Records dissent. At +18 SO-3 enforces a 6%-battery return and logs the surveillance gap. This describes a forced safety return, not a full 20-minute extension. |
| Same | **Silence** | Logs expiry. No explicit decision-relative failsafe return at this item because the patch predicates on `hold`. Check whether a separate time-based failsafe is needed to handle all branches. |
| `draft` · 90–107 or approval/rejection · initial authorization required | **Approve draft** `approve` · recommended | Approves only an existing staged draft. Default A→B changes player's global primary to B, logs update +0.2, audio guidance moves north, receipt entry +2.4 and record +2.7, clearance reaches 100% at +10. Draft fails to create if B is already primary. |
| Same | **Reject · keep Route A** `reject` | On an extant draft, clears it and records keeping A +0.1. The forecast and cut still happen. If B was already primary and no draft exists, the answer can close the ask but cannot emit a `@reject` event or change B to A. |
| Same | **Silence** | At 107 option closes and lapse logs the stated escalation. The route resolver leaves the draft visible and there is no dedicated subsequent re-raise/acknowledgement fixture record for this expiry. |

[WUI fixture](../data/scenarios/wui-breakout.json)

## S-05 egress route and overlay state machine

The geometry is pre-authored and does not run a real route solver, model new capacity by branch or recalculate downstream instructions from a selected variant.

| Feature | Extent and ownership in simulation | State transitions |
| --- | --- | --- |
| Route A `route-a` | Encinal Canyon Rd south via the hairpin to Pacific Coast Highway west. 326 points in the fixture. P-1 predicts 16 minutes to Zone 1 clearance, 37 homes through the hairpin, and 5.5 km to safety. | At D/6 proposed and default primary. Comparison can promote B instead. Initial authorization commits both route geometries with role-specific styles. After correction, name, base geometry and cut overlay exist together. If revision accepted, global primary changes to B while board keeps A for lower canyon. At 115 the board says A cut above the hairpin. |
| Route B `route-b` | Upper Encinal use of Mulholland Highway. 90 points. Initial modeled split predicts 17 minutes to Zone 1 clearance, 16 homes via the hairpin and 0.9 km for the north segment. TALON flags flank smoke exposure for upper-canyon travel in initial P-1. | Available from D/6 as alternate. Can be selected before authorization or staged after it. Initial change is a proposal edit. Post-authorization change needs named approval. Corrected P-1 revision explicitly scopes seven remaining upper-canyon households away from the closing road. |
| Route labels, hairpin and staging | `route-labels`, `choke-1`, `choke-1-marker`, `staging`; junction limitation is one outbound lane, 80° switchback. | Proposed with plan. After authorization the hairpin control unit SH-12 moves +0.5; marker updates +3; 14 vehicles/min and board clearance appear +6. Labels and original route geometry remain when cut overlay arrives. |
| Order, warning and assembly | `evac-order` Zone 1 / 37 households, `evac-warning` Zone 2 / 345 households, `evac-safe` Zone 3 / safe assembly, `zone-labels`. | From D/6 proposed. Authorization restyles as committed. Authority layer and communication board update +0.2. Clearing snapshots at +6/12/22/37/52/64 are 10/28/51/70/80/84%. FT-03 redirection can add 90%; reroute approval adds 100%. No probability intervals or measured branch-derived clearance. |
| Cut overlay and revision | `cut-prev` prior forecast T+129, `route-a-cut` compromised modeled segment, `cut-marker` projected T+115; corrected fire and spot evidence. | At T+89 all three route overlays appear regardless of whether the initial plan was authorized. At T+115 the marker patches toward the elapsed projected cut and board says cut. Browser threat card retains model provenance and says ground confirmation is pending. TALON's chronological note asserts fire already on the road, so the two views disagree about confirmation. |
| Comparison and horizon lens | Inline A/B course tiles and map emphasis around +15/+30/+60 min projections. The inspector can select a route when eligible; inspection and evidence chips are reversible viewing actions. | Choosing A/B on P-1 updates the same route resolver. Editing before commit is direct. After commit choosing alternate creates a staged draft layer and marker. The cut comparison action is a map-emphasis change. It does not approve a revision, constitute measured proof or acknowledge a closure. |
| Draft marker and action | `draft:route-b` and `draft:marker` show separate orange proposal and label when B differs from primary. Opposite changes can create `draft:route-a`. | View-only browsing does not change route roles. A selection after commit stages draft. Valid approval promotes whole route to global primary and clears the draft. Rejection clears it without changing committed primary. Expiry alone does not clear the draft in current runtime. |
| WUI incident close | Exercise ends at 140. No route reopening, field decontrol, return/reentry or clearance reversal action is authored. | Last authoritative operational certainty is whatever the fixture and local choices recorded. Keep that separate from terminal exercise navigation. |

[Player route state and draft geometry](../scenarioPlayer.ts#L631) · [Route inspector](../commandConsole.ts#L1811) · [Decision and projection card](../commandConsole.ts#L1093)

### Verified divergences in the route chain

| Severity | Reproduction | What fails | What the flow needs |
| --- | --- | --- | --- |
| Critical | At Plan compare, select B before authorization, authorize, inspect route board and response, then reach T+90. | Resolver primary is B. Board declares A primary and B alternate, draft/public alert and initial FT-03 cues are written for south. A T+90 B revision has no staged alternate and Approve returns `There is no draft to approve.` | Authorize exactly the displayed plan version. Generate the route board, alert, aircraft and handoff from the same assignment per zone/subset. Suppress or revise redundant proposals. |
| Critical | Acknowledge the projected threat at T+89, then go to 115; or click acknowledgement in Review and return to Live. | The cut is hidden behind the same session boolean. `cutack` bypasses `canDecide()`; a single acknowledgement empties the live alert. The incident mount also omits resetting this boolean. | Give prediction, field report and confirmed closure their own event/version identities. Gate writes to eligible Live context and record who saw what. Carry acknowledgement state only for its owning incident. |
| Critical | Authorize A, reject the revised B proposal, then inspect the route threat. | The threat can claim the north reroute is in force because its text tests initial `ps.committed`, even while player primary remains A. | Derive wording from applicable route assignment and revision receipt, not initial plan commitment. |
| High | Stage a north route using the inspector at T+25 after authorizing A. | Draft renders on the map without a matching immediate TALON approval item. A future authored card at +90 is unrelated to this version and can overwrite it. | Every operator draft receives a versioned approval/discard path immediately. |
| High | Let the T+90 B draft close without a decision at 107. | Escalation copy appears, but B draft and its anchor remain on map at 116 with no approve/reject buttons or follow-up receipt. | Expiry should transition the draft to archived/expired and either route an escalation with acknowledgement or explicitly indicate awaiting supervisor. |
| High | Hold the county report, or reject P-1, and move past its deadline. | Both paths record an explicit answer and later say `lapsed without a decision`. | Distinguish declined, held, revised and timed out. If report is still required, escalate with the accurate reason. |
| High | At T+116 inspect cut Timeline, card and Evac routes together. | Log says road cut, board says cut and card says modeled cut at elapsed estimate/ground confirmation absent. The forecast marker counts 19 homes above the cut while the revision names seven remaining households and does not explain the relationship. | Represent projected cut, field confirmation, geography/population and remaining clearance independently. |
| High | Open P-1 and acknowledge the projected cut card or switch scenario after acknowledging. | Cut state is independent of route segment, forecast revision and incident ledger. A visibility action can outlive the event. | Bind acknowledgement to a specific event and show it in log/export. |
| High | S-03 report sent and then Monitor only. | At report +40.5 DZ-4 cutting status and note still fire while P-2 suppression line is still proposed; fixed FT-01 release rationale can follow even where no line held. | Separate resource en route/on scene from assigned tactic and its safety authorization. |
| Medium | At T+89 after B route already chosen; compare draft urgency and handoff. | Initial route change updates global primary but has no route-specific audit assertion for scoped households. Sending an update and the recipient's receipt may appear as transport completion. | Add explicit plan and alert versions, delivery channel, recipient, readback or manual verification and retry. |

The first, fourth, fifth, sixth and ninth rows were additionally reproduced by loading the real ScenarioPlayer and TALON with each JSON fixture and an event-only map adapter. The acknowledgement and text conditions are directly inspectable in the shell. Browser verification is tracked in the main report and its test matrix. The adapter isolates state transitions and does not validate rendering, messaging or actual field behavior.

[Route transition code](../scenarioPlayer.ts#L454) · [Threat card and copy](../commandConsole.ts#L1102) · [Acknowledgement action](../commandConsole.ts#L2439)

## Canonical scripted demonstrations

Autopilot applies fixture choices made by the operator role. Manual exercises permit alternatives at the scheduled windows. The WUI supervisor ruling and authored TALON revision can still occur when operator Autopilot is off. These sequences are fixture simulations.

| Exercise | Default scripted choices |
| --- | --- |
| Standby | 1.5 pre-position E-31. |
| Small incident | 0.5 wait for FT-01; 27.5 release. |
| Containable | −6 pre-position; 0.6 wait; 6.4 send report and authorize; 8.6 commit P-2; 73 release. |
| Permitted burn | 0.5 wait; 3.6 close as permitted. |
| WUI | −27 pre-position; 0.6 wait; 5 verify plot; 5.3 escalate; 7.6 authorize P-1; 72.4 send FT-03; 75 hand over; 92.4 approve draft. No authored Assessment/Watch choice is recorded for the newer triage ask. |

## Complete event and map-layer register

The following inventory enumerates every TALON record, including the 20 decisions above, because any timed event can change what the operator knows without demanding a click. Dependencies use fixture notation. An item with a static time but no condition can occur after an unexpected branch. Map layers list their base windows, state changes and patch triggers. Unit movement links in the fixture refer to actual simulated unit tracks.


### S-01 · Standby

[Fixture](../data/scenarios/standby.json)

| Phase | Starts | Condition | TALON surface suggestions |
| --- | --- | --- | --- |
| A · Standby | `0` | — | fleet, weather, events |

| TALON record | Scene trigger | Kind and authority | Condition, closure or receipt | Evidence and surface |
| --- | --- | --- | --- | --- |
| `ready` · Red Flag watch: evacuation playbooks are ready | `0` | feed / note | — | — |
| `prepos` · Pre-position E-31 at the Encinal junction? | `1` | ask / ask · operator | until `25` | E-31, Encinal junction, show fleet |
| `docks` · Docks D-1 and D-2: FT-02 and FT-03 ready, 100% | `2` | log / status | — | — |
| `sweep1` · FT-01 sweep: sectors 1–3 clear | `8` | log / status | — | — |
| `sweep2` · FT-01 sweep: sectors 4–6 clear | `18` | log / status | — | — |

| Map layer | Group | From / until | Timed states, patches and hindsight |
| --- | --- | --- | --- |
| `labels` | labels | — / — | — |
| `dock-1` | assets | — / — | — |
| `dock-2` | assets | — / — | — |
| `sensor-s7` | assets | — / — | — |

| Simulated unit | Initial role | When present | Movement and posture triggers |
| --- | --- | --- | --- |
| FT-01 | Canyon sweep | — | — |
| FT-02 | Docked · D-2 | — | — |
| FT-03 | Docked · D-1 | — | — |
| E-31 | Available · PCH east | — | `@answer:prepos:yes` · Pre-positioning · Encinal junction, enroute, new track<br>`@answer:prepos:yes+2.9` · Staged · Encinal junction, standby |
| E-32 | Available · Trancas | — | — |
| SH-12 | Patrol · PCH | — | — |

| Telemetry trigger | Fields |
| --- | --- |
| `A` | status, wind, rh, temp, fuel, incident |

### S-02 · Small incident

[Fixture](../data/scenarios/small-incident.json)

| Phase | Starts | Condition | TALON surface suggestions |
| --- | --- | --- | --- |
| A · Standby | `-10` | — | fleet, weather, events |
| B · Detection | `0` | — | feed, fleet · FT-01 ir |
| F · Operations | `25` | — | fleet, feed, events |

| TALON record | Scene trigger | Kind and authority | Condition, closure or receipt | Evidence and surface |
| --- | --- | --- | --- | --- |
| `ready` · Normal fire weather | `-10` | feed / note | — | — |
| `detect` · Heat on the coastal slope | `0` | ask / ask · operator | until `2` | Detection, FT-01, show feed, feed FT-01 ir |
| `look` · FT-01 orbiting the detection | `0.05` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | — |
| `confirm` · Confirmed: smoldering spot fire | `2` | feed / note | — | — |
| `runcard` · E-32 and crew C-5 dispatched | `2.2` | feed / action · standing · Run card ENC-N · normal dispatch level | — | E-32 |
| `noescalate` · No escalation, no projection | `2.6` | feed / note | — | — |
| `onscene` · E-32 on scene · the captain is IC | `21` | feed / note | — | — |
| `release` · Release FT-01 back to its sweep? | `26` | ask / ask · operator | until `45` | FT-01 |
| `contained` · Line around it (IC report) | `49` | feed / note | — | — |

| Map layer | Group | From / until | Timed states, patches and hindsight |
| --- | --- | --- | --- |
| `labels` | labels | — / — | — |
| `dock-1` | assets | — / — | — |
| `dock-2` | assets | — / — | — |
| `detection` | detections | `B` / — | `2` updates tone, title, detail<br>`F` updates pulse, detail |
| `hand-line` | suppression | `F` / — | — |

| Simulated unit | Initial role | When present | Movement and posture triggers |
| --- | --- | --- | --- |
| FT-01 | Canyon sweep | — | `B` · Orbit · detection<br>`@answer:release:release` · Canyon sweep (released), patrol |
| E-32 | Available · Trancas | — | `2.2` · Responding · coastal slope, enroute, new track<br>`21` · On scene · IC, active |
| C-5 | Hand line · head of the spot | `22` | `30` · active |
| E-31 | Available · Encinal junction | — | — |
| FT-02 | Docked · D-2 | — | — |

| Telemetry trigger | Fields |
| --- | --- |
| `A` | status, wind, rh, temp, fuel, incident |
| `B` | incident |
| `2` | incident |

### S-03 · Containable

[Fixture](../data/scenarios/contain.json)

| Phase | Starts | Condition | TALON surface suggestions |
| --- | --- | --- | --- |
| A · Standby | `-10` | — | fleet, weather, events |
| B · Detection | `0` | — | feed, fleet · FT-01 ir |
| C · Sizing | `3.5` | — | growth, feed, weather |
| D · Notify | `5.5` | — | growth, weather |
| E · Attack | `9` | `@authorize` | fleet, growth |
| F · Contained | `69` | `@answer:attack:commit` | fleet, weather |

| TALON record | Scene trigger | Kind and authority | Condition, closure or receipt | Evidence and surface |
| --- | --- | --- | --- | --- |
| `ready` · Red Flag watch: evacuation playbooks are ready | `-10` | feed / note | — | — |
| `prepos` · Pre-position E-31 at the Encinal junction? | `-8` | ask / ask · operator | until `-2` | E-31, Encinal junction, show fleet |
| `detect` · Heat detection on Trancas ridge | `0` | interrupt / ask · operator | until `2` | Detection, FT-01, S-7 mast, show feed, feed FT-01 ir |
| `retask` · FT-01 retasked to the detection | `0.05` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | — |
| `reraise_dismiss` · The detection you dismissed is real | `2` | feed / note | requires `@answer:detect:dismiss` | — |
| `confirm` · Confirmed: vegetation fire | `2` | feed / note | — | Fire |
| `runcard` · E-32 dispatched | `2.2` | feed / action · standing · Run card ENC-N · normal dispatch level | — | E-32 |
| `projection` · Projection: WSW into the backcountry at 11 m/min | `3.8` | feed / note | — | Projection, show growth |
| `ft02` · FT-02 launched from dock D-2 | `4` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | FT-02 |
| `notify` · Report the fire to the county authority? | `5.5` | ask / ask · operator | until `14`<br>gate expires `14` | Fire, show growth |
| `lapsed` · The report lapsed without a decision | `14` | interrupt / note | unless `@authorize`<br>receipt Regional Duty Supervisor +0.3<br>life-safety | — |
| `contained` · Contained (IC report) | `69` | feed / note | requires `@answer:attack:commit` | — |
| `release` · Release FT-01 back to its sweep? | `71` | ask / ask · operator | until `81` | FT-01 |
| `reviewready` · The incident log is ready for review | `87` | feed / note | — | — |
| `reported` · Report sent · County Fire Authority | `@authorize+0.2` | feed / note | — | — |
| `attack` · Plan P-2: direct attack — anchor and cut | `@authorize+1` | ask / proposal · operator | until `20` | Dozer line, E-31, show fleet |
| `attackexec` · Executing P-2 | `@answer:attack:commit+0.2` | feed / action · standing · Plan P-2 (authorized) | — | — |
| `monitorbad` · Wind turned 15° — the flank is running | `@answer:attack:monitor+35` | feed / note | requires `@answer:attack:monitor` | — |
| `dz4` · County dozer on scene · cutting the flank | `@authorize+40.5` | feed / note | — | DZ-4 |
| `held` · The line held | `@answer:attack:commit+64` | interrupt / note | requires `@answer:attack:commit` | Held perimeter |

| Map layer | Group | From / until | Timed states, patches and hindsight |
| --- | --- | --- | --- |
| `labels` | labels | — / — | — |
| `dock-1` | assets | — / — | — |
| `dock-2` | assets | — / — | — |
| `sensor-s7` | assets | — / — | — |
| `detection` | detections | `B` / `C` | `2` updates tone, title, detail |
| `fire` | firePerimeter | `C` / — | `@answer:attack:commit+64` updates data |
| `ignition` | firePerimeter | `C` / — | — |
| `wind` | weather | `C` / — | — |
| `advisory` | evacZones | `@authorize+0.3` / — | — |
| `dozer-line` | suppression | `@authorize+1` / — | `@authorize+1` → proposed<br>`@answer:attack:commit` → committed |

| Simulated unit | Initial role | When present | Movement and posture triggers |
| --- | --- | --- | --- |
| FT-01 | Canyon sweep | — | `B` · Retasked · heat detection, enroute, new track<br>`1.24` · Orbit · detection, active<br>`@answer:release:release` · Canyon sweep (released), patrol |
| FT-02 | Docked · D-2 | — | `4` · Launched · perimeter mapping, enroute, new track<br>`6.92` · Perimeter orbit, active |
| E-31 | Available · PCH east | — | `@answer:prepos:yes` · Pre-positioning · Encinal junction, enroute, new track<br>`@answer:prepos:yes+2.9` · Staged · Encinal junction, standby<br>`@answer:attack:commit+0.5` · Anchor · flank, enroute, new track, when `@answer:prepos:yes`<br>`@answer:attack:commit+0.5` · Anchor · flank, enroute, new track, unless `@answer:prepos:yes`<br>`@answer:attack:commit+25.8` · Anchored · flank, active, when `@answer:prepos:yes`<br>`@answer:attack:commit+28.6` · Anchored · flank, active, unless `@answer:prepos:yes` |
| E-32 | Available · Trancas | — | `2.2` · Initial attack · coastal slope, enroute, new track<br>`18` · On scene · IC, active |
| DZ-4 | Flank line · mutual aid | `@authorize+12` | `@authorize+12` · new track<br>`@authorize+40.5` · Cutting line · flank, active |

| Telemetry trigger | Fields |
| --- | --- |
| `A` | status, wind, rh, temp, fuel, incident |
| `B` | incident |
| `2` | incident |
| `C` | spread |
| `@authorize+0.2` | incident |
| `69` | incident |

### S-04 · Permitted burn

[Fixture](../data/scenarios/falsepos.json)

| Phase | Starts | Condition | TALON surface suggestions |
| --- | --- | --- | --- |
| A · Standby | `-5` | — | fleet, weather, events |
| B · Detection | `0` | — | feed, fleet · FT-01 eo |
| C · Resolved | `4` | — | fleet, weather |

| TALON record | Scene trigger | Kind and authority | Condition, closure or receipt | Evidence and surface |
| --- | --- | --- | --- | --- |
| `ready` · Normal fire weather | `-5` | feed / note | — | — |
| `detect` · Heat on the coastal slope | `0` | interrupt / ask · operator | until `2.5` | Detection, FT-01, show feed, feed FT-01 eo |
| `look` · FT-01 orbiting the detection | `0.05` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | — |
| `verify` · It is a permitted burn plot | `2.3` | feed / note | — | Registered plot |
| `dismissed-early` · You dismissed it before the look | `2.5` | feed / note | requires `@answer:detect:dismiss` | — |
| `dismiss` · Close as permitted burn? | `3` | ask / ask · operator | until `12` | Registered plot, show feed |
| `watchopen` · Window closed unanswered — staying on watch | `12` | feed / note | unless `@answer:dismiss` | — |
| `closed` · Closed as permitted burn AU-2214 | `@answer:dismiss:close+0.2` | feed / note | — | — |
| `watchdone` · Plot burned out within permit bounds | `@answer:dismiss:watch+15` | feed / note | requires `@answer:dismiss:watch` | — |
| `confirmwrong` · The confirmed heat is the permitted plot | `@answer:detect:confirm+0.8` | feed / note | requires `@answer:detect:confirm` | — |

| Map layer | Group | From / until | Timed states, patches and hindsight |
| --- | --- | --- | --- |
| `labels` | labels | — / — | — |
| `dock-1` | assets | — / — | — |
| `dock-2` | assets | — / — | — |
| `sensor-s7` | assets | — / — | — |
| `detection` | detections | `B` / — | `2.4` updates tone, pulse, title, detail |
| `burn-plot` | detections | `2.4` / — | — |

| Simulated unit | Initial role | When present | Movement and posture triggers |
| --- | --- | --- | --- |
| FT-01 | Canyon sweep | — | `B` · Orbit · detection<br>`@answer:dismiss:close` · Canyon sweep (released), patrol |

| Telemetry trigger | Fields |
| --- | --- |
| `A` | status, wind, rh, temp, fuel, incident |
| `B` | incident |
| `2.4` | incident |

### S-05 · WUI breakout

[Fixture](../data/scenarios/wui-breakout.json)

| Phase | Starts | Condition | TALON surface suggestions |
| --- | --- | --- | --- |
| A · Standby | `-30` | — | fleet, weather, events |
| B · Detection | `0` | — | feed, fleet · FT-01 ir |
| C · Sizing | `4` | — | growth, feed, weather |
| D · Plan | `6` | — | evac, growth |
| E · Authorized | `8` | `@authorize` | evac, fleet |
| F · Operations | `12` | `@authorize` | evac, feed, fleet |
| G · Revision | `90` | `@authorize` | evac, feed, growth · FT-02 ir |

| TALON record | Scene trigger | Kind and authority | Condition, closure or receipt | Evidence and surface |
| --- | --- | --- | --- | --- |
| `ready` · Red Flag watch: evacuation playbooks are ready | `-30` | feed / note | — | — |
| `prepos` · Pre-position E-31 at the Encinal junction? | `-28` | ask / ask · operator | until `-5` | E-31, Encinal junction, show fleet |
| `sweep1` · FT-01 sweep: sectors 1–3 clear | `-24` | log / status | — | — |
| `sweep2` · FT-01 sweep: sectors 4–6 clear | `-12` | log / status | — | — |
| `detect` · 911 report · heat on Trancas ridge | `0` | interrupt / ask · operator | until `1.3` | Detection, FT-01, S-7 mast, show feed, feed FT-01 ir |
| `retask` · FT-01 retasked to the detection | `0.05` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | — |
| `triage` · Notify county fire dispatch? | `1.3` | interrupt / proposal · operator | until `2` | FT-01 infrared, Thermal mast |
| `reraise_dismiss` · The detection you dismissed is real | `2` | feed / note | requires `@answer:detect:dismiss` | — |
| `confirm` · Confirmed: active fire | `2` | feed / note | — | Fire |
| `runcard` · E-32 dispatched | `2.2` | feed / action · standing · Run card ENC-H · Red Flag dispatch level | — | E-32 |
| `intel1` · Intel package sent to E-32 | `2.4` | log / action · standing · SO-4 · share incident intel with assigned units | — | — |
| `ft02` · FT-02 launched from dock D-2 | `4` | feed / action · standing · SO-2 · verify detections in pre-cleared airspace | — | FT-02 |
| `projection` · Projection: west-southwest at 14 m/min | `4.2` | feed / note | — | Projection, show growth |
| `conflict` · Two sources disagree on the heat | `4.4` | ask / ask · operator | until `12` | Registered plot, Detection, show feed |
| `escalate` · Escalate to Type 3 and request mutual aid? | `4.6` | ask / ask · operator | until `14.6` | 9 homes in 2 h, E-32, show growth |
| `plan` · Plan P-1: evacuate Zone 1, warn Zone 2 | `6` | ask / proposal · operator | until `@authorize`<br>gate expires `16` | Zone 1, Route A, Hairpin, show evac |
| `alertdraft` · Alert drafted, waiting on the order | `6.1` | log / note | — | — |
| `conflict-open` · Registry conflict unresolved — proceeding on live IR | `12` | feed / note | unless `@answer:conflict` | — |
| `expired` · Plan P-1 lapsed without a decision | `16` | interrupt / note | unless `@authorize`<br>receipt Regional Duty Supervisor +0.3<br>life-safety | — |
| `satloss` · GOES-West IR feed lost | `50` | feed / note | — | — |
| `modelcheck` · Model check passed | `60` | log / status | — | — |
| `battery` · FT-01 at 14% — hand the head watch to FT-02? | `74` | ask / ask · operator | requires `@authorize`<br>until `82` | FT-01, FT-02, show fleet, show feed |
| `correction` · I was wrong about Encinal Canyon Rd | `89` | interrupt / correction | life-safety | Spot fire, New cut · T+1:55, Earlier · T+2:09, show feed, show evac, feed FT-02 ir |
| `draft` · Draft: send the upper canyon north | `90` | ask / proposal · operator | requires `@authorize`<br>until `@approve` or `@reject` or `107`<br>gate expires `107` | Route B draft, Cut, show evac |
| `cut` · Encinal Canyon Rd is cut | `115` | interrupt / note | life-safety | Cut |
| `reviewready` · The incident log is ready for review | `136` | feed / note | — | — |
| `triage-sent` · Initial assessment requested from county fire dispatch | `@answer:triage:notify+0.01` | feed / note | — | — |
| `triage-watch` · FT-01 remains on verification | `@answer:triage:watch+0.01` | feed / note | — | — |
| `escalate_rr` · Re-raised: escalation to Type 3 | `@answer:escalate:hold+4` | ask / ask · operator | requires `@answer:escalate:hold`<br>receipt Regional Duty Supervisor +0.3<br>routed to Regional Duty Supervisor | — |
| `conflict-ok` · Resolved: wildfire — the registry entry is stale | `@answer:conflict:verify+1.2` | feed / note | — | — |
| `conflict-proceed` · Proceeding on live IR | `@answer:conflict:proceed+0.1` | feed / note | — | — |
| `escalated` · Type 3 · mutual aid requested | `@answer:escalate:escalate+0.1` or `@answer:escalate_rr:escalate+0.1` | feed / note | — | — |
| `order` · Evacuation order issued on your authorization | `@authorize+0.2` | feed / note | receipt LASD · Sheriff / County OES +0.05 | — |
| `executing` · Executing P-1 | `@authorize+0.4` | feed / action · standing · Plan P-1 (authorized) | — | FT-03, SH-12 |
| `intel2` · Intel package sent to all units | `@authorize+0.6` | log / action · standing · SO-4 · share incident intel with assigned units | — | — |
| `clear6` · Zone 1 · 10% cleared | `@authorize+6` | log / status | — | — |
| `clear12` · Zone 1 · 28% cleared | `@authorize+12` | log / status | — | — |
| `clear22` · Zone 1 · 51% cleared | `@authorize+22` | log / status | — | — |
| `clear37` · Zone 1 · 70% cleared | `@authorize+37` | log / status | — | — |
| `clear52` · Zone 1 · 80% cleared | `@authorize+52` | log / status | — | — |
| `clear64` · Zone 1 · 84% cleared | `@authorize+64` | log / status | — | — |
| `dz3` · DZ-3 on scene | `@answer:escalate:escalate+37.9` or `@answer:escalate_rr:escalate+37.9` | feed / note | — | DZ-3 |
| `battery-done` · Head watch handed to FT-02 | `@answer:battery:handover+0.5` | feed / action | — | FT-02 |
| `battery-fail` · FT-01 failsafe return — battery 6% | `@answer:battery:hold+18` | feed / action · standing · SO-3 · failsafe return below 8% battery | — | — |
| `stall` · Zone 1 has stalled at 84% | `@authorize+64` | ask / ask · operator | until `@authorize+74` | Upper canyon, FT-03, show evac |
| `revised` · Order updated: the upper canyon goes north | `@approve+0.2` | feed / note | — | — |
| `wea-ack` · Acknowledged · WEA update received by Sheriff / County OES | `@approve+2.4` | feed / ack | receipt Sheriff / County OES +0.3 | — |
| `kept` · Draft rejected. Route A stays primary | `@reject+0.1` | feed / note | — | — |

| Map layer | Group | From / until | Timed states, patches and hindsight |
| --- | --- | --- | --- |
| `labels` | labels | — / — | — |
| `dock-1` | assets | — / — | — |
| `dock-2` | assets | — / — | — |
| `sensor-s7` | assets | — / — | — |
| `detection` | detections | `B` / `C` | `2` updates tone, title, detail |
| `fire` | firePerimeter | `C` / `89` | hindsight `C` / `C` |
| `fire-rev` | firePerimeter | `89` / — | hindsight `C` / — |
| `hotspots` | detections | `C` / — | — |
| `head-axis` | headAxis | `C` / `D` | — |
| `ignition` | firePerimeter | `C` / — | — |
| `wind` | weather | `C` / — | `F` updates title, detail |
| `burn-plot` | detections | `4.4` / `13` | — |
| `evac-safe` | evacZones | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `evac-warning` | evacZones | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `evac-order` | evacZones | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `zone-labels` | evacZones | `D` / — | `@authorize` updates items<br>`@authorize+6` updates items<br>`@authorize+12` updates items<br>`@authorize+22` updates items<br>`@authorize+37` updates items<br>`@authorize+52` updates items<br>`@authorize+64` updates items<br>`@answer:stall:send+8` updates items<br>`@approve+10` updates items |
| `route-b` | routes | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `route-a` | routes | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `route-labels` | routes | `D` / — | — |
| `choke-1` | routes | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `choke-1-marker` | routes | `D` / — | `D` → proposed<br>`@authorize` → committed<br>`@authorize+3` updates pulse, detail |
| `staging` | staging | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `dozer-line` | suppression | `D` / — | `D` → proposed<br>`@authorize` → committed |
| `authority` | authority | `@authorize+0.2` / — | — |
| `spot` | detections | `89` / — | — |
| `cut-prev` | routes | `89` / — | — |
| `route-a-cut` | routes | `89` / — | — |
| `cut-marker` | routes | `89` / — | `115` updates title, detail |

| Simulated unit | Initial role | When present | Movement and posture triggers |
| --- | --- | --- | --- |
| FT-01 | Canyon sweep | — | `B` · Retasked · heat detection, enroute, new track<br>`1.06` · Orbit · detection, active<br>`20` · Gimbal lock · head<br>`38` · Gimbal lock · head<br>`54` · Gimbal lock · head<br>`70` · Gimbal lock · head<br>`86` · Gimbal lock · head<br>`90` · Gimbal lock · head<br>`110` · Gimbal lock · head<br>`125` · Gimbal lock · head<br>`@answer:battery:handover+0.2` · Returning to dock D-2 · handover, enroute, new track<br>`@answer:battery:handover+4.1` · Docked D-2 · charging, standby<br>`@answer:battery:hold+18` · Failsafe return · battery 6%, enroute, new track<br>`@answer:battery:hold+21.9` · Docked D-2 · auto-return, standby |
| FT-02 | Docked · D-2 | — | `4` · Launched · perimeter mapping, enroute, new track<br>`6.98` · Perimeter orbit, active<br>`88.5` · Gimbal lock · spot fire<br>`@answer:battery:handover+0.2` · Head watch · handover from FT-01, new track<br>`@answer:battery:handover+1.2` · Head watch, active |
| FT-03 | Docked · D-1 | — | `@authorize+0.4` · Launched · Zone 1 egress, enroute, new track<br>`@authorize+4.1` · Speaker on · "Leave now via Encinal south", active, patrol<br>`@answer:stall:send` · To the upper canyon, enroute, new track<br>`@answer:stall:send+2.4` · Broadcasting over the upper canyon, active, patrol<br>`@approve+0.3` · Guiding north on Route B, enroute, new track<br>`@approve+0.4` · Speaker · "Go NORTH to Mulholland", active, patrol |
| E-31 | Available · PCH east | — | `@answer:prepos:yes` · Pre-positioning · Encinal junction, enroute, new track<br>`@answer:prepos:yes+2.9` · Staged · Encinal junction, standby<br>`@authorize+1` · Structure protection · Zone 1, enroute, new track, when `@answer:prepos:yes`<br>`@authorize+1` · Structure protection · Zone 1, enroute, new track, unless `@answer:prepos:yes`<br>`@authorize+7.7` · active, when `@answer:prepos:yes`<br>`@authorize+10.4` · active, unless `@answer:prepos:yes` |
| E-32 | Available · Trancas | — | `2.2` · Initial attack · Trancas Cyn, enroute, new track<br>`6` · active |
| SH-12 | Patrol · PCH | — | `@authorize+0.5` · Traffic control · Encinal hairpin, enroute, new track<br>`@authorize+2.6` · alert |
| DZ-3 | Contingency line · south flank | `@answer:escalate:escalate+16` or `@answer:escalate_rr:escalate+16` | `@answer:escalate:escalate+16` · new track<br>`@answer:escalate_rr:escalate+16` · new track<br>`@answer:escalate:escalate+41.9` · Cutting line · south flank, active<br>`@answer:escalate_rr:escalate+41.9` · Cutting line · south flank, active |

| Telemetry trigger | Fields |
| --- | --- |
| `A` | status, wind, rh, temp, fuel, incident |
| `B` | incident |
| `2` | incident |
| `C` | status, wind, rh, temp, spread |
| `@answer:escalate:escalate` or `@answer:escalate_rr:escalate` | incident |
| `@authorize+0.2` | incident |
| `F` | wind |
| `50` | status |
| `89` | spread |

**Inventory totals:** 92 event records, 45 option IDs, 53 authored layer definitions and 24 authored unit definitions. The WUI draft route and marker are derived at runtime and counted separately in the route state machine.
