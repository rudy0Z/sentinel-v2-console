# Sentinel · Prepared plans and the operator workspace

**Design review draft · 15 December 2026 · Documentation only**

Read the [17 December design review and recommended decisions](SENTINEL-PHASES-5-6-REVIEW.md) alongside this proposal. Implementation remains pending.

### Final planning layer · TALON attention and motion

- [When TALON acts and interrupts](SENTINEL-TALON-ATTENTION.md) separates permission from urgency and maps all 20 existing decision items to the proposed presentation.
- [UI, motion and sound](SENTINEL-TALON-UI-MOTION.md) defines the right capsule, competing states, cue timing, reduced motion, recovery and checks M01–M08.

**Ready for a bounded prototype once authorized.** Start with Review → live report → coverage decision → dispatch evidence update → return. Include a lost-source branch. Then compare the same corrected forecast under different effective assignments. Keep the original exercises intact as the baseline.

### Follow-up study · Operator authority and the first 90 seconds

1. [Who gets to make which decision?](SENTINEL-OPERATOR-AUTHORITY.md) maps operational precedents, permissions, handoffs and TALON's limits.
2. [The first 90 seconds](SENTINEL-FIRST-90-SECONDS.md) walks the interruption, aircraft coverage and dispatch decisions through seven possible outcomes.
3. [Implementation and acceptance criteria](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md) identifies the records, dependencies and 14 future checks.

The follow-up proposes a separate study in which the coordinator requests coverage and submits proposals for review. Its main dispatch example uses an existing incident. The original scenarios and examples below remain the baseline. No study results or implementation approval are implied.

At 03:47 an operator is reviewing an earlier report when a new heat signature appears. A drone is already checking it. The operator needs to know what triggered the check, whether anyone has confirmed a fire, and whether to contact county dispatch now. If they leave the earlier report, they need a way back.

That is the opening scene for this design. The later evacuation proposal tests a harder question. Can the operator spot when the assumptions behind an approved plan have stopped holding?

## Read this set

| Document | Question it answers | Intended use |
|---|---|---|
| [Phase 5 · Operating model](SENTINEL-PHASE-5-OPERATING-MODEL.md) | What can TALON know, do, prepare and request? | Review the role, policy assumptions, ownership and incident lifecycle. |
| [Phase 6 · Information architecture](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) | What should the operator see, where and when? | Review the workspace, disclosure, controls, language and recovery. |
| [Scenario and decision atlas](SENTINEL-PHASES-5-6-SCENARIOS.md) | How does each choice change the next moment? | Walk the five exercises, including all 20 authored decision items and 45 options. |
| [Evaluation and case study](SENTINEL-PHASES-5-6-EVALUATION.md) | Would these changes help a trained operator? | Compare alternatives, run a paper walkthrough and decide what can be claimed. |

For a 10-minute review, start with the two worked scenes below, then read the **S-05** section of the atlas and the **decision register** at the end of this page.

## Status and scope

- **Baseline** describes the [original FlytBase brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md), the five exercise fixtures and [Pass 4 implementation](ANTIGRAVITY-PASS4-IMPLEMENTATION.md). [Pass 4 verification](ANTIGRAVITY-PASS4-VERIFICATION.md) records automated results. No human performance finding follows from those results.
- **Proposed** describes the design in these documents unless a passage explicitly says otherwise. Sample interface text, role delegation and exceptional conditions illustrate design choices. No implementation or acceptance is implied.
- **Needs validation** covers jurisdiction, role permissions, operational terminology, alert priorities, timing, trust and usability. This is a fictional training exercise. No page here grants operational authority or defines a field procedure.

Design one experienced operator's seat in a shared organization. The visible participants are other people or systems with responsibilities, receipts and unresolved work. Separate workstations, a supervisory AI, live flight control, real dispatch integration, agency policy authoring and public communications infrastructure remain outside this project.

## Two principles that tie both phases together

1. **Preserve spatial memory.** Keep controls and the operator's work in place. Update the evidence where it belongs. Interrupt only when an unresolved consequence warrants attention.
2. **Start from the prepared plan.** Show what still applies, what has changed, what remains unknown and who can act. An equally legitimate outcome is that a new report requires no new decision.

The first principle extends the [existing interaction architecture](../docs/TALON-INTERACTION-ARCHITECTURE.md). The second makes preparedness visible in ordinary use.

## Scene 1 · An earlier review is interrupted

| Moment | Phase 5 · What has happened | Phase 6 · What the operator experiences |
|---|---|---|
| Before detection | An operator is reviewing a previous exercise. A current watch is also assigned. | Review has its own time and subject. A saved return position includes selection, note and playhead. |
| New report | A caller reports heat. A mast provides a separate reading. Neither establishes a confirmed fire. | “Live · Trancas ridge · Heat reported” appears with **View live**. The map, keyboard target and review playhead stay put. |
| Live selected | The exercise records a standing verification task. | FT-01 and its assignment appear beside the reported location. “Verification underway” has an inspectable basis. The operator can return to the earlier record. |
| T+01:18 | The exercise supplies a second observation. Extent and rate of spread remain unknown. | “Request initial assessment?” shows evidence, county recipient and the alternative to continue verification. A request has a visible pending state. |
| T+01:30 | Measure what the operator understood and did. | A defensible wait with a follow-up is distinguishable from missing the decision. No later event counts as success in this window. |

