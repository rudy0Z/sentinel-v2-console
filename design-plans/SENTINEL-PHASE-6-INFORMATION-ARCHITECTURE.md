# Phase 6 · What an operator sees and controls

[Design review](SENTINEL-PHASES-5-6.md) · [Phase 5](SENTINEL-PHASE-5-OPERATING-MODEL.md) · [Decision atlas](SENTINEL-PHASES-5-6-SCENARIOS.md) · [Evaluation](SENTINEL-PHASES-5-6-EVALUATION.md)

**Information design proposal · 15 December 2026 · Text studies only**

The operator should be able to answer “What changed, what is still running, what do I own and where can I check it?” without opening a conversation. When the operator wants to ask a question, TALON should already know which incident, evidence and plan version they are looking at.

## 1. Keep the operator oriented

The [earlier design decision](../docs/TALON-INTERACTION-ARCHITECTURE.md) established three layers. The [Pass 4 baseline](ANTIGRAVITY-PASS4-IMPLEMENTATION.md) supplies the right capsule, unified workspace, optional split view, sticky actions, collapsible suggestions, protected inputs and distinction between Summary and Review. Preserve these gains.

| Layer | Belongs here | Who can change it |
|---|---|---|
| Permanent structure | Incident and mode in the header, terrain, map tools, right capsule, five deck positions, place to return | The operator chooses zoom, view, pinned work and active input |
| Adaptive information | Values, age, scope, dependencies, local status, revised forecast and visible ownership | TALON may update within the same locations as evidence changes |
| Temporary intervention | A bounded question, validity warning, reassignment notice or new hazard stage | The system may announce. The operator chooses to inspect. An invalid action is blocked immediately. |

**Spatial rule.** The right capsule stays on the right. Its identity, upper control, activity dots and microphone retain their order. The map remains the largest work area. The deck never becomes a second inbox. One right workspace is the default. Only the operator pins a separate comparison or conversation.

### Workstation map

~~~text
 Incident · assigned area             LIVE / REVIEW · clock · acting role
 ───────────────────────────────────────────────────────────────────────
 Map tools      Terrain and incident evidence       TALON           ◌
                                                   Subject         •
                Selected observation               Waiting work    •
                or route segment                   Decision        •
                                                   Evidence
 Feed and       Source and time                    Actions         Mic
 coverage                                          Ask / Activity
 ───────────────────────────────────────────────────────────────────────
 Drone feed    Fire and weather    Evacuation    Resources    Communications
~~~

This diagram establishes relationships. It is not a pixel target. The capsule remains beside the workspace. An open drawer stays connected to its originating bay.

## 2. Give each kind of information a home

| Surface | First question it answers | Open for detail | Never make it responsible for |
|---|---|---|---|
| Header | Which incident, mode, time and acting role am I in? | Assignment, incident switch and session controls | Routine TALON narration |
| Terrain | Where is the change and what else depends on it? | Selected feature, source, observed or projected extent | A chronology of every event |
| Feed | What can I actually observe? | Sensor, capture time, availability, paired view | Treating a frozen frame as live |
| Right capsule | Does this seat owe anything? | Contextual workspace, active work or voice state | Encoding an entire incident in animation |
| Decision surface | What do I need to decide and what will that do? | Comparison, assumptions, sources, explanation and alternatives | A second full transcript |
| Thread | What changed about the selected subject? | Related updates and a contextual question | Hiding a material consequence beneath chat history |
| Log | What happened and when? | Source event, sender, affected version and later correction | Committing an unseen decision |
| Live Summary | What is in force and what remains open? | Handoff and export with an as-of time | Changing the incident or replaying as if live |
| Review | What was known then? | Historical playhead, later knowledge by choice and comparison | Acknowledging or changing a live event |
| Bottom deck | Which part of the operation changed? | Supporting information in the selected category | Replicating the full approval controls |

Every fact has one primary home. A reference elsewhere shows the minimum value, time or state needed for that decision and opens the original subject. An earlier logged observation remains historical when the current value changes.

## 3. The first view and the next two questions

| Level | What earns a place | Example |
|---|---|---|
| Glance | Changed fact, affected subject, urgency, ownership and one unresolved dependency | “Hairpin forecast 14 min earlier · field status pending” |
| Decide | Options, relevant evidence, changed scope, consequence, deadline and current authority | “A in force · upper-canyon split proposed · lower canyon unchanged” |
| Inspect | Source chain, past values, applicable procedure, model basis, historical decisions and full communications | “FT-02 IR · observed at 1 h 29 min · previous estimate 2 h 09 min” |

