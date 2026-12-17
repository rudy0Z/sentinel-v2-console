# Decision atlas · Five Sentinel exercises

[Design review](SENTINEL-PHASES-5-6.md) · [Operating model](SENTINEL-PHASE-5-OPERATING-MODEL.md) · [Information architecture](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) · [Evaluation](SENTINEL-PHASES-5-6-EVALUATION.md)

**15 December 2026 · Documentary walkthrough · No new test results**

The first two columns in each table identify the current exercise item, availability and option IDs. The remaining columns describe the proposed operator experience using those events. Read every choice as a simulation. Additional states requested for design coverage are called out separately.

Times are **decimal scene minutes** relative to detection, except S-01 which begins on watch. For example 1.3 means 78 seconds, 6.5 means 6 min 30 s, and 0.15 means 9 s. Negative times precede detection. “Auth” means the recorded local authorization for that exercise. A referenced event that never occurs does not start its dependent window. Fixed-time events can still occur independently. An answered item closes before its original deadline.

| Exercise | Authored items | Option IDs | Main question |
|---|---:|---:|---|
| S-01 Standby | 1 | 2 | Can the operator understand readiness at a glance? |
| S-02 Small incident | 2 | 5 | Can the operator verify and release coverage without an evacuation workflow? |
| S-03 Containment | 5 | 11 | Does the operator distinguish reporting from commitment? |
| S-04 Permitted burn | 2 | 5 | Can the operator correct an earlier classification? |
| S-05 Breakout | 10 | 22 | Can the operator manage competing decisions and a revised forecast? |
| **Total** | **20** | **45** | **42 answer options, one proposal edit and two supervisor choices** |

The exclusion of supervisor answers and the special treatment of the proposal edit explain why there are fewer operator answers than listed options. This is coverage of authored choices, not the number of complete possible paths. Dynamic drafts, hazard acknowledgements and view changes are covered separately.

## S-01 · Standby

[Fixture](../data/scenarios/standby.json) · D1, D3, D8 · Watch → preparedness decision → continued monitoring

| Item and window | Options | TALON and effective result | First view and return |
|---|---|---|---|
| prepos · 1–25 | yes / no | **yes** records agreement to stage E-31. Show movement, then staged only when evidenced. **no** keeps the existing assignment. Silence leaves the recommendation unanswered. | Resources names E-31, its previous duty and proposed change. Return to the sweep after the choice. Keep the outcome in Log. |

**Checkpoint.** During quiet watch the operator can inspect prepared plans and current coverage. No emergency authorization request appears merely because weather is elevated.

## S-02 · Small incident

[Fixture](../data/scenarios/small-incident.json) · D2, D3, D8 · Detection → confirmation → field ownership → release

| Item and window | Options | TALON and effective result | First view and return |
|---|---|---|---|
| detect · 0–2 | wait / confirm / dismiss | **wait** keeps verification in view. **confirm** records the operator's early classification. **dismiss** records their assessment. The fixture supplies its own confirmation at 2, including after silence. | Drone feed preserves original source, early assessment and later evidence separately. Do not attribute independent confirmation to the button. |
| release · 26–45 | release / keep | **release** returns FT-01 to its sweep. **keep** continues the requested observation. Silence creates no release. | Resources shows the assignment and replacement coverage. Reopen the feed from that row. The stated 15-minute extension needs an evidenced follow-up before claiming return. |

**Checkpoint.** The case can end with a field report and a resource update. Never manufacture a projected evacuation or a P-1 outcome.

## S-03 · Containment

[Fixture](../data/scenarios/contain.json) · D1, D2, D4, D6, D8 · Detection → county report → separate P-2 question → review

| Item and window | Options | TALON and effective result | First view and return |
|---|---|---|---|
| prepos · −8 to −2 | yes / no | **yes** records the staging choice. **no** retains the existing posture. Silence leaves it unapplied. | Show assignment change in Resources. Keep the preparedness note available as context. |
| detect · 0–2 | wait / confirm / dismiss | **wait** follows FT-01. **confirm** preserves the early call. **dismiss** can be contradicted by new evidence at 2. Silence does not prevent that observation. | Reopen the subject on contradictory evidence. Keep the original operator statement. |
| notify · 5.5–14 | send / hold | **send** authorizes the exercise report. The report event follows at Auth + 0.2. **hold** remains deliberate. Silence at 14 produces a distinct lapsed report and supervisor referral. | Communications names the county recipient. No evacuation version or public order appears. Explain why the P-2 decision may be absent. |
| attack · Auth + 1 to 20 | commit / monitor | **commit** records the exercise's P-2 commitment. **monitor** leaves it uncommitted and has a later authored wind update. Silence never commits it. Without Auth the dependent question never opens. | Distinguish staged DZ-4 from activity under a commitment. Show command ownership. Validate the role's right to commit before retaining that action label. |
| release · 71–81 | release / keep | **release** returns FT-01 to its sweep. **keep** retains coverage. Silence leaves the release unapplied. | Resources keeps the aircraft's actual state separate from the incident outcome. Review retains the reporting and P-2 choices independently. |