**Clock convention.** Here T+01:18 means 78 seconds after detection. In the atlas, fixture time is explicitly in decimal minutes. In the later scene, times are written as hours and minutes. The exercise's hold can pause simulated time. For evaluation, record elapsed participant time separately.

The brief calls for a 90-second response. Its illustrated sequence continues beyond that point. This study proposes **initial coordination judgment within 90 seconds**, measured from report arrival, as the first milestone. Full field coordination, a confirmed fire and public issuance are distinct outcomes. In S-05 the authored confirmation arrives at 120 seconds and P-1 at six minutes. Do not move either event earlier to make the story work.

## Scene 2 · Same observation, different consequences

At 1 h 29 min the exercise receives an FT-02 infrared observation. The model moves the projected road impact from 2 h 09 min to 1 h 55 min after detection. A field closure remains unconfirmed.

| Plan before the update | TALON's judgment | Visible result |
|---|---|---|
| A is in force | The upper-canyon assignment depends on the affected segment. A proposal becomes available at 1 h 30 min. | “Road impact projected 14 min earlier.” Show A in force, a proposed split, which households are affected, and **Compare changes**. |
| B split is in force | The upper canyon already has the proposed assignment. A lower-canyon dependency remains. | Same evidence and revised time. Show the remaining exposure. Suppress the duplicate proposal. Keep any independently required acknowledgement. |
| No plan was authorized | There is no active plan to revise. | “No plan in force.” Surface the outstanding hazard and its owner. Do not call it v2 or imply an earlier order. |
| A handoff or field report is overdue | The model can update while a human report is missing. | Show the last observation, who was asked and what remains unverified. Keep the previous decision visible. |

The first two rows are the central design comparison. The last two are exception cases for review. A persistent change marker can coexist with an uninterrupted draft. The marker never changes the meaning of the operator's next keystroke.

## Phase 5 → Phase 6 crosswalk

Use the same row IDs across both documents and the evaluation. Each row is a design commitment to discuss.

| ID | Operating question | Primary surface | What must survive | Exercise |
|---|---|---|---|---|
| D1 | What is already prepared? | Watch summary and relevant deck bay | Prepared plan, applicability and owner | S-01 |
| D2 | Is this report verified? | Feed, source details and map location | Different evidence sources and capture times | S-02, S-04, S-05 |
| D3 | What is TALON already doing? | Activity behind the middle dots | Basis, owner, progress and missing coverage | S-02, S-05 |
| D4 | What needs my judgment? | One focused decision and waiting list | Stable action binding, deadlines and draft | S-03, S-05 |
| D5 | What differs from the plan? | Inline comparison and linked map segment | Original recommendation, selection, in-force version | S-05 |
| D6 | Who owns the next step? | Communications and named receipt | Recipient, version, outstanding outcome | S-03, S-05 |
| D7 | What can no longer be trusted? | Affected datum and bounded notice | Last known evidence and alternative way to verify | S-04, S-05 |
| D8 | What was known then? | Log, Summary, Review and export | Original decision and subsequent corrections | All five |

## Decision register

| Decision proposed | Alternative considered | Cost of the proposal | Evidence that would change it |
|---|---|---|---|
| One operator coordinates within assigned permissions | Design every agency console | Some partner work is represented only by status | Participants cannot identify the next owner even with named acknowledgements. |
| Surface deviations from a prepared plan first | Show the full plan on every update | An important unchanged assumption may be overlooked | Operators repeatedly miss the dependency when the unchanged section is collapsed. Keep that dependency in the first view. |
| Keep a single 400 px workspace as the starting point | Permanent dual view | Comparing two independent sources may take an extra action | Observed repeated switching and recall errors justify a deliberate pinned comparison. |
| Give TALON one voice with inspectable specialist evidence | Separate agent conversations | Contributors are less visible until inspected | Users attribute field reports to TALON or cannot locate the basis of a correction. |
| Give the decision controls priority over suggested prompts | Keep the composer fully expanded | A free-form question takes one additional action | Frequent manual questions are missed or the composer becomes hard to recover. |
| Test a trained operator's first 90 seconds separately | Open the case study with the dramatic P-1 screen | Less immediate visual spectacle | The audience cannot understand the problem without one orientation frame. Add that frame outside the console. |

## What to review before implementation

1. Agree on the operator's assumed authority, especially the meaning of P-1 authorization and P-2 commitment.
2. Walk a normal case, a false positive, a no-answer case and both versions of the corrected forecast.
3. Check that every proposed label has a supporting event, source or explicit unavailable state.
4. Evaluate the first-view information and return paths in Phase 6 at the intended workstation size.
5. Record open objections and choose the smallest next design study. This set authorizes no application changes.

Later work can establish final type, color, iconography, capsule geometry, motion timing and pixel polish. The behavioral meanings are defined here so those visual decisions can be judged against a task.
