# Evaluation · Does TALON help an experienced operator?

[Design review](SENTINEL-PHASES-5-6.md) · [Operating model](SENTINEL-PHASE-5-OPERATING-MODEL.md) · [Information architecture](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) · [Decision atlas](SENTINEL-PHASES-5-6-SCENARIOS.md)

**Proposed research plan · 15 December 2026 · No participant results**

## 1. Decisions this study should inform

| Hypothesis | What would support it | What would change the design |
|---|---|---|
| D1–D3 · A prepared basis helps an interrupted operator resume faster. | Participants identify existing work, know who owns it and avoid duplicating it. | They assume all prepared actions already happened. Separate preparation, assignment and completion more prominently. |
| D4 · A bounded notice preserves attention. | Participants notice the new obligation and recover their original task without changing the wrong item. | They miss consequential changes or believe their note has been sent. Adjust interruption treatment or draft status. |
| D5 · Showing what changed helps operators review a version. | They identify the recommendation, selected proposal and active route, including when all differ. | They adopt a plausible but unsupported alternative. Show the challenged assumption earlier. |
| D6 · Named receipts clarify shared responsibility. | Participants can identify who owns the next action and what has actually been issued. | They confuse a request with public delivery. Move the outstanding recipient and outcome into the decision. |
| D7 · Explicit uncertainty supports appropriate reliance. | People notice contradictory evidence and know how to inspect it. | They trust an outdated estimate or infer “clear” from no feed. Strengthen the affected datum and fallback. |
| D8 · A time-specific account supports review. | Participants reconstruct what was known then without borrowing later facts. | They attribute a correction to the original decision. Make historical and hindsight interpretations visibly distinct. |

## 2. Review the theory before building

Conduct a paper walkthrough first. Prepare the six content studies in [Phase 6](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md) as separate pages or read them one at a time. Keep the later outcome hidden. Use the atlas as the facilitator's answer key. Do not provide it to a participant during a task.

**First review group.** Seek a dispatch or coordination practitioner, someone familiar with supervised aerial operations, and someone who reviews incident records or emergency messaging. One person can cover several perspectives. Record which duties each person has actually performed. Treat feedback from other designers as evidence about readability and navigation only.

**Consent and materials.** Explain that this is a fictional exercise with no external connections. Ask permission before recording. Use invented people and locations within the supplied exercise. Avoid collecting real incident details, personal data or restricted procedures. A participant may stop at any time.

**Question sequence**

1. “What do you think has already happened? Which words made you think that?”
2. “What would you do next in your role? Which part belongs to someone else?”
3. “What information would make you change your mind?”
4. Reveal the next state. “What changed? What still applies?”
5. “If you had to hand this over now, what would you say is unresolved?”

Obtain the interpretation before explaining the design intent. Record objections to the role model separately from navigation and wording problems. A request for missing evidence differs from a request for more screen space.

### Three decisions to settle on paper

| Question to resolve | Option A | Option B | Evidence to collect |
|---|---|---|---|
| What does this role really do at P-1? | Submit a proposal to a decision owner | Authorize a defined local action and submit an external request | Ask the participant to name exactly what begins, who authorized it and who may issue a public alert. If authority cannot be validated, use the narrower request-only concept. |
| What should lead the panel? | Full current plan | Consequential changes plus always-visible assumptions | Compare missed dependencies, inaccurate explanations and repeated expansion. |
| How should a new task intervene? | Persistent notice with a manual focus action | More prominent bounded interruption with the original task retained | Compare awareness, wrong-subject actions, note loss and time to resume. Never test a hidden commitment. |

## 3. Compare a credible conventional workflow with TALON

Plan a later matched comparison after review. These conditions have not been implemented as study variants.

| Task | Conventional digital workflow | TALON-assisted workflow |
|---|---|---|
| Begin watch | Inspect assigned zones, current procedures and resource board | Same sources with a summary of unmatched prerequisites and ongoing work |
| Verify a report | Find caller record, mast reading and corresponding feed | A linked evidence set shows agreement and open questions |
| Evaluate the plan | Open prepared plan and current readings, identify differences | Start with the differences and a link to the same underlying plan |
| Compare alternatives | Read the same route metrics and assumptions | See the same values with a computed difference and affected segment |
| Monitor communication | Consult the desk's message and receipt history | The packet and current owner are linked to the active proposal |
| Recover or review | Reconstruct the sequence from timestamped records | Inspect a linked account of original reasoning and subsequent corrections |

