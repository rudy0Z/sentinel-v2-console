# TALON • Who controls the workspace?

**Case-study decision 01** · 13 December 2026 · Designer-endorsed principle, proposed interactions, awaiting validation

[Open the interactive identity study](TALON-PRESENCE.html) · [Original brief](brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md) · [Measured baseline](../design-plans/SENTINEL-PRECISION-AUDIT.md) · [Decision ledger](../design-plans/SENTINEL-JOURNEY-DECISIONS.md)

## The decision to remember

> **Keep the operator’s spatial memory intact. Adapt what deserves attention. Interrupt only when the cost of waiting warrants it.**

I was designing for an operator already occupied when a new report arrives. A fixed dashboard makes the operator assemble the change. A workspace that constantly rearranges itself forces them to find their controls again. I chose three layers so the system can bring evidence forward while the operator keeps their place.

| Layer | What stays or changes | Example during a forecast revision |
|---|---|---|
| 1 · Permanent spatial structure | Header, map, right capsule, map controls and five deck categories retain their locations. Selection, keyboard focus and draft text belong to the operator. | The operator is writing a note about FT-01. Their cursor and view stay put. |
| 2 · Adaptive information | Update values, emphasis, related evidence and task status inside known locations. Label what changed and when. | The route estimate moves from T+2:09 to T+1:55. The route row shows −14 min, the prior value remains available, and the relevant map segment gets a linked mark. |
| 3 · Temporary intervention | Present a bounded request when someone needs to decide, verify or acknowledge. A new urgent issue may announce itself without changing the active command. | A visible warning identifies the affected route and offers “Inspect change.” The note is saved in place. If the old action is invalid, block it and explain why. |

**Trade-off.** Reserving stable locations limits how much TALON can optimize each moment. It may require one deliberate expansion to see the full history. That cost is worth testing against the risk of losing the operator’s place or silently changing a command.

**Portfolio wording.** “I let TALON change the emphasis of the workspace while the operator retained control of its layout. I tested that decision with a forecast revision arriving mid-task.” Use the second sentence only after running the test. Until then say “I designed a test around a forecast revision arriving mid-task.”

**What would change my mind?** If people miss a critical change with the pinned notice, test a stronger interruption. If people repeatedly reopen the same two views to compare evidence, test a deliberate pinned comparison. Measure the failure before adding another panel.

## What the work already tells us

At 1920 × 1080, the [earlier open-thread capture](../qa/precision/reverse-1920.png) has a 376 px decision, a 12 px seam and a 400 px thread. Their combined width is 788 px. The queue fits here. The design question is why the operator must reconcile a recommendation with a second chronological account. At the same exercise moment, the displayed 4 ac update is older than the deck’s 5.7 ac. Both can be true. The UI needs a common time basis and clear labels for historical values.

