# Sentinel · What to implement after the design review

**Proposed work only · 17 December 2026 · No approval to change the app**

[Operator authority](SENTINEL-OPERATOR-AUTHORITY.md) defines who can act. [First 90 seconds](SENTINEL-FIRST-90-SECONDS.md) defines the interaction. This handoff connects both to the [current scenario atlas](SENTINEL-PHASES-5-6-SCENARIOS.md) and [evaluation plan](SENTINEL-PHASES-5-6-EVALUATION.md). No tests in this document have been run.

## 1 · Which design governs which exercise?

Preserve the existing five exercises and their 20 decision items and 45 options as the comparison baseline. Create a **separately identified study** derived from S-05 when implementation is approved. New branches need their own inventory. Do not silently count them as tested by the existing ledger.

| Open decision in the review | Recommendation for the study | Original behavior to preserve as a comparison |
|---|---|---|
| Who can authorize? | Coordinator submits evidence and requests. Partner decisions need independent events. | Scripted local delegation for P-1 and P-2. |
| What should happen first? | Interrupt the previous review, supervise FT-01 and decide how to cover missing information. Check dispatch in parallel. | The existing scripted interruption and 78-second assessment. |
| What establishes success? | Record correct understanding, coverage decision, actual mission outcome and communications separately at 90 s. | The brief's additional-aircraft launch ambition remains visible as a distinct goal. |
| Which source decides? | Permission comes from an assignment and policy record. Observations, partner responses and telemetry have separate sources. | Current static statements are exercise inputs only. |
| What is fixed visually? | Right capsule and mic, stable map, five deck bays, 400 px starting width, one contextual workspace. | No new permanent panes, specialist chat windows, role switcher or AI takeover of focus. |

If an earlier proposal conflicts with these recommendations, keep the distinction explicit. In the new study, Phase 6 scene B's “Request a county assessment” requires an appropriate dispatch state. Scene C's “Authorize” belongs only to delegated local action. The earlier A/B examples apply to **effective assignments**. A selected, submitted or received version is insufficient.

## 2 · Required records

Use deterministic exercise data. A live AI, flight controller, dispatch integration, voice service or additional operator console is outside this study.

| Record | Minimum data | If unavailable |
|---|---|---|
| Assignment and authority | Person, role, organization, scope, verb, allowed recipient, start and end, rule version, last verification, permitted fallback | Restrict the affected action with a reason. Keep supported alternatives accessible. |
| Observation | Incident, source and original source if forwarded, observed time, received time, location precision, modality, reliability limits, corrections | Show missing or stale evidence. No substitution of an estimate for an observation. |
| Coverage | Objective, area, observation needed, prior assignment, displaced work, candidate source, actual owner, latest usable view and its age | Unknown coverage is distinct from confirmed absence. |
| Mission | Request ID, objective, responsible aviation team, proposed and assigned resource, decision, actual aircraft status and latest evidence | Keep request, flight state and usable imagery independent. |
| Dispatch link | Source call, candidate IDs, verified incident, basis, destination, last synchronization, prior packet | Allow manual verification. Do not infer a new incident from a failed lookup. |
| Communication | One immutable packet ID per revision, sender, destination, incident, attachments, version, submission state, receipt, decision and related correction | Distinguish unsent, outcome unknown and received. A receipt resolves only its own packet. |
| Action and follow-up | Subject, authorized verb, effect, owner, dependency, due basis, next check, escalation rule and original decision | Never invent a deadline, contact or escalation. |
| Session and history | Exercise/run ID, source time, receipt time, operator action time, effective time, superseded record, live head, review cursor and saved work | Historical views reconstruct only facts available then. A later correction remains discoverable. |

Each visible claim needs a source, subject and time. Display a short reason inline for unavailable actions. Keep full rule details one inspection away. A stale location may block automatic linkage while another source still supports reporting. Set freshness criteria per source in the exercise. No arbitrary universal timeout.

## 3 · Independent event sequences

