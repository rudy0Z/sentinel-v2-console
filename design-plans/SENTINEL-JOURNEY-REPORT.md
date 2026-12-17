# Sentinel operator and TALON journey

10 December 2026 · Encinal Canyon exercise build with the restored right-edge TALON capsule

## The verdict

Sentinel has a coherent operator journey when the scenario follows its authored happy path. The operator can go from a heat report to confirmation, review an evacuation plan, authorize it, and see what changed. TALON's strongest role is to assemble the evidence needed for each decision and make the handoff visible. **The route workflow currently breaks when the operator takes a supported alternative.** Route geometry, the evacuation board, alert wording, and later confirmation can tell different stories. An operator could also acknowledge a historical route alert and remove it from Live. Those are state and authority problems. A visual redesign would leave them in place.

The immediate portfolio opportunity is to show a decision under revision. Show the field observation, the changed consequence, TALON's explanation, the person who can approve the change, and what the receiving team actually received. The test of the design is whether the operator can answer those questions after selecting an alternate, declining a recommendation, or reviewing history.

### How to read the evidence

| Part | What it contains |
| --- | --- |
| [Decision and route map](SENTINEL-JOURNEY-DECISIONS.md) | All 20 authored decision items and 45 options across five scenarios, the agency or operator role, timing, successors, route geometry and logged consequences. |
| [Branch test report](SENTINEL-JOURNEY-TESTS.md) | Reproducible reducer and scenario tests for the options, no-response paths and route states. |
| [Interface action register](SENTINEL-JOURNEY-ACTIONS.md) | Application actions from entry to export, what each one changes, TALON's response and browser evidence. |
| [Field comparison](SENTINEL-JOURNEY-FIELD-COMPARISON.md) | Documented examples from real incidents, the roles and protocols Sentinel needs to model, and experience criteria. |

Time values refer to **exercise scene minutes**. A fixture value of `6.5` is six minutes and thirty seconds after its incident zero. Playback can traverse scene time faster than wall-clock time, and the live header currently rounds scene minutes. The brief's 38-minute manual-evacuation premise and 90-second concept describe a design challenge. They do not establish a measured advantage. The app simulates the incident, dispatch and field response on geospatial terrain. No external dispatch or public alert was sent in this audit. [FlytBase brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md) · [Time format](../talon.ts#L257)

The branch audit covered **all 45 options at the logic and browser layers**. The browser recorded 42 operator choices, edited one proposal through the Route B tile, and verified that the two supervisor choices were unavailable in the operator interface. The logic harness also tested 19 no-response paths, 10 compound traces, the five scripted terminal journeys, and before/after availability guards. These results describe coverage. Some reachable choices produced incorrect downstream state. [Browser option results](../qa/journey-audit/options-ui.json) · [Branch test results](SENTINEL-JOURNEY-TESTS.md)

## 1. Journey from start to finish

| Stage | What the operator does | What TALON does in the build | What the next person or system needs |
| --- | --- | --- | --- |
| Handover and watch | Open a situation. Establish time, operational posture, aircraft and ground availability. Decide whether to pre-position where asked. | Summarizes conditions and pre-positioning. Applies the fixture's standing orders and records the basis. | The operational period, who is on authority, the next watch condition, airspace/flight clearance and current playbook. |
| Detection | Inspect the report, map point, mast, camera and flight state. Confirm, defer for recon or dismiss the report. | Retasks recon under the exercise policy and compares sources. Can raise the separate county-fire assessment proposal before the full incident is confirmed. | The difference between a caller's report, a sensor observation, a field confirmation and an unresolved conflict. |
| Triage and first response | Choose whether to notify dispatch. Verify divergent sources and decide on escalation or mutual aid. | Compiles reports and projected direction, displays the reason and the alternative, and records dissent. Some downstream actions are authored events. | A local CAD incident or request ID, named recipient, status, receipt and assigned unit. A sent request and a responding unit are separate facts. |
| Plan and route comparison | Compare the proposed zones, route clearances, hairpin exposure, alternate corridor and relevant horizons. Pick a proposed primary. | TALON presents its egress model and recommendation. The operator can change the primary via the comparison or map inspector. | Selected route and plan version, exact affected polygons, clearance assumptions, route condition, who checked it, and time of next check. |
| Authorization | Authorize P-1, reject with dissent, or let the gate expire. | The scripted plan changes map state on authorization, emits downstream records and shows expiry behavior. | Decision and conditions, an exact preview of the approved geometry and message, and a versioned handoff to the sending authority and the field. |
| Operations | Check ground team and aircraft status, clearance and stagnation. Decide whether to send a follow-up or hand off drone coverage. | Shows the command bridge, survey evidence, agreement or dissent. At its thresholds it simulates a stall, battery warning, standing-order fallback and sensor degradation. | Coverage gaps, source freshness, assignment, delivery state, and one named human responsible for each unresolved task. |
| Revision and route failure | Inspect the changed model and route dependency. Stage, approve, reject or allow a draft to lapse. Acknowledge a separate route hazard. | Presents a north-reroute candidate, correction and cut events. Some presentation assumes the happy path even when the operator declined it. | A positive version change to the committed plan, field confirmation of alternate availability, revised packet and receipt. Acknowledging a hazard only records that it was seen. |
| Closeout and review | Find a decision, move through time, compare later evidence, export and return to Live or hand over. | Reconstructs state, groups decisions and dissent, and generates JSON and Markdown. Bookmarked preemption carries player overrides. | An immutable event trail with selected-time evidence, actor, source, authorization, handoff and recipient acknowledgment. Keep current incident controls in Live. |