Hydrogen’s Option 1 is the best starting hypothesis. Its geometry estimates are projections. The old 1920 compact measurement and 1920 expanded capture represent different states. Evaluate the new proposal at 2560 × 1440 first, 1920 × 1080 as the product floor, and 3840 × 2160 for presentation. The [display contract](../DESIGN.md#L184) reserves smaller widths for fallback checks. Test actual display scaling separately.

### Four choices for the next exploration

1. **One right workspace by default.** Start with a 400 px column as a design experiment. Let its height follow content within the available bounds. Quiet watch can be open and shallow. Preserve the existing default and right-side capsule. Full thread remains an intentional expansion.
2. **One relevant update beneath a decision.** Use a summary such as “2 updates · FT-02 changed the estimate.” Expand on demand. Put evidence that changes the decision in the decision itself. Do not make the operator read the thread to understand the consequence.
3. **Deliberate side-by-side comparison.** Offer “Pin beside decision” on a suitable workstation. A monitor width alone never opens a second panel. If geometry changes, preserve the operator’s pinned subject and return path.
4. **Verify meaning before layout.** Stabilize scenario state, decision IDs, evidence version and alert ownership. Then test interruption, comparison, refusal and recovery. Visual polish follows the approved interaction.

## The capsule is a control, not a puzzle

| Part | Immediate read | On activation |
|---|---|---|
| Upper 36-dot mark | TALON’s state. A separate numeric badge counts unresolved obligations assigned to this operator. | Open or fold the contextual thread with the existing T behavior. A pending decision and urgent notice remain available. |
| Middle dots | Active or blocked work. The existing pips for interruption budget have a different meaning. | Open Activity in place. Show meaningful tasks, owners, elapsed time, evidence and “What happens if this stalls?” Keep the selected decision bound. Return restores prior focus. |
| Lower microphone | Muted, available or transmitting. The visible text and accessible label name the recipient. | Preserve the existing mic behavior. Show who can hear the next utterance before transmission. Keep private query and radio transmission distinct. No silent channel change. |
| Badge and priority | Count operator tasks once. A new revision supersedes an old request only when explicitly linked. | Show titles and deadlines in a reachable list. Keep the highest unresolved hazard identifiable when a lower-priority item is open. |

The number of working agents is a poor proxy for urgency. Four analyses can produce one decision. One agent can create two obligations. If activity has no impact on timing, trust, ownership or recovery, keep it in the log. Preserve the middle control’s footprint even when nothing is active so the microphone never jumps.

## A visual identity built from the terrain

**Sentinel is the instrument. TALON is the part that notices change.** Use one family of contour lines, sampled dots, selected points and precise time labels. Let the terrain carry geography, the capsule indicate attention, and one small matching mark connect a revised value to its source. Keep the existing wordmark separate from the moving status indicator.

- **Form.** Reuse the existing 36 samples. A quiet uneven ring resembles a sampled contour. A measured sweep crosses the dots during a real check. The existing triangle signals an operator decision. A broken arc plus a text label signals incomplete coverage. The exact forms are hypotheses to check at native size.
- **Color.** Neutral white or graphite marks for routine work. Keep existing route colors tied to route meaning. Use amber for an outstanding operator obligation. Reserve critical treatment for the hazard itself. Keep the badge legible in daylight. Verify by shape and text in monochrome.
- **Motion.** A work-start cue travels once and settles. Repeated motion needs new evidence of progress. Waiting on another person is still. An estimate correction emphasizes the changed number once. An error or overdue state persists in text. No endless “thinking,” synthetic progress, success celebration or personality change when wrong.
- **Typography.** Geist for the question and consequence. Geist Mono for times, measurements, version and delta. One strong numerical comparison per active question. Show units and distinguish an exercise time from a countdown.
- **Sound and access.** Use the existing alert policy. A dot animation alone never communicates a required action. Include labels, keyboard access, a static equivalent and an independently discoverable priority list. Test motion off first.

[Thinking Orbs](https://libraries.dev/orbs) inspires the idea of motion keyed to a state. Sentinel’s existing geometry and actual task transitions determine the design. The companion study uses illustrative samples, without installing a library or reading the live app.

## One voice, five accountable capabilities

The five names below are the actual scenario roles. Current exercises script their behavior. They do not establish that five independent models are running.

| Capability | Owns | What reaches the operator |
|---|---|---|
| Recon | Observations, verification, aircraft evidence | Source, capture age, discrepancy, missing view |
| Spread | Forecasts and corrections | Previous estimate, new estimate, reason and uncertainty |
| Egress | Zone and corridor comparison | Affected scope, selected proposal, assumptions and unresolved conditions |
| Dispatch | Resource requests and coordination | Owner, assigned resource, acceptance and outstanding need |
| Notify | Agency packets and communications | Recipient, version, channel, send state and receipt |

TALON speaks once for a related event. Keep specialist names as source labels. Human field messages retain their original author and wording. A system failure is labeled as a system event. When two sources disagree, show both with timestamps and the consequence of waiting. Do not average them into a fabricated confidence score. An operator can inspect a specialist’s evidence without starting a second conversation.

A manager coordinating specialists is one plausible implementation. A rules engine, model or sensor service can also supply a capability. The [agent orchestration guide](https://openai.github.io/openai-agents-js/guides/multi-agent/) describes the distinction between central coordination and conversational handoffs. The portfolio claim here is about what the operator sees.

## The operator journey

Scene times are from the extended exercises. The FlytBase brief’s first-response target and the later scenario clock are separate. These rows describe intended behavior, including fixes that may still be pending.

| Moment | Capsule and background work | Workspace and operator control | What persists or happens next |
|---|---|---|---|
| 01 · Take over | Quiet ring. Dispatch checks current assignments. | Concise watch summary with current area, open obligations and unresolved handoff. | Operator can resume prior work. Count only tasks they own. |
| 02 · Earlier record interrupted | Live badge appears beside the historical mode label. | “New heat report · View live.” Preserve the record position. | Returning restores the prior selection and time. No live control inside the historical record. |
| 03 · Report arrives | Recon begins checking the report. One work cue. | Mark the source on the map. Show reported, observed and unknown as separate facts. | A standing-order action has a named basis and visible status. A trigger alone never reads as confirmation. |
| 04 · Verify | Recon supplies camera and sensor observations. | Wait, confirm or dismiss. Show the consequence and remaining time for the selected item. | Waiting retains a named follow-up. Dismissal retains the original report. A later contradiction reopens with a reason. |
| 05 · Permitted activity | Recon surfaces a permit match and remaining discrepancy. | Close or continue watch. Preserve an early incorrect decision with the later correction. | No evacuation interface for an unrelated report. |
| 06 · Initial coordination | Dispatch and Notify prepare requests. | Show recipient and scope. Send, hold or defer only where the exercise allows. | Sent, accepted, assigned and completed remain separate. A held request stays distinct from silence. |
| 07 · Conflicting evidence | Recon and Spread disagree. One unresolved item. | “Two sources disagree.” Why opens the selected sources inline. Verify or proceed under the exercise’s decision rules. | A late answer attaches to the original question. A later observation cannot change what was known earlier. |
| 08 · Compare P‑1 | Egress combines current basis and two proposals. | Compare 16 vs 17 modeled minutes and 37 vs 16 homes through the hairpin. Show recommendation, selection and authorized plan separately. | Editing B updates the preview. No packet leaves on selection. Preserve queue subjects and deadlines. |
| 09 · Decide | Stable triangle and personal badge. | Authorize the named version, decline with reasons, or let the window lapse. | Show recorded choice before any external outcome. Reject, expiry and escalation have separate histories. |
| 10 · Shared response | Notify waits for a recipient. No work animation during an external wait. | Display recipient, request version and pending receipt. Hide routine acknowledgements from the foreground unless relevant. | A receipt applies only to that packet. Local authorization does not imply public issuance. |
| 11 · Coverage or clearance exception | Recon surfaces a coverage decision. Egress identifies stalled clearance. | Preserve the active task. Name the second obligation and deadline. Operator can inspect and return. | Do not infer coverage from a handoff request or physical clearance from notification. |
| 12 · Forecast corrected | One brief cue marks −14 min. Spread cites FT-02. | Show T+2:09 → T+1:55, observation age and unconfirmed road status. A pending note stays intact. | Keep the earlier estimate available as superseded. Revalidate dependencies before accepting an older action. |
| 13 · Revision | Egress proposes the changed scope. | Compare approved A with proposed B. Approve, decline or let the draft expire. If B is already current, explain the actual remaining change. | Declining retains A as approved. Availability remains a separate question. Expiry closes the draft. |
| 14 · Forecast time reached | A new unresolved hazard is distinguishable from the earlier forecast. | Acknowledgement records awareness only. A field observation gets its own evidence state. | A previously seen forecast cannot suppress this change. Review cannot clear it. |
| 15 · Release and handover | Dispatch and Recon summarize open work. | Present the last decision, unverified conditions, recipients and owner. Incoming operator accepts or returns the handoff. | Outgoing ownership remains explicit until accepted. Transfer is recorded. |
| 16 · Review | Historical marker and separate live count. | Reconstruct what was known at the selected time. Later evidence is an explicit comparison. | No executable shortcuts. Resume Live restores the current version and unresolved work. |

### Variants outside the main story

S-01 ends with the readiness choice. S-02 includes release or continued observation. S-03 separates county notification from resource commitment and Monitor. S-04 tests the corrected interpretation of a permitted burn. S-05 adds escalation, route comparison, communication, revision and loss of coverage. The supervisor re-raise is visible as delegated work. Its answers never become operator shortcuts. See the [full 45-option map](../design-plans/SENTINEL-JOURNEY-DECISIONS.md) for individual branches.

## Who controls what when events collide?

| Trigger | TALON may | Operator retains |
|---|---|---|
| New evidence | Update the linked value, mark the difference and offer a view | Camera, selection, scroll, input and pinned comparison |
| Material change during approval | Mark the pending version outdated. Disable an invalid action with an explanation. | Draft, original evidence and explicit review of the replacement |
| Incoming urgent work | Announce and pin the hazard. Preserve a stable keyboard target. | Deliberate switch and return. Finishing a keystroke never transfers authority. |
| Numbers while typing, in Log or in Review | Respect text entry or inspection mode. | Only an explicitly focused, visible, current live decision can consume an option shortcut. |
| Several tasks due | Show consequence, remaining time and owner. Preserve the order of visible controls while interacting. | Choose the next task. A proposed priority change is announced with a reason. |
| Lost model or sensor input | Name the unavailable capability, last verified time, dependent claims and available fallback. | Access to raw evidence, manual actions allowed by role and record. No fabricated zero or silent success. |
| Another operator changes the same proposal | Identify actor, changed version and difference. Reject a stale submission. | Reconcile the change or save a separate draft. Never silently substitute a new plan. |

## One seat in a shared incident

Keep one role in scope. Show a second person through ownership, a versioned receipt and one handoff. A future system could give each operator a private assistant view. A coordination service can flag conflicting requests, reroute work and summarize the common record. Keep permissions, version checks, accepted events and authoritative ownership in shared services that remain inspectable if a model is unavailable.

**Personal** — camera, private questions, unsent notes, saved views and reading position.  
**Shared** — attributable observations, approved versions, assignments, published updates, acknowledgements and explicit handoffs.  
**Role restricted** — control transfer, authorization and issuing agency actions. Define these with the operating organization.

A different operator receiving a packet should see its new version. They should not inherit the first person’s camera or private draft. A future case study can explore contention and shift transfer across two seats. The present project needs only enough evidence to show where the first operator’s responsibility ends.

## How to show the decision in a portfolio

Use three real frames and one counterexample. Show the original dual panel, the revised forecast arriving during typing, and the same note intact after inspecting it. The counterexample is rejecting the revision while the prior route remains approved and its condition stays uncertain. Label proposed screens and simulated behavior. Keep results separate from intentions.

**Test prompt.** “You’re writing a handover note. Something changes. Tell the next operator what changed, what is still approved, what remains unknown and who owns the next step. Then finish the note.”

Compare the same task with the original two panels and the proposed workspace using equivalent scenarios in alternate order. Capture correct readback, missed changes, unintended actions, time to resume, lost text and extra panel openings. Test the badge without animation, an unavailable feed and a delayed reply. Record observed mistakes, including confident wrong answers. Share no claim of measured improvement until participants have actually performed the task.