These are possible records. An external event may arrive first. Never synthesize missing milestones just to complete an ordered sequence.

| Subject | Typical sequence | Branches the study must preserve |
|---|---|---|
| Coverage request | Draft → submitted → received → accepted → assigned | Declined, substitution, withdrawal requested, withdrawn, overdue, lost connection. A withdrawal can race with acceptance. |
| Aircraft | Docked or on prior task → retasked or airborne → on scene → usable observation | Unavailable, diverted, stale link, lost view, return, reassignment. “On scene” is insufficient evidence of usable imagery. |
| Evidence packet | Draft → sent → received | Unknown outcome, delivery failed, duplicate, correction, receipt from a different recipient. |
| Plan | Draft → submitted → command decision → effective version | Changes requested, denied, expired, approved for a later time, scope amended, withdrawn. Preserve the previous effective version until separately changed. |
| Public communication | Authorized message version → issuance reported per channel → delivery evidence if available | Partial channel failure, old wording still live, no delivery data, corrected issuance. |
| Operator work | Unseen → opened → choice recorded → follow-up due → resolved | Deliberate wait, unanswered, transferred, declined handoff, reopened after material change. An acknowledgement cannot substitute for a choice. |

**Commit rule.** At activation recheck the exact incident, assignment, message version, target and material assumptions. Reject a stale action without discarding the draft. Use one stable request identifier across a retry of the same submission. Keep a visible outcome when display focus moves. Replacing a target, objective or attachment requires a newly reviewed version. Do not silently replay any consequential action after reconnect.

**Attention rule.** The pill counts unresolved decisions for this seat. An external response pending without immediate operator work belongs in Activity and its deck bay. It becomes an operator item when an actual follow-up is due. An urgent item cannot appear twice in the count. If the operator is typing or transmitting, announce the changed condition without rebinding keys or moving the microphone destination.

## 4 · Where the current implementation could contradict the new design

