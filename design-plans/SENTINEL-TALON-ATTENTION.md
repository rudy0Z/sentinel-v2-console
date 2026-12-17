# TALON · When to act and when to interrupt

**Phase 5 decision guide · 17 December 2026 · Proposed for the study, no product changes**

[UI and motion specification](SENTINEL-TALON-UI-MOTION.md) · [Authority](SENTINEL-OPERATOR-AUTHORITY.md) · [First 90 seconds](SENTINEL-FIRST-90-SECONDS.md) · [Existing choices](SENTINEL-PHASES-5-6-SCENARIOS.md) · [Implementation handoff](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md)

> FT-01 starts a permitted verification task. TALON can record that quietly. If the same diversion removes the only useful view of another incident, the operator needs to know immediately. The aircraft action is identical. The cost of waiting changed.

## 1 · Two decisions for every event

**What may happen without another decision?** Read and reconcile authorized information, prepare a draft, carry out a specifically permitted standing task through its responsible service, or wait for a human.

**What deserves this operator's attention?** Keep a record, update a visible fact, offer a choice, or interrupt. These are independent decisions. A consequential change can demand attention even when TALON cannot recommend a safe next action.

| Situation | Work done without asking | Attention owed to this operator |
|---|---|---|
| New frame, same observation and assignment | Refresh time and preserve source | Quiet. No new badge, sound, message or animation. |
| FT-01 accepts a standing verification task | Record the mission and suspended sweep | Update Resources. If someone already depends on that sweep, surface the uncovered dependency. |
| A fresh camera covers a requested view | Match source, time and scope | Explain the alternative in the existing task. Leave a pending aircraft request intact until withdrawal is evidenced. |
| Useful second view missing, time to compare | Prepare an objective, cost and candidate | Recommend a coverage request. The operator may inspect, choose another source or defer with a next check. |
| Sole useful feed lost during a decision that relies on it | Invalidate dependent claims and retain the last observation | Interrupt with the affected choice and owner. Withhold an unsupported recommendation. |
| Partner receives a packet | Attach the receipt to the exact version | Update its row. Interrupt only if the response creates an immediate new obligation. |

**Recommendation is a claim.** A decision can be required even when the alternatives cannot be ranked. Show “Choose how to verify” with evidence on both sides. Reserve “TALON recommends” for a supported preference with a reason, cost, uncertainty and condition that would reverse the preference.

## 2 · The order of evaluation

Run these checks on a new event, material correction, source expiry, ownership change or defined follow-up. Repainting the screen is never an event.

1. **Identify the subject.** Bind the exercise run, incident, location, task or packet, version, originating source, observed time and received time. A replay event can update history only. A genuinely new live event during Review stays in the live channel.
2. **Check the evidence.** Identify duplicates, forwarded copies, conflicting locations, missing observations and stale inputs. A new timestamp alone rarely merits a cue. Loss of the last trustworthy observation can be consequential even without a new measurement.
3. **Find the dependency.** Which actual assignment, active plan, draft, outgoing message or pending choice uses this evidence? State what would go wrong if the operator continued the present task. No applicable dependency means no invented decision.
4. **Check who owns the response.** This seat may own a decision, a follow-up, a required acknowledgement or only awareness. A supervisor request is visible without becoming a personal approval. If an urgent dependency has no known owner, expose that gap and the permitted contact path.
5. **Check authority separately.** Follow the two existing execution paths in [DESIGN.md §4](../DESIGN.md). A standing action needs a valid cited rule and eligible scope. An operator action needs a current, deliberate selection and permission. An external decision is an incoming record. Model output cannot grant authority, assert execution, or select its own emergency priority.
6. **Choose the least intrusive adequate presentation** using the table below. A configured critical event retains its mandatory treatment. Uncertain evidence can warrant urgent verification while the underlying claim remains unverified.
7. **Recheck before committing.** If the selected target, authority, evidence basis or version changed materially, disable that exact action immediately, preserve the draft and explain what requires review. Never redirect the user's next click.
8. **Record the reason.** Keep what changed, who was affected, which rule applied, why a cue was given or omitted, what the operator did, and what evidence would reopen the issue. Expose a short explanation in Activity or Why.

### Presentation rules in descending priority

| Treatment | Trigger | Result | Stops when |
|---|---|---|---|
| Interrupt | A mandatory exercise alert, a live incident requiring attention during another task, an imminent invalid commitment, or a consequential loss where waiting for the next routine check risks missing the response | Persistent, named notice in the existing urgent area. One cue for the new condition. Offer an explicit action such as **Inspect loss**. | The notice is seen or addressed according to its rule. Any unresolved work or hazard remains visible. |
| Ask or recommend | A decision belongs to this operator, alternatives are available and it can wait for an intentional switch | One question, consequence, next owner and options. Give a preference only with adequate evidence. | Answer, defined expiry, accepted reassignment or explicit supersession. |
| Update in place | The operator needs the latest state but has no new decision | Change the relevant row, map feature or source label. Material changes get one local emphasis if visible. | A newer record supersedes it. Keep history. |
| Stay silent | Duplicate, unchanged normal progress, irrelevant result or background check with no user consequence | Keep the record or refresh the sampled value. No new prompt or attention cue. | A material change causes reevaluation. |