The exercises test different parts of the job. **S-01 Standby** tests watch and pre-positioning. **S-02 Small incident** tests detection followed by containment and resource release. **S-03 Containable** tests report routing, attack commitment, holding and release without an evacuation corridor. **S-04 Permitted burn** tests an authorized heat source and preserving a mistaken early call in the record. **S-05 WUI breakout** alone implements two selectable egress geometries, evacuation gates, reroute and route failure. Each needs outcome language that matches its incident. [Scenario fixtures](../data/scenarios/) · [Full branch map](SENTINEL-JOURNEY-DECISIONS.md)

## 2. Route state and what a choice should change

| Point in the journey | Route A | Route B | Required invariant |
| --- | --- | --- | --- |
| Before P-1 opens | No in-force evacuation corridor | No in-force evacuation corridor | Available road and proposed evacuation route are distinct. |
| P-1 comparison | South to Pacific Coast Highway. Model estimates 16 minutes to clear Zone 1 and 37 homes through the hairpin. | Split including upper-canyon north. Model estimates 17 minutes for Zone 1 and 16 homes through the hairpin. | Show one labeled model issue time and the same clearance population for both. State the flank versus hairpin tradeoff. |
| Select either | A remains or becomes proposal primary | B can become proposal primary through the card or map inspector | Selection changes the proposed route and related recommendation text. It cannot send a packet. |
| Authorize either | If selected, A becomes the authorized primary | If selected, B becomes the authorized primary | Approved route ID, map, deck, alert preview, field assignments and review reference all use one version of the plan. |
| Reject P-1 | No public order issued by this decision | Same | Record a rejection with the actual actor and time. Preserve the reason, alternatives and any escalation recipient. |
| P-1 expires | No authorization | Same | Record expiry as no response and keep that distinct from rejection. |
| After authorization | Current plan remains in force until a new approval or confirmed restriction changes it | Candidate revision can be staged when the route differs | Every visible draft has a review/approval path, a proposed delta and expiry. |
| Approve revision | Old primary is displaced only if the new version is authorized | Approved B becomes current when B is the draft | Use approval of the revision to drive in-force copy. Recheck traffic control and issue a revised field packet. |
| Reject or lapse revision | Prior plan and known hazards remain | Close or retain the draft as a historical candidate | A rejected/lapsed draft cannot appear in force. An expired draft cannot remain actionable or look pending. |
| Projected Route A loss | A requires a new field check and an alternative before the forecast threshold | B is an alternate only to the extent its segments are verified | A forecast gets its own ID, basis and acknowledgment. |
| Predicted cut time reached | Current card advises assuming the segment unavailable. It still reports that ground confirmation is absent. | B remains approved, proposed, or unknown according to its own history | Present the elapsed prediction as its own alert. Explicitly distinguish it from a subsequent confirmed report. |
| Field confirmation if supplied | Mark the affected segment unavailable with time and source | B needs its own assessment | A confirmed cut gets a new alert and record, even after acknowledgement of the forecast. |

