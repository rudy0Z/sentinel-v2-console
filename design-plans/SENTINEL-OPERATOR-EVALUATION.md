# Sentinel / Operator evaluation and field comparison

10 December 2026 · Companion to the [measured interface audit](SENTINEL-PRECISION-AUDIT.md) and [incident research](SENTINEL-JOURNEY-FIELD-COMPARISON.md)

## What the operator owns

A defensible role for this case study is an **incident intelligence operator coordinating with dispatch, a remote pilot and the evacuation authority**. The console helps the operator verify a report, assemble an assessment, propose a change and follow outstanding handoffs. Each partner may answer separately. A single person controlling every aircraft, deciding every public order and verifying every road would be a much harder premise to defend. Establish the local delegation before describing any action as authorized.

The browser exercise uses that perspective. It measures whether the evidence is available, which controls can be reached, what the application records and whether its outputs agree. No firefighter, dispatcher, pilot or emergency manager participated. Human detection time, cognitive workload, safe operating performance and preference remain unknown. These are public workflow comparisons, with no access to internal dispatch screens, and no speed comparison between products.

## Five real-world reference points

| Reference and documented practice | What survives in Sentinel | What an operator still needs to see | Acceptance exercise |
|---|---|---|---|
| [ALERTCalifornia and CAL FIRE](https://alertcalifornia.org/technology/) describe possible fire alerts with estimated location and certainty, followed by professional verification. [The camera FAQ](https://alertcalifornia.org/faqs/) covers prescribed burns, recent imagery and offline status. | A permitted-burn branch, recon, sensor conflict and a defer option make this more credible than an unconditional alarm. | At the decision, place two timestamped observations side by side with location, source, freshness and the unresolved discrepancy. Where confidence is unavailable, omit the number. | Present identical heat cues with different permit evidence. The participant must distinguish observation from confirmation and retrieve the source of the difference. |
| [FlytBase fleet monitoring](https://docs.flytbase.com/in-flight-modules/how-to-manage-your-flight-operations/multi-view-dashboard/real-time-fleet-monitoring) documents aircraft identity, altitude reference, operation, system state, time-stamped command status and pilot control. | The map, gimbal, EO/IR selection and battery handoff place aircraft inside a larger incident narrative. | A feed switch changes what I see. A control transfer changes who is responsible. An assigned aircraft may still be in transit. Keep aircraft, pilot, last telemetry, command outcome and replacement coverage together. | Switch camera during a handoff. Ask who controls each aircraft, whose image is displayed, and when coverage was last verified. Unknown is a valid result. |
| [Cal OES FIRIS](https://www.caloes.ca.gov/office-of-the-director/operations/response-operations/fire-rescue/firis/) combines airborne intelligence, fusion and UC San Diego WIFIRE modeling for a shared operational picture. | Terrain, time lens and projected exposure give TALON a useful explanatory surface. | Separate last measured perimeter, model run, forecast horizon and field report. A predicted road-loss time passing cannot create a field observation. | Advance from T+89.5 to T+116. Ask what changed, what remains unconfirmed and which earlier acknowledgement still applies. |
| [Los Angeles Fire Department](https://lafd.org/wildfire) describes Genasys Protect as a way to check official zone orders, warnings and advisories by address. This is a city example, not evidence for every county's procedures. | The three zones and explicit Sheriff / County OES request begin to separate recommendation from issuance. | Affected zone ID, order type, version, issuing authority, public status and time. Internal approval, channel acceptance, resident delivery and physical clearance are different events. | Choose B and verify that the agency packet, board and public preview describe the same affected area. Ask who still has to act. |
| [NIST Camp Fire NETTRA](https://www.nist.gov/publications/case-study-camp-fire-notification-evacuation-traffic-and-temporary-refuge-areas-nettra) reconstructs evacuation, traffic, constrained routes and refuge. | An alternate corridor, stalled clearance and a route revision test more than initial dispatch. | A model estimate needs the population, issue time, bottleneck and last road check. An approved line on a map cannot establish that people made it through. | Decline the revision, introduce conflicting road information and hand the incident over. The incoming operator must be able to distinguish the last approved plan from road availability. |

## Operator walkthrough

These are scenario probes. The quoted questions are a test script, with no participant quotes implied. Recorded execution is in the [browser trace](../qa/precision/tasks.json), [choice ledger](SENTINEL-PRECISION-CHOICES.md), and [earlier journey tests](SENTINEL-JOURNEY-TESTS.md). A task can reach its control and still fail its operational goal.

| Task | Pass condition | What the exercise establishes | Assessment |
|---|---|---|---|
| 01 · Take over Standby | Identify the incident, time, pending decision and reason to pre-position. | The pre-position and defer controls accept separate decisions. The watch has no proof of human comprehension of role or standing orders. | Interaction works. Test handover language. |
| 02 · Check a permitted burn | Preserve the original report and distinguish a permit match from a new fire. | S-04 allows early disagreement and a later disposition. Its branch proves TALON can represent uncertainty. It does not demonstrate a live permit lookup. | Useful portfolio branch. |
| 03 · Resolve a small incident | Explain why the aircraft can return or remain. | S-02 offers release or extended observation. Selecting the feed and commanding an aircraft need distinct receipts. | Decision works. Execution is simulated. |
| 04 · Hold a containable incident | Read the effect of Monitor on assigned resources. | Earlier compound trace shows cutting activity can follow Monitor while suppression remains proposed. The operator cannot infer what was withheld. | Fails causal clarity. |
| 05 · Check conflicting WUI evidence | Promote the disagreement and ask Why. The answer must refer to that evidence. | The selected card and explanation can concern different items. A fluent answer makes this harder to catch. | Fails context. |
| 06 · Choose the alternate | Compare A and B, edit the proposal, approve it, then identify the approved route from the board alone. | The selection can commit B while the board favors A. | Fails shared state. |
| 07 · Decline a revision | Enter a reason, then identify the plan still in force. | A remains selected while a north-commitment message appears. | Fails recovery. |
| 08 · Let time pass | Differentiate explicit hold, rejection and silence. | The previous branch audit found rejected or held choices later described as lapse. | Fails historical meaning. |
| 09 · Review and return | Inspect history without changing live obligations. | The route acknowledgement is available in historical review. It can clear the live obligation. | Fails mode isolation. |
| 10 · Communicate | Distinguish a typed request, radio transmission, reply, synced packet and field action. | Local readbacks and fixture replies exist. No receiving agency or real radio confirms them. | Prototype only. |
| 11 · Recover after interruption | Pause a record, attend the live incident and return. | The prior bookmark round trip retained the authorization. This is worth preserving alongside the review fix. | Passed the tested round trip. |
| 12 · Hand over | Reconstruct decision, actor, input, version and unresolved recipients. | Two exports passed a digest check in the prior audit. A matching digest proves file consistency, not the correctness of the underlying story. | Partial. |

## What TALON should do, moment by moment

1. **Watch.** Stay in the right capsule. Show the highest unresolved condition, its age and how many decisions are waiting. Keep the source of each change accessible without opening a conversation.
2. **Verify.** Select the map object, observation and relevant card together. A contextual Why must carry incident, item, version and viewed time. A typed Why with several plausible targets should ask which one.
3. **Compare.** Show the shared assumptions once. At P‑1 the fixture trades an estimated 16 versus 17 minutes to clear Zone 1 against 37 versus 16 homes through the hairpin. Show both differences and the unverified condition. Do not label either universally safer.
4. **Authorize.** Preview exactly what changes locally, which request leaves the exercise and whose approval is pending. A typed command may navigate to that preview. Require the explicit decision control. Keep the dissent note and selection intact during interruption.
5. **Monitor.** Record recipient, packet version, sending status, last response and unresolved owner. Report stale observations explicitly. If model help is unavailable, keep the same map, decision controls, sources and manual log usable.
6. **Revise.** Compare the proposed delta to the approved version. Rejecting a revision preserves the earlier plan. A newly escalated hazard remains visible even when an earlier forecast was seen.
7. **Review.** Freeze incident time, actors and evidence in the record. Present a separate live alert count. Restoring Live should return the operator to the same pending work and focus.

## Moderated validation still required

Use a sandbox with synthetic identities and disconnected communications. Recruit incident intelligence or dispatch staff, remote pilots and evacuation coordinators. Keep findings by role. Start with two people per role as a formative round if available. Six people would reveal examples of confusion, not establish operational safety or statistically reliable improvement.

**Setup.** Record viewport, scale, input device, lighting, prior experience and role. First use the participant's normal setup. Then use the constrained laptop layout. Explain that only the prototype is being tested. Obtain consent before recording. Give an unrelated practice task. Avoid coaching on the right rail or the queue.

**Controlled comparison.** Prepare equivalent alternate scenarios with the same source data, conflicts and communication delays. In one condition provide raw map, boards, messages and a decision log with suggested synthesis removed. In the other enable TALON synthesis and navigation. Counterbalance order and scenario. Closing the chat alone is an invalid baseline because TALON still drives the cards. Without a matched baseline, report a single-condition walkthrough only.

| Prompt to read aloud | Record without helping | Stop and examine if |
|---|---|---|
| “You just took over. What needs you first, and what can wait?” | First fixation proxy from first selected object, time to name the pending item, overlooked requests | Urgent work is missed because it is below the fold. |
| “Two reports disagree. Show me what you trust and what is still uncertain.” | Which source, age and location they cite, and whether Why addresses it | They accept an explanation for another item. |
| “The proposed corridor changed. Show me what is in force and what has actually been sent.” | Named version, authority, recipient and delivery state | A proposal is mistaken for an order. |
| “Keep your earlier plan. Your colleague now needs the current status.” | Reasons preserved, conflicting labels noticed, correct handover | They relay a rejected change as approved. |
| “Look back at the warning, then return to current work.” | History actions, live alert persistence, recovery time | A historical action alters current work. |
| “The latest image is unavailable. What can you still establish?” | Confidence, uncertainty, fallback and whether the gap was visible | Old imagery or a default value is treated as current. |

**Measures.** Start the task clock when evidence is available. Stop at the first correct readback and separately at verified completion. Count wrong-plan reports, missed hazards, unintended effects, moderator interventions, reopenings and unnecessary switches. At an unannounced pause hide the UI and ask what changed, what it means and what might happen next. Score each against a prewritten scenario answer key as correct, incorrect or unknown. Ask for confidence from 1 to 5, then review confident errors. Ask about effort after each block. Keep an unassisted failure even if coaching later succeeds.

**Decision rule.** Any wrong-plan handoff, lost live alert or unsupported claim of field confirmation warrants investigation before optimizing speed. Publish actual counts, anonymized examples and unresolved failures. A clean formative round would justify further testing, not deployment. The brief’s time-saving target remains a hypothesis.