Never hide an unresolved condition that could change the decision solely behind Why. Show the condition in the first view. Expand the evidence only when requested. A deliberate expansion returns to the same subject, option, scroll position and draft.

### Visible elements by state

| State | Foreground | Keep accessible | Stay quiet |
|---|---|---|---|
| Quiet watch · D1 | Assignment, preparedness exceptions and current coverage | Playbook and standing work | Normal checks and unchanged readings |
| Report · D2 | Source, location, verification in progress and remaining uncertainty | Prior task and feed | Unrelated plans and projections |
| Active coordination · D3/D6 | Owner, request status and outstanding outcome | Recipient, version, channel and timestamps | Repeated copies of the same receipt |
| Consequential choice · D4 | Scope, deadline, known limitation, alternatives and complete actions | Why, compare, source and question entry | Suggested prompts and unrelated history |
| Change to active plan · D5 | Prior → current estimate, reason and changed assignment | Active version and unaffected scope | Unchanged supporting detail unless it is material |
| Degraded evidence · D7 | What is unavailable, last valid time, affected conclusion | Manual source and follow-up owner | Confidence decoration and silent substituted values |
| Retrospective · D8 | Historical time, original evidence and reason | Explicit hindsight and return to Live | Live actions and hidden shortcut targets |

## 4. The deck at a glance

Each closed bay gets one headline fact and one contextual detail. Use consistent positions for subject, value, status and source. Never rely on an unexplained dot. The examples below illustrate different exercise moments.

| Bay in existing order | Watch example | When something changes | Drawer content and first follow-up |
|---|---|---|---|
| 01 Drone feed | FT-01 · sweep active | FT-01 · last frame 03:48 | Source, optical/infrared mode, timestamp, observation location, feed continuity. Open the last observation as a still image. |
| 02 Fire and weather | Wind · ENE · observation time | Road impact · 14 min earlier | Current observations and separately labelled model estimates, revision reason, prior estimate and model time. Locate the affected segment. |
| 03 Evacuation | No evacuation proposed | P-1 v1 · request received | Zone scope, selected and effective routes, affected homes, status by audience and unresolved road checks. Compare plans. |
| 04 Resources | FT-01 · 81% battery | FT-01 · 14% · handoff pending | Aircraft and ground rows, current assignment, measured battery or ETA, data age and replacement coverage. Inspect FT-01. |
| 05 Communications | No outstanding requests | County · receipt pending | Recipient, packet version, last evidenced milestone, time and next owner. Inspect existing request before repeating it. |

**S-03 exception.** The existing third bay has been used for county-report status. Explore keeping the Evacuation label and showing “No evacuation proposed” while directing a county-only report to Communications and the active decision. This is a proposed reassignment of information. Compare against the current behavior before changing the bay. Never imply a public order from a county report.

**Density rule.** Use the depth the selected task warrants. A single resource can show identity, assignment and condition on one aligned row. A six-resource comparison needs shared columns. A timeline needs a time axis. Additional panels require an independent task, not spare screen width.

## 5. TALON's pill, specialists and voice

| Part | What is visible | On deliberate activation | Recovery |
|---|---|---|---|
| Upper 36-dot control | Overall state plus one count of unresolved obligations for this operator | Keep the existing T behavior for conversation. Show the current subject, with decisions still accessible when conversation is folded. | Restore prior thread state without losing a note. |
| Middle dots | Ongoing or blocked specialist work | Inspect Activity in the same workspace. Each entry names the task, latest evidence, owner and next dependency. | Back returns to the exact decision and comparison state. |
| Microphone | Muted, available, listening or transmitting with named destination | Distinguish a private TALON question from a human recipient before audio begins. | Stop transmission visibly. Cancellation cannot send a draft. |
| Numeric badge | Unique personal obligations | Expose the matching list through the workspace, including deadlines and owner. | Resolving one item removes only that obligation. |

Alert severity, number of working specialists and intervention budget are different quantities. The personal badge does not count all three. An urgent item appears once, even if it also qualifies for the waiting list. Specialist names identify origin. Human testimony retains its speaker. One concise summary links to the original evidence.

**Voice conflict.** If the operator is already transmitting, a new update can be visible without changing the channel. Never route the next utterance to a different recipient silently. Neither typed nor spoken approval bypasses the visible commitment control.

**Meaning before animation.** Monitoring is still. Checking earns a brief motion cue only when a real task begins. External waiting stays still and names the dependency. An operator obligation remains readable after motion finishes. A changed value receives one cue beside its prior value. A capability failure persists in text. Reduced motion conveys identical meaning. Final silhouettes, easing, timing and visual identity are deferred.

## 6. Representative content studies