**How to judge time pressure.** Use a known decision window, consequence of delay, required preparation time if established, and next reliable opportunity to act. If the next review would arrive too late, escalate the presentation under the exercise rule. If no reliable deadline exists, display the uncertainty and request assessment when warranted. Never invent a countdown, classify a model score as urgency, or treat 90 seconds as a life-safety deadline.

**Autonomy boundary.** Preparing an internal draft can be quiet. A standing workflow must have a cited instruction, version, eligibility, named executor and evidence of its result. Record the trigger once. Show “requested” until the mission or communication service reports what happened. A changed condition, duplicate trigger, expired rule or missing permission cannot initiate a new action. If permission changes during existing work, show the last verified state and responsible owner. Never infer cancellation. The coordinator can inspect, challenge, request reassessment and use the authorized fallback even if TALON is unavailable.

## 3 · What happens when several things compete?

**Order of attention.** Show mandatory critical conditions first, followed by an invalid or time-critical current commitment, other owned decisions and informational updates. Within an equal class, use the earliest supported latest-action time, then the oldest unresolved item and a stable identifier. Unknown times remain explicitly unknown. No new arrival can silently acquire a keyboard shortcut or displace a focused control. Incident selection and the highest-priority notice can refer to different subjects. Name both.

**Group by obligation.** One job can produce a sensor reading, a new map feature, an Activity row and three specialist results. They share a notice when they require the same response. Separate actions with separate owners or deadlines remain distinct. The badge counts unique, unresolved personal obligations, including required acknowledgements. Viewing a request, opening chat, muting sound and closing a panel clear none of them.

**Acknowledge, defer, decline, resolve.** Acknowledge records awareness of one event stage. Deferral preserves the owner and next check. Decline records dissent and ends that proposal. Resolution requires evidence appropriate to the task. A changed estimate, elapsed projection and field confirmation are separate stages. Reopen on a material change, a defined deadline or a newly assigned responsibility. A repeated model answer is insufficient.

**Competing example at S-05 minute 6½.** Suppose the operator is comparing P-1 while the permit discrepancy and escalation decision remain open. The windows have 9:30, 5:30 and 8:06 remaining respectively. Keep P-1's actions bound. List permit verification and escalation once each. The badge reads three. If a new report makes the proposed location unreliable, block only the affected submission and explain why. If the evidence is merely a nearby unrelated permit, show the discrepancy with its basis. Time order alone cannot establish the relationship.

**When two critical conditions coincide.** Preserve both named rows, each with its own acknowledgement and owner where assigned. Keep the most urgent consequence visible and the second reachable without closing the first. Combine simultaneous audible onsets into one cue while preserving both text announcements. An independently arriving critical condition gets its own cue. No alert carousel or forced camera travel.

### Budget and escalation