**Checkpoint.** Compare send → monitor with send → commit. Both may have a county record. Only the committed path may claim commitment. A scripted containment update does not prove which action caused containment.

## S-04 · Permitted burn

[Fixture](../data/scenarios/falsepos.json) · D2, D4, D7, D8 · Detection → contradictory evidence → corrected interpretation → close or observe

| Item and window | Options | TALON and effective result | First view and return |
|---|---|---|---|
| detect · 0–2.5 | wait / confirm / dismiss | **wait** preserves verification. **confirm** may be corrected by a later permit match. **dismiss** retains the fact that dismissal preceded inspection. Silence leaves classification unanswered. | Put the permit and observed plot together. A sensor match percentage alone cannot close the incident. |
| dismiss · 3–12 | close / watch | **close** records closure against AU-2214. **watch** requests a 20-minute observation period. Silence leaves the watch open at the deadline. | Show the basis and remaining time. Return to watch with the unresolved item if completion has not been evidenced. |

**Boundary to resolve.** The exercise ends at minute 26. A watch chosen after minute 6 can place its completion beyond that horizon. The proposed close-out must carry it forward as pending unless an actual completion is available. Do not invent an earlier finish. This is a fixture timing observation for later design review.

## S-05 · Breakout

[Fixture](../data/scenarios/wui-breakout.json) · D1–D8 · Prepared watch → time-critical assessment → competing requests → authorization → changed evidence → retrospective

| Item and window | Options | TALON and effective result | First view and return |
|---|---|---|---|
| prepos · −28 to −5 | yes / no | **yes** stages the resource in the exercise. **no** preserves the assignment. Silence applies no move. | Watch summary shows what has already happened when the incident starts. |
| detect · 0–1.3 | wait / confirm / dismiss | **wait** keeps FT-01 verification visible. **confirm** records an early assessment. **dismiss** can be contradicted at minute 2. Silence keeps independent observations intact. | Show report, mast observation and verification task as separate facts. Preserve any previous work location. |
| triage · 1.3–2 | notify / watch | **notify** produces an assessment request and pending receipt. **watch** deliberately continues verification. Silence produces no early request. The later standing response is independent. | Show county recipient, evidence and what remains unknown. Mark the first 90-second checkpoint without forcing an answer. |
| conflict · 4.4–12 | verify / proceed | **verify** schedules a further observation at answer + 1.2. **proceed** records reliance on current infrared evidence with the discrepancy retained. Silence leaves it unresolved at 12. | Compare registered plot with observed location and times. Keep the active decision intact when evidence arrives. |
| escalate · 4.6–14.6 | escalate / hold | **escalate** submits the authored request. **hold** creates a supervisor re-raise four minutes after that answer. Silence is distinct from hold and must not fabricate the latter's referral. | Show request owner, the next evidence and the difference between request and assignment. |
| escalate_rr · hold + 4 | escalate / hold | **escalate** by the supervisor supplies the supervisor outcome and dependent request. **hold** by the supervisor retains the hold. A missing ruling remains unknown. | Read-only for this seat. Show new evidence and destination. No operator shortcuts or personal approval badge for these options. |
| plan · 6–16 or earlier disposition | authorize / swap / reject | **authorize** commits the selected initial version locally. **swap** edits the proposal and keeps the question open. **reject** records refusal. Expiry means no submission under the stated gate. | Compare A and B, impacts and owner. Preserve the original model preference after a switch. Closing the comparison never sends a request. |
| battery · 74–82 if authorized | handover / hold | **handover** requests coverage transfer. The fixture records completion separately. **hold** has a later scripted return and coverage gap. Silence supplies no proof of transfer. | Show which coverage is lost or replaced, who owns it and the last valid observation. |
| stall · Auth + 64 to Auth + 74 | send / no | **send** requests the scripted additional FT-03 task. **no** leaves the existing field response responsible. Silence initiates no additional assignment. | Show the 84% exercise estimate and preserve its source. A broadcast does not prove departure or receipt. |
| draft · 90–107 if authorized and B is not primary | approve / reject | **approve** records the new version and starts its own communication sequence. **reject** keeps the current version. Expiry retains the earlier plan and warning with the stated escalation. | Show changed households, old and proposed assignments, forecast source and unresolved field status. No old receipt transfers to the revision. |

Rows are ordered by the typical appearance of each subject. Some are concurrent. A conditional item such as the supervisor re-raise can appear after the plan.

### Worked interruption · Three subjects open at minute 6.5