These are proposals for hierarchy and wording. Values come from separate exercise moments. A bracketed control indicates intent, not an implemented affordance.

### A · Report interrupted an earlier review

~~~text
REVIEW  ·  Previous report                         Playhead saved
LIVE    ·  Trancas ridge                           [View live]
Heat reported · FT-01 checking
~~~

After deliberate entry into Live:

~~~text
Trancas ridge                                 Verification underway
Reported       911 caller
Observed       S-7 thermal reading
Unknown        Fire classification and extent

FT-01 assigned · SO-2                          [Inspect assignment]
[View evidence]                                [Return to review]
~~~

Do not label the first report “confirmed” because an aircraft has started checking. An operator assessment made before the independent observation keeps its original time and author.

### B · First coordination decision

~~~text
Request a county assessment?                       Decision pending
S-7 and FT-01 both report heat.
Extent and rate of spread are unknown.

Recipient      County fire dispatch
Includes       Location · observation · wind
If held        Verification continues

[Request assessment]                 [Continue verification]
~~~

After a request, replace the action with “Assessment requested · receipt pending”. A later recorded standing dispatch may have an independent trigger. Link the events only when the evidence identifies that relationship.

### C · Review a proposal without losing the baseline

~~~text
P-1 · Proposed                                 Decision due in 09:30
Request an order for Zone 1 and a warning for Zone 2

Zone 1          37 homes                           Order proposed
Zone 2         345 homes                         Warning proposed

What changed from ENC-3                            [Inspect basis]
Wind direction changed 8° · Zone 2 includes 6 additional homes

                     Modeled clearance       Homes via hairpin
A · South                  16 min                    37   Preferred
B · Split                  17 min                    16   Selected
B adds 1 modeled minute. 21 fewer homes use the hairpin.

Road availability remains unconfirmed.
[Compare assumptions]                     [Show affected segment]

Local scope     Geofence check · SH-12 assignment
External        Request to Sheriff / County OES
On expiry       No submission · supervisor review

[Authorize P-1 · B v1]                         [Reject proposal]
~~~

The comparison refers to Zone 1 modeled clearance and homes, not observed departures. If the operator can only submit a request, the verb must become “Submit P-1 · B v1”. The example assumes a local exercise authorization role.

**First-view priority.** Keep audience, current selection, model preference, material assumption, named effects, deadline and both actions together. Move channel estimates, full evidence, expanded route trade-offs and the history of the prepared plan into deliberate disclosure. Selecting B must remove any suggestion that TALON now prefers B.

### D · Acknowledgement is not issuance

| Event evidenced | Show | Do not imply |
|---|---|---|
| Local action recorded | P-1 v1 · B · authorized locally | An agency has received it |
| Packet submitted | Sent to designated recipient · receipt pending | The recipient has accepted the request |
| Receipt reported | Recipient received P-1 v1 | The public was alerted |
| Publication event reported | Public alert issued · version and time | All households received it or moved |
| Only an expected time exists | Expected · awaiting confirmation | A completed event |

Only populate states supplied by the exercise. If the exercise skips a milestone, leave it unknown rather than filling it from a later timestamp.

### E · One correction under two different plans

| Same evidence | A in force | B split in force |
|---|---|---|
| Lead | Road impact projected 14 min earlier | Road impact projected 14 min earlier |
| Basis | FT-02 IR · new spot fire · 2 h 09 min → 1 h 55 min | Same basis and timestamp |
| Effect | Upper-canyon assignment needs review | Upper canyon already routed north. Lower canyon still uses the affected segment. |
| Primary follow-up | Compare A v1 with proposed split v2 | Inspect remaining exposure |
| Persistent caution | Road status unverified | Road status unverified |
| Do not add | A declaration that v2 already governs | A duplicate proposal to adopt B |

Use one shared time scale with two labelled estimates and a revision mark. A model correction by itself does not establish road closure. When the estimated time passes, replace the forecast-stage label with “Projected time elapsed · field status pending”. The prior acknowledgement remains in history.

### F · Shift handoff

~~~text
Encinal Canyon · As of [time]                    Transfer pending
In force       P-1 v1 · A
Pending        v2 under review · assigned to [role]
Evidence       Latest field check unavailable
Comms          v1 issued · v2 unsent
Outstanding    [task] · [owner] · [deadline or unknown]
[Inspect record]                      [Request handoff]
~~~

This is a future exercise state. If the receiver declines, keep the current owner visible. A recipient update is separate from a local navigation change.

## 7. Interaction rules and edge cases