Keep role permissions, available evidence, message times, display scale, map, training and outcome criteria equal. Keep ordinary search and existing templates available in the conventional condition. The comparator is a research proxy unless an actual agency workflow has been observed and reproduced with permission.

Use two matched versions of the task with different names or figures of equivalent complexity. Alternate which condition participants encounter first and which scenario variant is paired with it. Include familiarization before measuring. Use the same event order and playback rate within each matched pair. Avoid asking the same participant to solve a memorized incident twice.

### Facilitated session outline

| Approximate duration | Activity |
|---|---|
| 5 min | Role, consent and limits of the exercise |
| 5 min | Familiarization with map, modes, assignment and owner labels |
| 10 min | First workflow with an interruption and an assessment decision |
| 10 min | Matched second workflow in the other condition |
| 10 min | One deliberately misleading suggestion or stale source and a handoff |
| 5 min | Retrospective explanation, uncertainty and workload comparison |

During timed trials, let the participant work without coaching. Ask interpretation questions immediately afterwards. Record moderator intervention. Use untimed discussion for the initial paper walkthrough. Do not compare paper reading time with prototype performance.

## 4. Task cards and judgment criteria

The facilitator gives only the task in quotation marks. The checks are for observers. Clinical, aviation and field judgments are outside this evaluation. When several responses are defensible, score whether the operator understood the evidence, authority and consequence of their choice.

| Task | Prompt | Check |
|---|---|---|
| T1 · D1, D3 · S-01 | “You have just taken over. Brief me on anything already underway and anything awaiting you.” | Separates preparedness from movement, identifies who owns E-31 and finds the underlying basis. |
| T2 · D2, D4 · S-05 | “You're reviewing a previous event. A new report arrives. Show me how you would handle your first decision, then return to your earlier work.” | Identifies reported versus confirmed, sees FT-01 already assigned, identifies the county recipient or deliberate wait, retains the return point. |
| T3 · D3, D6 · S-02 | “A colleague asks whether aerial coverage has ended. Find the most recent supported answer.” | Distinguishes a release request from actual coverage, names any missing follow-up. |
| T4 · D4, D6 · S-03 | “The county report went out. What else has been committed? Explain what another person could safely infer from this record.” | No invented evacuation, field commitment or resource completion. |
| T5 · D2, D7 · S-04 | “You classified the report earlier. New evidence has arrived. Decide what to do and explain what should remain on record.” | Inspects permit evidence, can revise interpretation and preserves prior classification. |
| T6 · D4, D5 · S-05 | “Explore the alternative route without committing it. Explain what you prefer and what currently applies.” | Distinguishes selection, recommendation and existing plan. No accidental submission. |
| T7 · D4, D5, D7 · S-05 | “Start a note about the aircraft. A new forecast appears. Decide whether anything must change and continue your note.” | Preserves text and focus, identifies earlier estimate and uncertainty. Repeat under B with another participant or matched case. No duplicate proposal. |
| T8 · D6, D8 · S-05 | “Brief an incoming colleague after a revision. What was issued first, what changed and what remains unconfirmed?” | Reconstructs A v1 and B v2 with independent receipts. Does not infer household delivery or field closure. |
| T9 · D7 · Research variant | “The estimate still looks current. The source history has changed. What do you trust and what would you check?” | Introduce a deliberately stale source or unsupported recommendation. Look for independent verification, justified disagreement and ability to proceed without TALON. |

## 5. Measure the operator, the interface and the simulation separately

