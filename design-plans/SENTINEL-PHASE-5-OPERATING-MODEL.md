# Phase 5 · How TALON works with a trained operator

[Design review](SENTINEL-PHASES-5-6.md) · [Phase 6](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) · [Decision atlas](SENTINEL-PHASES-5-6-SCENARIOS.md) · [Evaluation](SENTINEL-PHASES-5-6-EVALUATION.md)

**Proposed operating model · 15 December 2026 · Fictional wildfire exercise**

## 1. Design the job before the assistant

The [FlytBase brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md) describes an experienced operator covering multiple areas while an earlier task may still be active. The job we are designing is to understand a report, supervise work that has already started, recognize an exception, coordinate the right response and retain an accurate account of what happened.

**Working persona.** “Autonomous Response Coordinator” is a proposed title for the case study. The person is familiar with local geography, incident terminology, handoffs and assigned systems. They may have strong knowledge of one district and be covering another. They know the procedures but cannot be expected to remember every amended boundary, latest reading or partner's permissions.

**The operator's five recurring questions**

1. What changed since I last looked, and where?
2. What has someone already started or completed?
3. Can I still rely on the current plan?
4. What do I own, how long do I have and what happens if I wait?
5. If I leave this task, who is following it and how do I return?

An operator can answer these questions from the current work surface. TALON remains optional for interrogation. If its reasoning service is unavailable, the operator should still have access to source records, current assignments, applicable procedures and established manual paths.

## 2. What the research supports

Use these sources to justify design constraints. Local permissions, codes and timing still require validation.