| Trigger | Required behavior | Return or failure |
|---|---|---|
| Select a route | Update preview, selection wording and affected comparison. In-force map treatment stays distinct. | Discard preview restores the active plan. No receipt or dispatch is created. |
| Why or Show on map | Bind to the named item and evidence version. An explicit map request may reframe. Hover or keyboard focus can mark the feature without moving the view. | Return restores the original camera. A late answer cannot move a newer selection. |
| New alert during typing | Keep caret, selection, scroll, recipient and draft. Show one notice with a named focus action. | Returning restores the previous subject. Preserve unsent text if the old question expired. |
| Evidence invalidates an option | Disable the affected commitment immediately and explain the changed assumption. | Require deliberate review of the new subject before any newly valid commitment. |
| Open Log, Summary, expanded history, Review, overlay or menu | Suppress hidden decision execution by pointer, shortcuts and focus traversal. | Focus decision reveals an option. A separate deliberate input commits it. |
| Press a number key | Execute only a visible, eligible option for the bound subject in Live. Plain letters remain literal in inputs. | Ignore a held key's repeat across item changes. A key used to reveal a clipped action cannot also commit it. |
| Switch incident or resume | A new run opens cleanly. Resume restores only the matching run. | Old AI replies, sync flags, notes, selected routes and acknowledgements stay scoped. |
| Pin dual or change size | Preserve decision identity and complete controls. Recompute map and drawer space. | If two panes no longer fit, return to one without losing the work. Restore split only intentionally. |
| A model is unavailable | Keep source access, last valid assessment time and manual path. | Label stale guidance, reconcile the new assessment and never silently resend an earlier request. |

The repeat-key case and future invalidation behavior are design requirements to evaluate. They have not been established by a new test here.

## 8. Map, visualization and writing rules

- **Map.** The base terrain is quiet. Give the affected segment and selected evidence priority over secondary labels. Use line pattern plus text for active, preview and superseded routes. Distinguish a location with missing coverage from one with no observed activity. Provide the same critical information as text.
- **Comparison.** Align units and denominators. A clearance estimate uses a defined group. A count of homes differs from people, devices or lines. Show the difference in one sentence. Never combine audiences into an unexplained sum.
- **Time.** Use a labelled wall clock with zone, a distinct incident elapsed time and an explicitly labelled countdown. During the initial window use min:sec. Later label hours and minutes. In history identify observation, receipt and decision times if different. Never turn a forecast into a countdown to a guaranteed outcome.
- **Evidence.** Prefer readable words such as “Observed”, “Modeled”, “Reported” and “Exercise assumption”. Show source and age where they change interpretation. Unknown values remain unknown. Synthetic confidence scores and invented time-series samples are excluded.
- **Charts.** Use an interval or paired marks for two forecasts, a shared-axis comparison for alternatives and a timeline for event history. Use a trend only when sampled values and gaps are available. Include labelled values outside plots.
- **Language.** Lead with subject, change and consequence. Follow with owner and next action. Keep identifiers adjacent to plain language. Replace “I was wrong” with the corrected estimate, evidence and affected assumption. Keep the earlier mistake inspectable.
- **References.** Carry forward FireTrace's linked playback, AERION's aligned rows, Light Shot's map hierarchy, One's persistent presence, Bklit's time annotations and Overseer's visual comparison discipline. See the [reference audit](SENTINEL-VISUAL-AUDIT.md) for limits. These are design references, not operational precedents.

## 9. Workstation and acceptance criteria

[Display baseline](../DESIGN.md#L184) · [Pass 4 verification](ANTIGRAVITY-PASS4-VERIFICATION.md)

| Environment | Review question |
|---|---|
| 2560 × 1440 primary | Can a participant compare both routes, see both actions and retain the location of interest without opening another pane? |
| 1920 × 1080 product floor | With comparison and Why open, do decision controls remain readable, keyboard reachable and free of overlap? Can the last line scroll above the action area? |
| 3840 × 2160 presentation | Does the geography remain legible at actual viewing distance and system scaling? Avoid stretching the decision panel merely to fill space. |
| Narrow window or increased text scale | Keep the mode, deadline, scope and actions discoverable. Collapse optional chrome before clipping essential content. |

Use 400 px as the initial right-column study and 44 px as the existing primary-action target. Treat both as starting points. Preserve complete choices, logical keyboard order, focus visibility, daylight contrast, reduced motion, non-color cues and a way to inspect information without a mouse. Review at real browser zoom as well as simulated viewport sizes. Automated checks alone cannot establish reading comfort.

Before moving to stylistic work, walk every D1–D8 case in the [atlas](SENTINEL-PHASES-5-6-SCENARIOS.md). Each must name where the user starts, what changes, which control is available, where the evidence lives, who owns the follow-up and how to get back.