| Existing evidence | Required change in the future study |
|---|---|
| [S-05 detection and standing task](../tools/encinal-scenario.mjs#L603), [aircraft state](../tools/encinal-scenario.mjs#L496) | A unit changes at detection and the narrative follows at +3 s. Establish a single mission identity. Distinguish task start from notice arrival. Separate early human interpretation from independent confirmation. Remove the claim that waiting costs nothing. |
| [Automatic preemption](../commandConsole.ts#L520) and [record boot](../commandConsole.ts#L3998) | Provide deliberate View live, a persistent unanswered state, independent live and historical time, preserved map and drafts, and explicit return. A simulated pause must remain visible. |
| [Playback hold](../commandConsole.ts#L1927) and [triage](../tools/encinal-scenario.mjs#L603) | Keep teaching holds in the original scenario. Use a separate continuous, real-time study clock with no forced decision freeze. Log actual timing interruptions. |
| [FT-02 fixed launch](../tools/encinal-scenario.mjs#L507) and [standing launch note](../tools/encinal-scenario.mjs#L619) | One mission determines status, track, feed, dock label and log. Remove duplicate departure when an early branch is active. A different later assignment needs its own basis. |
| [Forecast observation and revision](../tools/encinal-scenario.mjs#L689) | If FT-02 never supplied the infrared observation, suppress the dependent correction or provide a separately identified plausible source. Do not reuse the old forecast as a measured observation. Apply the same rule to FT-02 perimeter, battery handoff and map layers. |
| [Local authorization effects](../tools/encinal-scenario.mjs#L645), [player timing](../scenarioPlayer.ts#L1091) and [TALON issuance](../talon.ts#L663) | A request must never fire the old authorization chain. Derive plan, field movement, receipts, issuance, progress, revisions, history and export from the corresponding events. Apply this separation to S-03 P-2 if expanded later. |
| [Phase 6 shared interaction rules](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) | All entry paths share the same decision and permissions. Conversation, voice, keyboard, map selection, deck, Summary and replay cannot bypass an unavailable action. |

**Scope control.** First build a self-contained opening ending at a labeled checkpoint with pending work visible. Only connect it to the rest of S-05 after reconciling the downstream dependencies above. If FT-02 is unavailable, a later demonstration that depends on its observation must use a separate, clearly identified exercise state.

## 5 · Sequence and acceptance

1. **Paper study.** Draw the interrupted review, the coverage choice, the existing-incident update and the same screen without an aircraft. Add the effective-A versus pending-B pair. Check comprehension before styling.
2. **Permission and outcome records.** Specify the few allowed actions, recipient identities, sample evidence and partner responses for this exercise. Review the table below before coding.
3. **Opening interaction.** Connect the map, right panel, capsule, deck, clock and return behavior to one incident record. Keep the manual path available even when TALON is unavailable.
4. **Later consequences.** Reconcile the downstream flight, forecast, P-1 and public message branches. Keep the original data and variant results distinguishable.
5. **Evaluation.** Compare the same evidence with and without TALON's assistance. Check behavior first, then readability and motion at 2560 × 1440 and 1920 × 1080. Use 4K to review presentation and viewing distance.

| Check | Set up and action | Expected evidence |
|---|---|---|
| A01 | Alert arrives during a private historical note. Ignore it for 90 s. | Original focus and note intact. Live subject ages independently. No false acknowledgement. |
| A02 | Open Live, inspect the aircraft, return to the note and reopen Live. | Exact prior work restored. Current head and changes since leaving are visible. |
| A03 | Assignment expires while Send is focused. Try click, Enter and voice. | No transmission, stable target, reason and contact visible. Draft retained. |
| A04 | Request the far-slope view twice, then lose the connection. | One request identity, unknown status and recovery path. No invented aircraft motion. |
| A05 | Aviation accepts but no image arrives. Later an alternative source covers the area. | Acceptance, flight and view remain distinct. Second request suppressed when coverage is actually satisfied. |
| A06 | Aviation declines, or FT-01 loses its link. | Scope of missing evidence, last valid frame and alternative source visible. Reporting remains possible. |
| A07 | Present two plausible CAD matches, then a corrected incident reference. | No silent merge. Operator can check and re-review the corrected destination. |
| A08 | Linked incident already has the same packet. Repeat with a new infrared observation. | Existing receipt shown first. Only the new evidence is proposed next. |
| A09 | Second observation arrives during the coverage choice or voice contact. | No action substitution, focus theft, destination change or duplicate badge. |
| A10 | Submit B while A is active. Inject the corrected forecast and a late A receipt. | A exposure stays visible. Update the pending B request without duplicate approval. Late receipt stays with A. |
| A11 | Activate B while public wording still references A. | Show the discrepancy and responsible owner. Suppress an identical route proposal. |
| A12 | Run without FT-02 through the later exercise. | No phantom launch, new coverage, handoff, observation or unsupported dependent forecast in any surface. |
| A13 | Disable TALON during an open request. | Original evidence, recipient, pending work, manual contact and history remain accessible. |
| A14 | Review and export after a correction and a handoff. | Reconstruct what was known at each decision. No live actions, hindsight leakage or private draft disclosure. |

## 6 · Evidence to collect later

Measure report arrival → operator awareness, prompt visible → choice, request → partner decision, decision → actual deployment, deployment → useful coverage and update sent → matched receipt separately. Record unknown and incomplete outcomes. Keep human reading time distinct from simulated partner latency. Report who participated, whether they were trained practitioners, exercise speed, holds, interruptions and any missing data.

Use matched tasks and counterbalance the order. Ask the person to explain what stopped, what remains uncovered, who owns the next step and what their last action actually did. Record duplicate requests, mistaken confidence, missed alerts, incorrect recipients and successful recovery. If anyone mistakes a request for a launch, a predicted condition for a field observation or a draft for an issued order, fix the interaction before making a speed claim.

**Decision for the portfolio.** Show one example where TALON helped the operator act and one where it correctly withheld a redundant suggestion. Include a human correction of a plausible TALON error. Describe these as designed behaviors until observed with participants.