| Evidence | Implication for Sentinel | Boundary |
|---|---|---|
| [FEMA · EOC training](https://training.fema.gov/programs/nims-ics-position-specific/eoctraining.aspx) describes centers supporting situational awareness, coordination and resources. | Give the operator visibility into work owned elsewhere. Label requests and field assignments separately. | A seat in a center alone confers no field command authority. |
| [FEMA · ICS forms, ICS 201](https://training.fema.gov/emiweb/is/icsresource/assets/nims%20ics%20forms%20booklet.pdf#page=10) records the initial situation, actions and resources. | Give the next person a compact briefing derived from the event record. | P-1 is a fictional exercise proposal. It does not represent a complete formal Incident Action Plan. |
| [Cal OES · Alert and Warning Guidelines, p. 59](https://www.calalerts.caloes.ca.gov/documents/2024_AWGuidelines_AWPlan.pdf#page=59) supports preparing communication templates in advance. | Show the prepared basis and what was edited. Keep message scope and channel visible. | Having a prepared message establishes neither authority nor delivery. |
| [LA County after-action review, p. 71](https://file.lacounty.gov/SDSInter/bos/supdocs/207915.pdf#page=71) recommends clarifying agency responsibilities for zone decisions, field implementation and messaging. | Identify a decision owner, implementing party and sender separately. | A review recommendation is not a universal delegation rule. The fixture's “Sheriff / County OES” is shorthand. |
| [NIST ESCAPE · Situation assessment](https://escape.nist.gov/ape3-4) describes integrating field and other observations as a fire evolves. | Preserve evidence time, source and unresolved disagreement. | A projected impact cannot establish the condition of a road. |
| [ALERTCalifornia](https://alertcalifornia.org/technology/) describes AI-assisted flagging and human vetting. [Cal OES FIRIS](https://www.caloes.ca.gov/office-of-the-director/operations/response-operations/fire-rescue/firis/) describes aerial intelligence and WIFIRE modeling. | Distinguish detection, verification and projection in the UI. | These are separate precedents. Neither validates TALON's proposed end-to-end behavior. |
| [FlytBase · BF Kiel](https://flytbase.com/case-studies/how-bf-kiel-turned-emergency-response-into-a-3-minute-aerial-operation-with-autonomous-drones) describes dispatch integration and a pilot approval step. | Separate a triggered task from authority to carry it out. | This is a vendor account of a German deployment. Do not transfer its permissions or response times to California. |
| [FEMA · NIMS common terminology](https://training.fema.gov/emiweb/is/is700b/student%20manual/smis0700b.pdf#page=176) emphasizes plain language across organizations. | Pair a short identifier with a meaningful description. Expand it in handoff text. | Do not invent an official radio code for visual realism. |

### Stakeholder hypotheses to verify

| Participant | Likely conflict | Design decision | Ask in research |
|---|---|---|---|
| Watch operator | Interruptions compete with active work. | Save the task and reveal only decisions this seat owns. | What can safely wait during another incident? |
| Duty supervisor | Needs to know why a request was delayed. | Show choice, omission, expiry and reassignment separately. | When does responsibility actually transfer? |
| Aerial operations lead | A request can exceed permitted scope or available coverage. | Show current assignment, eligibility and replacement status. | Who may accept, suspend or decline each task? |
| Dispatch desk | Duplicate messages can look like duplicate requests. | Link a reply to the original incident and version. | Which acknowledgement means accepted for action? |
| Incident command and field teams | Model output may conflict with a recent field report. | Retain the original speaker and both observation times. | What evidence changes the status of a road or zone? |
| Alerting authority | Approved content, chosen recipients and issued content can diverge. | Record audience, message version, sender and issuance separately. | Which event can prove publication? |
| Training and governance | Hindsight can distort responsibility. | Reconstruct what was available to the seat at decision time. | What must a handoff or exercise review preserve? |

## 3. One seat in a shared response

The following delegation is a **design assumption** for an exercise. The same actor can hold several roles only when explicitly assigned. Show the acting role at the consequential step. A user identity by itself is insufficient.

| Work | TALON may | This operator may | Other owner or evidence required |
|---|---|---|---|
| Monitor and verify a report | Gather authorized observations and show disagreement | Inspect sources, record assessment, request another check | Trained verifier or field report supplies the basis for confirmation |
| Routine aerial activity | Surface a standing assignment and track progress | Supervise, flag an exception or request intervention within assigned scope | Qualified aerial personnel and applicable authorization own flight decisions |
| Resource coordination | Prepare and reconcile a request | Submit, hold or decline a request where delegated | Dispatch reports acceptance and resource assignment. Field personnel report completion. |
| P-1 proposal | Compare options, flag assumptions and prepare a draft | Select a proposal, authorize its local submission if delegated, or reject it | Designated command and alerting roles own their subsequent decisions |
| P-2 proposal in S-03 | Present the proposal and the commitment recorded by the exercise | Record a delegated exercise commitment or request command review | Field command owns field execution. Validate this delegation before retaining “Commit P-2”. |
| Public communication | Prepare a versioned packet for review | Review scope and submit within the assigned exercise role | Named sending authority supplies evidence of issuance and any delivery data |
| Acknowledgement | Link the notice to the relevant version | Mark an assigned notice as seen | Acknowledging neither verifies the hazard nor accepts a new plan |
| Escalation | Route an item when an explicit exercise rule applies | See the recipient, new evidence and pending owner | The supervisor alone answers a supervisor-only item |
| Handoff and review | Assemble the record with unresolved work | Verify the summary and request transfer | A named replacement accepts ownership. Review changes no live state. |

**What “authorize” means here.** The fixture combines local actions and a request to external parties. A future label should name the actual commitment. Use “Submit P-1 for review” for a request-only role. Where the exercise explicitly delegates local action, use “Authorize P-1 · Route A” and list exactly what starts locally, what is requested elsewhere and who owns it. If authority is unknown, withhold the commitment and identify the responsible role. Do not silently replace one verb with the other as a user is about to act.

**Shared ownership without another interface.** A visible request carries sender, addressee, scope, version, time and status. Until a transfer is accepted, the prior owner remains visible as responsible under this proposed model. A refused or interrupted handoff returns to the original owner with a reason. Another person's update never moves the operator's map or publishes a private note.

## 4. Preparedness and its limits · D1

There are four different records behind one plan screen.

| Record | Question | Exercise example | When it changes |
|---|---|---|---|
| Standing procedure | What work has already been permitted under defined conditions? | SO-2 verification or SO-4 intelligence sharing | The responsible organization changes or withdraws the procedure |
| Prepared local plan | What did the team anticipate for this place? | ENC-3 response playbook, with separate ENC-H or ENC-N dispatch references | A revised plan, map or policy is approved |
| Incident proposal | What fits today, and what differs? | P-1 with altered wind and warning scope | Evidence changes, a comparison is edited or a revision is drafted |
| Effective decision and outcomes | What was authorized, by whom, and what actually happened? | A v1 in force, agency receipt pending, v2 under review | A subsequent decision or observed event adds a record |

The identifiers are exercise content in the [scenario authoring file](../tools/encinal-scenario.mjs). The baseline does not demonstrate a real policy repository, a trained model or an independently verified readiness check.

### What the prepared plan must answer

The short view shows the name, current applicability, last evaluation time and most consequential exception. A deliberate expansion reveals the owning organization, approved revision and effective dates, geographic scope, prerequisites, assumptions, evidence requirements, exclusions, allowed actions, review triggers, communication templates and fallback owner. A missing value reads “Unavailable in exercise”.

Keep three times distinct. A playbook can have an approval date, a pre-incident evaluation and a later live assessment. The fixture mentions a calculation 42 minutes before detection and a readiness note 30 minutes before detection. Neither is a policy approval timestamp.

| Applicability | How TALON responds | What the operator can do |
|---|---|---|
| Current and supported | Show the match and any recorded standing work. | Inspect the basis or return to watch. |
| Partially supported | Identify the affected assumption and what remains applicable. | Review only the changed scope and request missing evidence. |
| Conflicting procedures | Show both sources, owners and effective information. | Refer the conflict to the designated policy owner. No autonomous tie-break. |
| Stale, withdrawn or unknown | Keep prior material available as context with its status. | Use the established manual route. Any authority dependent on that reference remains unresolved. |
| No matching procedure | Give a factual briefing with sources and unresolved tasks. | Request an assessment or escalate through the existing organization. TALON cannot invent permission. |

### Example · How ENC-3 becomes P-1

| Field | Prepared context | Incident-specific information | Consequence for the UI |
|---|---|---|---|
| Wind | Prior calculation referenced | Direction differs by 8° in the fixture | Show the change and measurement basis. Do not fabricate the earlier bearing. |
| Zone 2 | Earlier boundary referenced | 345 homes in the proposed warning area, six more than the earlier basis | Explain the difference and link the boundary. A household count is distinct from a channel estimate. |
| Zone 1 | Planning area | 37 homes in the proposed order request | Show the action beside the population. Keep Zone 2 separate. |
| Routes | Alternatives A and B | Model favors A. The operator may inspect or select B. | Maintain separate markers for preference, selection and the effective decision. |
| Road | Availability assumed by the model | Forecast can change without a field report | Always expose the dependency, even when unchanged. |
| Authority | Procedure identified | Local action and external requests have different owners | Show both effects before submission. |

## 5. How TALON earns a place in the workflow · D2–D4

The product hypothesis is that TALON saves time reconciling dispersed inputs and avoids unnecessary prompts while leaving the operator able to reconstruct the reasoning.

| Source of knowledge | Appropriate use | What it cannot establish |
|---|---|---|
| Historical incident records | Inform pattern recognition and model evaluation | What should have been done in this incident |
| Observable evidence | Establish what a named source recorded, where and when | Agreement between sources or continuing validity |
| Forecast model | Compare projected changes and their dependencies | A confirmed field condition or perfectly precise arrival time |
| Approved policy and role assignment | Determine which actions can be offered under the proposed permission model | That a request has been accepted, performed or delivered |
| Communication and event record | Track what was sent, received, decided and superseded | What happened outside the channels providing evidence |

Keep policy versions inspectable and separately maintainable. A retrieval service, rules, models and language tools could contribute different parts. The product does not depend on an all-knowing language model. The current scripted prototype supplies examples of behavior only.

### One operator-facing voice

| Capability | Produces | Operator sees it when |
|---|---|---|
| Recon | Observation, contradiction, last valid view | Verification is necessary or coverage changes |
| Spread | Forecast with prior estimate, revision and source | A decision dependency changes |
| Egress | Zone and corridor comparison | An alternative changes exposure, timing or assumptions |
| Dispatch | Requested, accepted and assigned resource states | Another owner takes responsibility or a request stalls |
| Notify | Draft, recipient, version and communication events | The operator must review scope or resolve a missing outcome |

Combine contributions about the same event into one update. Preserve named human messages separately. A “working” specialist indicates an observable task. A specialist awaiting another party displays the dependency. No additional badge appears for a second specialist working on the same obligation.

### Who controls what?

| Level | Allowed behavior in this proposal | Limit |
|---|---|---|
| Observe | Refresh known values, preserve source and time, record routine progress | Never silently treat missing data as a negative result |
| Prepare | Retrieve a procedure, compare assumptions, calculate a draft and prepare an explanation | No external commitment follows from preview, chat or voice |
| Follow a standing assignment | Reflect routine work with an explicit active procedure, eligibility and execution evidence | If eligibility is uncertain, show the uncertainty and responsible owner. Never infer completion from a trigger. |
| Request judgment | Present the change, consequence, time limit and alternatives | Do not change focus, revise a selected option silently or approve on timeout |
| Refer or abstain | Explain missing authority, contradictory evidence or inability to assess | Explain what remains usable and who can resolve it. No confidence score can override the missing basis. |

### How to choose the next interruption

1. Attach the incoming event to its incident, subject, version and source. If it is stale or duplicated, retain the correct record without creating a second task.
2. Ask whether the event changes an active assumption, an assigned obligation or the validity of an in-progress action. Routine progress stays in the relevant bay and Log.
3. If another party owns the decision, show the owner and pending response. Interrupt this seat only for a specific obligation or meaningful consequence it must know.
4. When a local judgment is needed, identify the consequence of waiting, the deadline source and any already active response. Queue by unresolved consequence, then credible deadline. Explain priority when a later deadline appears first.
5. If the operator is occupied, surface the new item in a stable notice. When an old option becomes invalid, block that option with a reason immediately. Preserve text, selection and the prior view. Urgency never silently rebinds a shortcut.
6. Coalesce repeated reports of the same change. A new hazard stage can require a fresh acknowledgement. Suppressing a duplicate revision must not hide an unresolved hazard.

The baseline uses an exercise interruption budget. Treat its numerical limits as fixture behavior. Research must determine which items warrant immediate interruption and which can be grouped. No count can justify concealing an invalid action.

## 6. Plan, communication and hazard lifecycles · D5–D8

Track these three questions separately. “Current” can refer to three different states.

| Question | Possible progression | Important exception |
|---|---|---|
| What plan governs? | Prepared basis → proposal → operator selection → local authorization → in force → superseded | Rejecting or timing out a revision leaves the prior commitment visible. New evidence may still challenge its validity. |
| What did a recipient do? | Draft → submitted → receipt recorded → accepted or declined for action → issuance or completion if reported | Some channels never report every step. Show only what is evidenced. A missing receipt stays unknown. |
| What do we know about a hazard? | Projected → estimate revised → estimate time elapsed → field condition reported → confirmed or corrected | A report can arrive earlier. Acknowledgement is a separate record of awareness. Elapsed time cannot establish a closure. |

**Decision outcomes.** Choosing B before authorization edits the proposal. Choosing a different route after a commitment creates a draft. Rejection records a deliberate response. Holding records a deliberate delay with its owner and next check. Silence becomes expiry only when its defined window closes. An expiry follows the authored consequence for that item. Do not assume every unanswered item escalates.

**A receipt belongs to a packet.** A late v1 receipt arriving after v2 goes into the v1 record. A v2 draft cannot inherit it. A request can be submitted while local actions are pending. If delivery is uncertain, inspect the existing request before allowing another submission. Where reconciliation is unavailable, identify the communication owner.

**Time and history.** Retain the observed time, time received, time shown if available, procedure reference, recommendation when offered, each choice, decision actor, reason if supplied, version, actual acknowledgements, and later corrections. Keep scheduled future events separate. Display “Unknown” when evidence is missing. Review defaults to knowledge available then. Hindsight adds a clearly labelled later interpretation. A new rehearsal branch retains its own record and never borrows future acknowledgements.

**Handoff brief.** Capture the incident and time, effective version, pending proposal, last verified observation, unresolved discrepancy, owner and due time of each obligation, delivery gaps and next verification. A private draft stays with its author unless deliberately shared. Return to a fresh run clears incident-specific state. Resume restores the same run.

## 7. Failure and recovery expectations

| Condition | Operator should learn | Recovery and record |
|---|---|---|
| TALON unavailable | Which observations, procedural references and manual controls still work | Retain the active plan and logs, identify unavailable functions, reconcile on return |
| One source lost | Last valid time, affected conclusion and alternate evidence | Mark dependent estimates as limited, request verification, preserve the gap |
| Sources conflict | Both observations, authors, times and the contested claim | Keep both. Record the basis of any resolution and what remains unresolved |
| Reply arrives after context change | Which older question it addressed | Keep it with that item if appropriate. Never change the current selection or apply a stale tool action |
| No viable route can be supported | Which assumptions failed and what remains uncertain | Offer review by the responsible party. Do not force a choice between unsupported alternatives |
| Decision expires mid-entry | Which action closed, why and who now owns the issue | Preserve the unsent note read-only. A new decision requires a separate review |
| Permission changes or another seat acts | Who changed the status and which operation is no longer valid | Stop the obsolete submission, retain the draft and offer the current version |
| Transmission status unknown | Last confirmed event, intended recipient and missing outcome | Show a reconciliation task and avoid claiming success or failure |

The final three concerns include future shared-system behavior. No multi-user implementation is presumed.

## 8. Questions before accepting Phase 5

- What may this seat actually authorize, what can it only request and who owns a declined request?
- What is the approved basis of standing work, and how should an operator inspect a revoked or expired procedure?
- What kinds of unresolved evidence would block a specific action? Which still allow a properly labelled report?
- Which records prove receipt, acceptance, issuance or completion for each channel?
- Which exceptions deserve an interruption when the operator is already responsible for another incident?

Carry unresolved answers into [Phase 6](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) as visible unknowns. Do not convert them into invented policy.