Zone 1 evacuation, Zone 2 warning and the Zone 3 assembly area are different objects from the two routes. The **Encinal hairpin** is a dependency on the road network. It is not an authorization. The north approach for mutual-aid resources is another movement purpose and cannot serve as proof of public egress. The prototype reuses static geography across incident paths. The route assessment needs to track the intended travelers, condition, time and authorizing role. [Route and board configuration](../data/scenarios/wui-breakout.json) · [Route methods](../scenarioPlayer.ts#L451) · [Decision card](../commandConsole.ts#L1081)

## 3. Findings that change an operator's next move

| Severity | Reproduction or evidence | Consequence | Testable acceptance criterion |
| --- | --- | --- | --- |
| Critical | Enter Review at the Route A cut, acknowledge it, then return to Live at the same cursor. The same underlying flag dismisses both alerts. | History changes current watch state. | Review, historical viewing and the bookmarked record have no live mutation path. Live alert state is identical after returning. |
| Critical | Acknowledge the forecast at T+89.5, then advance to T+116. Repeat with a switch to Standby and a fresh WUI mount before T+116. | The acknowledgement hides the later **Assume Route A unavailable** escalation in both runs. The threshold remains model-based. The browser also confirmed that the flag survives switching incidents. | Acknowledge by incident, hazard event, version and actor. Threshold crossing and any later ground confirmation have distinct records. Restarting an exercise initializes its alerts. |
| Critical | Select B before authorization, then authorize. The engine uses B. The authored board still identifies A as primary and some handoff copy still instructs travel south. | Field team can use a different plan from the authorized map. | Route-bearing instructions, preview, board status, receipts and export bind to the same committed route and plan version. |
| High | Authorize initial P-1 on A, then reject the north reroute. The route hazard banner can still say the north reroute is committed. | An alternate looks approved when the decision record says otherwise. | Only the matching approved revision produces in-force text. Show A's actual status beside any alert. |
| High | Stage an alternate with the map inspector before the timed script proposes a revision, or let the authored revision expire. | An operator-created draft may lack a reachable approval path. The expired draft may remain drawn. Starting with B can produce a later approve prompt when B is already primary. | Every draft has an ID, lifecycle and visible path to a responsible actor. Close expired overlays. Do not issue a same-route revision without a stated changed segment or scope. |
| High | Reject P-1 or explicitly hold the containable report. Fixed authored logic can still log “lapsed without a decision.” | Review confuses an explicit judgment with inaction. | Recorded rejection, hold, expiry and alternate disposition are distinct. The narrative and export derive from the same decision. |
| High | In the Containable exercise choose Monitor. Later unit behavior can still show DZ-4 cutting line while suppression remains proposed. | Field activity can imply an unauthorized commitment. | Hold state never activates that commitment. Any later standing-order action has its own authority, trigger and recorded exception. |
| High | Promote **Two sources disagree on the heat** and select **Why?**. The command uses its own item choice. | Rationale can explain P-1 while the operator is assessing sensor disagreement. | Bind every decision rationale and source focus to the selected item and revision. |
| High | Hail a team. The scripted reply arrives while the transmit indicator can remain active until manual release. `TAK Synced` and some approval toasts are local simulation states. | Operator can mistake simulated status for delivery, and TALON can keep ducking unrelated alerts. | Model active transmit, release, returned acknowledgment and provider delivery separately. Exercise feedback clearly identifies simulated receipt. |
| High | Triage before a valid fire estimate. Weather and growth may already show acreage, and missing battery or unavailable projection can become 100% or zero. | A number without evidence can steer the route or aircraft decision. | Sample time, issue time, basis and age accompany every actionable figure. Unknown remains unknown. |

The corrective model is one decision ledger with versioned route and message references, plus a separate event history. The appendix shows the exact inputs, outputs and failure captures. [Branch tests](SENTINEL-JOURNEY-TESTS.md) · [Browser action evidence](SENTINEL-JOURNEY-ACTIONS.md) · [Route B browser capture](../qa/journey-audit/route-b-contradiction.png)

## 4. What TALON is for

1. **Maintain the watch.** Surface source health, active standing orders, what changed and the next point requiring attention. In a quiet period, let the original capsule represent work without asking for a conversation.
2. **Reconcile evidence.** Show who reported what, when the observation occurred, when it entered the console and what remains disputed. Let the operator open the exact observation beside the pending decision.
3. **Prepare a choice.** State the action, beneficiary or recipient, recommendation, viable alternative, relevant deadline, assumptions and data age. Explain why this course was selected and show what would reverse it.
4. **Translate an approved decision into work.** Generate the exact zone and route packet, version and recipient. Track authorized, submitted, accepted, failed, corrected and field-confirmed separately. Escalate silence to a named owner using a configured rule.
5. **Watch the validity of the plan.** Track bottlenecks, stale road reports, weather, alternate capacity and coverage. When corroborated evidence invalidates a route, flag that version and cross-reference traffic control or the assigned team. Acknowledging the hazard leaves the decision open until the operator selects a response.
6. **Preserve the record.** Keep actor, observation, model version, choice, dissent, receipt, timestamps and later correction. Review should reproduce what was visible at the time. The copilot can summarize it and highlight an evidence gap.

The standing-order model already expressed in Sentinel is useful. Use it for narrowly pre-authorized actions and show the citation and scope. Tactical UAS, incident command, alert origination and CAD assignment each retain their human and agency authorities. A simulated incident can combine roles for demonstration if the role boundary is explicit at each particular decision. [Authority and agent source](../talon.ts) · [NWCG airspace coordination](https://www.nwcg.gov/publications/pms515/airspace-coordination)

## 5. What a realistic moment should feel like

**Before the decision.** The operator sees a new report without losing the route they were inspecting. TALON says which segment changed, who reported it and how old the report is. The map identifies a affected section, while the deck distinguishes field reports from the model. Selecting the source takes the operator to the exact observation.

**While deciding.** The operator sees two choices with the same population and time basis, plus the conditions under which each is feasible. If B reduces traffic at the hairpin but needs a field check along the flank, that check has an owner, a deadline and an explicit unanswered state. The authorization preview names the selected route, alert zones, message version and receiving roles.

**After authorization.** The decision is recorded. The request stays pending until a separate recipient or integration receipt arrives. When a receipt is missing, the console shows which channel is affected and the approved fallback. The map and deck reflect the same version throughout. A late route closure opens a new alert, including after acknowledgment of the earlier forecast.

**On review.** The selected incident time governs the map, evidence and operator record together. The operator can inspect later evidence without retroactively changing the old decision. On return to Live, the current plan, pending handoff and alert stay intact.

Los Angeles County's Palisades records distinguish the decision by Incident Command from messaging by OEM. NIST's Camp Fire reconstruction documents changing traffic, temporary refuges and routes with overlapping closures. The Lahaina reconstruction draws on multiple records because no single signal captures the incident in isolation. These cases support modeling authority, receipts, source quality and route availability as distinct parts of the product. None supplies a universal number of seconds for a good response. [Los Angeles County after-action review](https://file.lacounty.gov/SDSInter/bos/supdocs/207915.pdf) · [NIST Camp Fire case study](https://www.nist.gov/publications/case-study-camp-fire-notification-evacuation-traffic-and-temporary-refuge-areas-nettra) · [FSRI Lahaina timeline](https://fsri.org/research-update/lahaina-fire-comprehensive-timeline-report-released-attorney-general-hawaii)

## 6. Order of work for the demonstration

1. **Fix decision authority and alert isolation.** Run the same review and route-cut journey again, with identical state in Live before and after Review.
2. **Fix the route transition contract.** Demonstrate three cases with the same map: authorize A, authorize B, and authorize A then reject a north revision. For every case compare map, board, TALON rationale, approval preview, instruction and export.
3. **Close the field loop.** Model one successful and one failed request with a named recipient, a readable simulated receipt, and a visible next owner.
4. **Make one verified scenario the portfolio sequence.** Show quiet watch, the route tradeoff, the confirmed change, and the read-only decision record. Explain the manual baseline as sourced role and tool handoffs, and measure the simulated version on task correctness, missed changes, and time to identify the next owner.

The existing map, crew deck and TALON capsule give the story a visual identity. The strongest next improvement is making every surface agree when the operator chooses an alternate. This audit added reports and local test evidence. Application source was left as found.