During this walkthrough assume no earlier answer to conflict or escalation. The operator is writing about escalation. P-1 has arrived. The discrepancy closes at minute 12, escalation at 14.6 and P-1 at 16.

| Time remaining at 6.5 | Subject | Information treatment |
|---|---|---|
| 5 min 30 s | Conflicting heat sources | Earlier deadline stays readable with the nature of the disagreement |
| 8 min 06 s | Escalation | Active draft and keyboard ownership stay attached to escalation |
| 9 min 30 s | P-1 | If the exercise gives this higher priority, explain the population consequence and offer Focus decision |

If Focus decision is chosen, the existing draft is saved and P-1 becomes the visible subject. Selecting B changes the working preview only. Returning restores the escalation note unless it expired, in which case the note survives as unsent. A high-priority notice and the waiting list must not duplicate the same request.

### Worked event record · A first, then B

This uses an initial local authorization at 6.5 and revision approval at 90.5. The times below are conditional example events from the fixture, not response guarantees.

| Scene minute | Record | What the operator can truthfully say |
|---:|---|---|
| 6.50 | Operator authorizes A v1 | Local decision recorded. Receipt and issuance not yet evidenced. |
| 6.52 | Local authorization notice | The notice refers to A v1. |
| 6.65 | Agency receipt | The agency received the original A v1 request. |
| 6.75 | Public order event | Public issuance is recorded for A v1. Delivery to all residents remains unknown. |
| 89 | Corrected model estimate | The road impact estimate moves from 129 to 115 minutes. No field closure is established. |
| 90 | B revision proposed | A v1 remains in force. Seven upper-canyon households are identified in the authored draft. |
| 90.50 | Revision approved | B v2 becomes the local decision. Its receipt and issuance are separate. |
| 90.52 | Local revision notice | The notice refers to v2. |
| 90.70 | Revision receipt | A v1 receipt stays with A v1. The new acknowledgement belongs to B v2. |
| 90.80 | Public revision event | The revision has an issuance record of its own. |
| 115 | Projected time reached | The estimate has elapsed. A field confirmation is still a separate event. |
| 116 | Review checkpoint | Display both versions, original recommendation, operator choice and later correction at their own times. |

### Alternative paths for the same observation

| Prior choice or condition | What changes | What must remain true |
|---|---|---|
| B chosen before first authorization | B is v1 and the exercise supplies the already-routed update at 90 | A can remain the original model preference. Do not propose the identical split again. |
| Reject the revision | Record a deliberate refusal and any supplied note | A v1 and the warning remain visible. No v2 publication is implied. |
| Let the revision expire | Record expiry with the stated follow-up | No invented operator dissent. Old approval does not imply new approval. |
| Reject or never authorize P-1 | The independent evidence update may still arrive | No invented active route, plan revision or public order. |
| Acknowledge the projection before minute 115 | The operator has seen the earlier forecast | Elapsed forecast status remains a separate stage requiring its own treatment. |
| Propose another route after commitment | A dynamic proposal gets its own subject and next version | Compare against the effective version. A manual action must not silently dispose of an unrelated future fixture proposal. |
| Both alternatives unsupported | Proposed degraded case outside the scripted ledger | Show the unsupported assumptions, responsible role and manual assessment path. Do not fabricate a preferred route. |

## Shared interaction paths outside the 45 choices

| Entry | Expected control and consequence | Exit |
|---|---|---|
| Review interrupted by live work | Open the live subject deliberately. No action from the historical record. | Restore the earlier incident, playhead and selection explicitly. |
| Open a deck bay while comparing | Inspect the related evidence with the selected version retained. | Close the drawer and restore the initiating control. |
| Ask Why twice, then switch incident | Label the response with its subject. Discard stale active effects. | New incident remains clean. Return only to the correct run. |
| Submit once, then receive a late acknowledgement | Attach it to the identified recipient and packet. Do not silently retry. | Reconcile the pending item and preserve both timestamps. |
| Draft interrupted or expired | Preserve the exact text, mode and context. An expired action cannot be submitted. | Restore the valid draft or show the unsent read-only note. |
| Enter formal Review or export | Reconstruct decisions as known then. Distinguish scheduled, observed and corrected entries. | Restore the live head with outstanding tasks and acknowledgements scoped to the run. |

**Reading priority.** Use the current linked fixtures, [Pass 4 implementation](ANTIGRAVITY-PASS4-IMPLEMENTATION.md) and [verification report](ANTIGRAVITY-PASS4-VERIFICATION.md) for the baseline. The [earlier route ledger](SENTINEL-JOURNEY-DECISIONS.md) is useful historical evidence. Its pre-Pass-4 issuance timing and DZ-4 behavior are superseded. This atlas specifies product intent for review and does not certify any path as usable.