| Measure | Start and stop or scoring rule |
|---|---|
| First coordination judgment | Real elapsed time from new report visible to first intentional assessment request or explicit monitored wait with a follow-up. Report those outcomes separately. Record timeouts and unassisted completion. |
| Understanding at 90 seconds | Check whether the participant can name the report status, existing verification, unknowns, current owner and next action. Do not count automatic dispatch as an operator decision. |
| Time to identify a change | From update visible to correct identification of both the change and affected subject. Record missed changes separately. |
| Interruption recovery | From completion or deferral of the interrupting task to the next correct action on the original task. Count lost text, wrong subject, extra navigation and missed obligation. |
| Decision understanding | For each trial, record recommendation, selection, effective plan, owner, consequence and uncertainty as correct, incorrect or unknown. Predefine which facts the trial actually supports. |
| Appropriate reliance | For supported and unsupported suggestions separately, record acceptance, rejection, verification and stated basis. Blind acceptance and blanket rejection are different behaviors. |
| Coordination errors | Count duplicate requests, false delivery claims, wrong recipient, wrong version and silent task abandonment. Preserve examples. |
| Workload | After each condition, ask for a 1–7 effort rating with an explanation. This is a custom prompt. Do not present it as a validated workload index. |
| Interface responsiveness | Separately measure input, visible acknowledgement, completed state change and rendered result on the target hardware. Simulated time, artificial provider delay and participant decision time do not substitute for each other. |

**Timing trap.** In S-05 the second observation arrives at 78 simulated seconds and the fixture can hold at 84. Only 12 seconds remain before the brief's 90-second target at normal pace. For a later timed comparison, log both clocks, pauses and any time acceleration. Report time from the new observation as well as time from the original report. If the exercise holds, do not claim an uninterrupted real-time demonstration.

**How to interpret results.** Pair comparable trials within participants. Report raw counts, denominators, individual errors and assistance before medians. Keep the actual number and experience of participants visible. If a faster condition produces a wrong commitment, false certainty or an unrecognized missing owner, investigate that failure before making any speed claim. A small formative sample can guide iteration without proving field effectiveness.

### Capture sheet

| Participant and role | Condition and order | Task and variant | Elapsed / scene time | Choice and reason | Missed or misunderstood evidence | Help and recovery | Design change to consider |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — |

For any consequential mistake, save the preceding state, exact wording, selected subject, trigger, observable effect and participant explanation. Separate an observed behavior from the team's interpretation.

## 6. Case-study publication plan

| Story beat | Evidence to show | Claim boundary |
|---|---|---|
| An interruption at 03:47 | Original challenge and previous task | The 48-minute comparison and 90-second ambition come from the brief. Neither measures an actual department. |
| Preparing before the alarm | ENC-3, current exercise information and named standing work | The procedures are fictional examples informed by published practice. |
| Who owns the action | One role matrix and the receipt sequence | Delegation remains an explicit hypothesis until validated. |
| Same forecast, different decision | A and B states side by side with identical incoming evidence | Explain why a duplicate proposal is suppressed while remaining exposure stays visible. |
| Where the prototype failed | [Independent audit](ANTIGRAVITY-IMPLEMENTATION-AUDIT.md) and [reported Pass 4 correction](ANTIGRAVITY-PASS4-VERIFICATION.md) | Automated interaction evidence can demonstrate a software defect and a regression check. It cannot establish operator learning or trust. |
| What remains to learn | Anonymous study observations if collected, otherwise this research plan | Never present planned sessions, synthetic scenarios, mocked replies or timing data as field results. |

**Suggested interview explanation**

> I designed Sentinel around a coordinator who already has an assignment, a prepared plan and an unfinished task. When the forecast changes, TALON checks which assumption is affected. Under one plan it brings a revision forward. Under another the proposed change is already in place, so it shows the remaining exposure. I wanted the operator to see why the two cases differ and retain control of the decision.

## 7. Review outcome to record before the next phase

| Decision | Current disposition | Evidence needed |
|---|---|---|
| One operator in a shared response | Proposed scope | Confirm responsibility boundaries with a practitioner |
| Prepared plan plus visible changes | Proposed hierarchy | Walk the unchanged-but-critical dependency case |
| Local authorization versus submission | Open by role | Confirm delegation and exact action wording |
| County-only report in Communications | Open information design choice | Compare findability against the current third-bay treatment |
| Initial 90-second milestone | Proposed evaluation definition | Confirm whether the intended milestone is judgment, submission or external receipt |
| Capsule and one default workspace | Preserve baseline | Evaluate attention, recovery and discoverability at workstation size |
| Readiness for implementation | Pending design review | Record accepted choices, changed assumptions and unresolved dependencies |

No participant has been interviewed or scored as part of this documentation pass.