The [current engine](../talon.ts#L449) uses two ordinary interruptions per ten scene minutes. Treat this as an existing exercise setting. No claim is made that an industry standard mandates that number. Preserve the baseline for comparison. In the study, apply the limit to optional attention cues only. Keep mandatory safety alerts outside the optional count. Underlying decisions, named hazards, action invalidation and due times remain visible even when an optional cue is withheld.

A deliberate hold, unanswered deadline and partner silence have different consequences. Follow the authored rule for each item. Escalate to the named person only when a record or rule supports it. Never spend a new cue on every timer tick. If an acknowledgement reminder is required, the exercise must provide its trigger, owner and stopping condition. Absent such a rule, persist the notice without a repeating chime.

## 4 · Journey ledger

Each row names the current fixture ID where one exists. Together these cover all 20 authored decisions. The [atlas](SENTINEL-PHASES-5-6-SCENARIOS.md) retains all 45 option outcomes. The added coverage and dispatch paths belong to the separate study. The presentation below is a recommendation for that study, not a report of current behavior.

| Moment | TALON work and default presentation | Consequence, exception and return |
|---|---|---|
| Takeover and quiet watch | Reconcile assignments and stale sources. Update the watch summary. | Pin any inherited urgent condition. Otherwise let the operator resume the prior task. |
| S-01, S-03, S-05 · prepos | Recommend staging only with a reason and the duty it would displace. | In the study request staging. Decline or silence produces no movement. Track acceptance and arrival separately in Resources. |
| S-02 · detect | Ask in place during the small incident when verification is available and no immediate dependency is at risk. | Wait keeps the feed available. An early assessment or dismissal is attributable. New contrary evidence reopens the subject. |
| S-02 and S-03 · release | Ask when coverage can be reviewed. Explain return to patrol versus continued watch. | Record release or extension. Update quietly on actual reassignment. If coverage was expected but lost, surface the gap. |
| S-03 · detect | Interrupt once for the authored new incident. Reconcile the standing task in the same subject. | Confirm or dismiss records an assessment. Waiting or silence leaves subsequent observations independent. |
| S-03 · notify | Ask to send the county report. Show the local response window and reporting obligation separately. | Send tracks a receipt. Hold and silence lead to distinct mandatory alerts at the authored deadline. Communications owns the report display. |
| S-03 · attack | Offer P-2 only after the prerequisite. Explain what monitoring preserves. | In the study, request review or monitor. Command confirmation changes the commitment. A routine “The line held” becomes a quiet status unless a new response is required. |
| S-04 · detect | Interrupt for the new report. Preserve any premature classification. | A later permit match revises the evidence. Interrupt again only if a consequential pending action or shared statement is affected. |
| S-04 · dismiss | Ask **Close as permitted burn** or **Continue watch** with the plot and observation together. | Close retains evidence. Watch carries its due time into handoff, including beyond the exercise. Silence cannot close it. |
| S-05 · detect during Review | Interrupt once with **View live**. Keep existing review controls bound to history. | Save playhead, selection and private note. Wait, record an assessment or mark a possible false alarm. Later evidence can contradict all three. |
| S-05 · SO-2 verification | Record the standing result, update the displaced sweep and inspect actual mission ownership. | No second alert for the same detection. Independently important lost coverage gets its own explanation. |
| Study · second view | Check current sources and existing requests. Recommend a coverage objective when justified. | An equivalent usable view suppresses the ask. Accepted but unfulfilled work stays pending. Loss of the sole usable source may require immediate intervention. |
| S-05 · triage | At 78 seconds show the corroborating evidence. Ask in the current live subject, or draw attention if the operator would otherwise miss a consequential choice. | In the study check the incident link first. Send, continue verification or leave unanswered. No extra cue at 90 seconds. Later E-32 dispatch is independent. |
| S-05 · conflict | Ask for verification or use of current evidence with uncertainty retained. | A fresh check can resolve the discrepancy. Prevent unsupported assertions about the permit. Protect any action dependent on the disputed location. |
| S-05 · escalate | Present the request, rationale and remaining window. | Escalate records a request. Hold creates the authored supervisor follow-up. Silence never creates the hold. |
| S-05 · escalate_rr | Show the supervisor's ownership and new evidence in Activity. | Escalate or hold belongs to the supervisor. No personal choice, badge or shortcut until this seat receives a new duty. |
| S-05 · plan | Compare the recommendation and selection. Keep assumed road availability explicit. | Swap changes the draft. Submission requests a decision in the study. Reject preserves dissent. A configured lapse alert remains mandatory. |
| S-05 · activation and messages | Reconcile command decision, field assignment, message version and channel receipts independently. | Update quietly on matching progress. Interrupt on material conflict, such as contradictory active public instructions requiring immediate review. |
| S-05 · stall | Ask whether to request the additional FT-03 task with the basis for the stall. | Send is a request. No leaves existing response in place. Silence cannot initiate a broadcast. |
| S-05 · battery | Ask for replacement coverage with the current duty and alternative visible. | Handover remains pending until coverage is evidenced. Hold may lead to return. Escalate actual loss when a time-critical dependency is exposed. |
| S-05 · correction at minute 89 | Preserve the authored critical alert. Show the 14-minute change and field uncertainty. | Evaluate the effective assignment. Keep a typed note in place. Acknowledge only this stage. |
| S-05 · draft at minute 90 | Ask for review only if it would change the effective assignment and an equivalent request is absent. | In the study submit a revision, decline or let it expire. Keep the earlier version effective until evidence changes it. No repeated sound for the same correction. |
| S-05 · cut at minute 115 | Interrupt for the distinct elapsed-projection stage. | Earlier acknowledgement does not transfer. “Field status unknown” persists until a field report. Never infer closure from the clock. |
| Handoff, Review and export | Assemble outstanding work, original basis and subsequent corrections. | Ownership transfers only upon acceptance. Scrubbing emits no historical cues. A separate live obligation remains reachable. |

### Same forecast, four presentations

| Effective situation | What the operator reads after the mandatory correction | New proposal? |
|---|---|---|
| A effective | “Road impact projected 14 min earlier. Upper canyon still uses this segment.” | Offer the split when the draft becomes available. |
| A effective, B submitted | “A still active. B awaits command review.” | Attach the correction to the existing request for review. No duplicate submission. |
| B effective | “Upper canyon already routed north. Lower canyon still uses this segment.” | Suppress the redundant split. Retain the hazard acknowledgement and check for outdated public wording. |
| No effective plan | “Projection changed. No active assignment confirmed.” | Show evidence and any actual outstanding request. No invented revision. |

The strongest example of restraint is **suppressing the duplicate proposal while keeping the warning**. The operator understands precisely what has changed and why TALON has no additional recommendation.

## 5 · Evidence and limits

[HSE guidance on alarm management](https://www.hse.gov.uk/humanfactors/topics/alarm-management.htm) connects alarms with an expected response and time to act. [FAA flightcrew alerting principles](https://www.faa.gov/sites/faa.gov/files/2022-11/25.1322.pdf) distinguish urgency of awareness and response. These are analogies from other domains. Neither sets a Sentinel threshold. [Microsoft Research's human–AI interaction guidelines](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/) support contextual timing, dismissal and correction. The specific hierarchy, cues and exercise branches here need evaluation. They do not constitute a validated emergency alarm system.
