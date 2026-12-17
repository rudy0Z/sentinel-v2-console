# Sentinel · The first 90 seconds

**Phase 6 interaction study · 17 December 2026 · Proposed, unbuilt**

[Authority and field sources](SENTINEL-OPERATOR-AUTHORITY.md) · [Implementation and acceptance criteria](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md) · [Phase 6 workspace](SENTINEL-PHASE-6-INFORMATION-ARCHITECTURE.md)

**The opening design question** · Can one person keep a useful view of the reported heat, ask for the missing view, and share evidence with the right incident while retaining their previous work?

The operator should never have to wait for a TALON paragraph to finish. They should be able to answer three questions from the map and the right workspace. What is already happening? What information is missing? What can I change right now?

## 1 · Keep three timelines separate

| Milestone after detection | [FlytBase story](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md#L42) | [Existing S-05](../tools/encinal-scenario.mjs#L603) | Proposed study |
|---|---|---|---|
| Starting posture | Aircraft at dock | FT-01 already on a canyon sweep | Use the patrol opening. A dock launch is a later alternate entry. |
| First movement | Dispatch at 15 s, airborne at 42 s | Unit changes at detection, standing retask notice at 3 s | Show reported mission status and evidence time separately. |
| First useful observation | Confirmed at 69 s | FT-01 on scene about 64 s, second heat observation at 78 s, fire confirmation at 120 s | Distinguish arrival, usable frame, corroborated heat and confirmation. |
| Further aircraft | Operator deploys at 87 s | FT-02 launches at 240 s | Prepare a second coverage request early. Show the furthest evidenced milestone at 90 s. |
| External contact | Department receives packet at 108 s | Assessment choice at 78 s, independent dispatch at 132 s | Named incident update or separate report, with receipt tracked independently. |

S-05 uses 03:47:00 local time at detection. The brief starts at 03:47:03. Use relative seconds for comparison. The brief places homes 50 m away at confirmation. The current [generated scenario](../data/scenarios/wui-breakout.json) gives 1,211 m to the nearest home at detection. These are different scenes and measurement times. Never borrow the shorter distance to manufacture urgency. Keep each scenario's own wind, location and source.

**Recommended milestone** · By 90 seconds assess whether the operator correctly understood the situation and resolved the immediate coverage question, including a justified alternative if no aircraft is available. Report evidence sharing separately. A submitted request, an accepted task, an airborne aircraft and useful coverage are four separate outcomes. Only the corresponding event earns each claim. Neither the brief's 48 minutes nor the proposed 90 seconds is a measured improvement.

## 2 · A parallel response, seen from one seat

In the primary study an earlier S-04 permit review is open. FT-01 is already airborne. The exercise supplies an existing dispatch incident link, a responsible aviation desk, and permission to submit coverage requests and evidence updates. These three new facts are deliberately fictional. Remove any one to exercise the branches below.

~~~text
                DETECTION            FIRST VIEW             CHECKPOINT
Elapsed            0       15       30       45       60       75     90 s
Earlier work    saved ─────────────── return point remains available ────
FT-01           reassigned ───── en route ───────────── on scene ── heat
Aviation desk   identify owner ─ review request ─────── response if known
Dispatch        check existing incident ─────────────── evidence update
Operator        orient ── choose coverage objective ─── review observation
~~~

The rows progress independently. Timing below describes a storyboard. The operator can act earlier, later or never. Do not build a tour that advances just because a timestamp has passed. Only the marked baseline events come from S-05. Bracketed text indicates a proposed control.

### Before detection · Keep the unfinished job intact

The operator is checking the plot boundary of AU-2214 in Review. A private note is half written. Preserve record, playhead, selected plot, map view, note, input focus and open drawer. Show current watch assignment and whether live monitoring is connected. Do not present a historical drone frame as current.

### 0–3 seconds · A report interrupts the review

~~~text
REVIEW   AU-2214                     Note saved locally
LIVE     Trancas ridge · Heat reported       [View live]
         911 report · S-7 thermal reading
~~~

One attention cue, persistent live entry, stable keyboard target. Do not recenter the historical map or send the note. At the standing-task event, update the live line with FT-01's actual status. If no one opens it, let the live incident advance in the study. Update age, owner and any evidenced referral. Avoid a repeating alarm loop. An unresolved report must remain discoverable even if the capsule is folded.

**TALON in the background.** Recon links the observation to its location and time. Dispatch checks for an existing incident. The mission record provides assignment and displaced work. Two sources are not necessarily independent if the report repeats the same sensor reading. Preserve the source relationship if known.

### 3–20 seconds · Orient without taking over

~~~text
LIVE   Trancas ridge                   Heat unverified
FT-01 diverted from canyon sweep        [Inspect task]
SO-2 verification · en route
Sweep paused · replacement unknown

County fire dispatch · incident linked  [See incident]
Earlier review saved                    [Return]
~~~

Opening **View live** deliberately changes subject. Show one detection location and the actual FT-01 track. Distinguish last known position from a current position. Do not draw a fire perimeter from a point. The map labels the previous assignment as paused. If the missing area is unknown, avoid drawing an invented coverage polygon.

**Inspect task** shows who owns the mission, the standing basis, last report, coverage displaced, any pending contact and **Contact aviation**. If the operator already has a channel open, preserve that channel and make destination changes deliberate.

### 20–60 seconds · Ask for the view that is missing

The added study supplies a concrete reason for a second view. The assigned camera cannot currently show the far slope. This must come from a coverage record or an attributed operator assessment. If the exercise cannot support that fact, show “Far slope coverage unknown” and offer inspection. Do not derive a blind spot from dramatic terrain alone.

~~~text
Trancas ridge                          Coverage review
FT-01 checking the reported heat
Far slope outside current view         [Show on map]

Request a second view?
FT-02 · docked D-2 · candidate
Uses the district standby aircraft
Canyon sweep would remain paused

To aviation desk · flight decision pending on request
[Request far-slope view]          [Keep current watch]
~~~

The candidate and its cost are proposed exercise facts. Display the standby cost only when the resource record supports it. The objective is the requested view. Aviation can substitute an appropriate source or decline. Do not require the coordinator to plan an aircraft route.

- **Request far-slope view** sends one request with location, objective, evidence reference and priority basis. Immediately show the real submission state. On success, replace the buttons with the request, recipient and last response. No aircraft moves on the strength of this click.
- **Keep current watch** records the deliberate choice with the next review trigger, such as the first usable frame. It leaves reporting available. An unanswered question remains unanswered.
- **Already covered** by a current camera or accepted equivalent task removes the redundant request prompt. Show the source, observation age and any unobserved area. An accepted task alone earns “coverage pending”.
- **Unavailable** shows the reason if known, the last valid source and a way to request an alternative from the responsible person. No indefinite “thinking” animation.

Keep the dispatch contact accessible throughout. An operator with useful information can share an initial report now. No drone observation is a prerequisite for contacting dispatch.

### About 64 seconds · Arrival is a separate event

The [aircraft track](../tools/encinal-scenario.mjs#L496) places FT-01 on scene at 1.06 decimal minutes, about 64 seconds. A frame can still be missing, obscured or old. Show **On scene · awaiting usable image** if that is what the exercise reports. If a valid frame arrives, label its capture time, source, sensor and coverage. The existing unit data includes a temperature at arrival. Do not automatically turn that value into an earlier confirmed-fire milestone.

### 78–90 seconds · Update the incident with new evidence

~~~text
FT-01 and S-7 show heat                     01:18 elapsed
Fire extent and spread unknown              [See sources]

County fire dispatch · incident C-214
Add FT-01 infrared observation and location
Wind reading included · source and time     [Review packet]
[Send evidence update]               [Continue checking]

Far-slope view · aviation review pending     [Track]
~~~

C-214 is an invented study reference. Include a wind reading only if available and label stale data. The update must contain actual observations, their location and uncertainty, observation time, source, incident identifier and sender. Exclude private notes, an unsupported approach route and unconfirmed spread. Preview any image attachment. Do not imply that a proposed alert or resource assignment is included.

**If the coverage decision is still open**, update the observation in place and add a separately named evidence action to the waiting list when permission exists. Never swap a focused “Request far-slope view” for “Send evidence update”. The same rule applies when the incident match changes while a packet is open.

**If dispatch already has the same observation**, show “FT-01 observation already received” with a receipt link. Suppress the duplicate action. **Continue checking** records a follow-up trigger in the exercise. It cannot pause a partner's response. The 90-second point is an evaluation marker, never a forced send or a countdown to a fabricated deadline.

## 3 · What exactly happened at 90 seconds?

These alternate records use the same incoming heat evidence. They are proposed example outcomes, not timings measured with a person.

| Case | At the checkpoint | TALON's next useful contribution |
|---|---|---|
| A · Request still pending | FT-01 on scene. Aviation received the second-view request. No flight decision. Dispatch update sent, receipt unknown. | “Far slope still unobserved · aviation deciding.” Keep both owners visible. No repeat send. |
| B · Second aircraft airborne | An independent exercise event confirms a responsible aviation team accepted the task and FT-02 became airborne. No usable second frame yet. | “FT-02 en route · awaiting far-slope image.” Show the new track only on position evidence. |
| C · Already covered | A fresh, properly linked fixed camera shows the required area. The operator uses it instead. | Identify the evidence that made a second request unnecessary. Keep the original sweep status visible. |
| D · No flights available | Aviation reports no available aircraft. An existing feed may also be lost. | Show which conclusion lost support. Offer the assigned ground contact or another evidenced observation. Keep a report possible even with no imagery. |
| E · Still reviewing | The operator never opened Live. The alert has aged. No operator decision exists. | Preserve the unanswered status. A late entry shows the current situation and outstanding decisions, with a brief “Since the report” history. |
| F · Contrary evidence | A permit or field report challenges the interpretation. | Keep the original heat evidence, show the location discrepancy and offer an attributed correction. Link any shared correction to the previous packet. |
| G · Connection lost after send | The local submission started but no outcome returned. | Show “Send status unknown”. Expose the original request reference, reconciliation and alternate contact. Avoid a second live request. |

**How to test the brief's stronger ambition.** Use B as a distinct demonstration branch. Script a responsible flight decision and actual launch event only after an eligible request. If the request comes late, the milestone can occur after 90 s. If a second aircraft already launched, remove the old unconditional launch at minute four in this variant. The exercise can demonstrate multi-aircraft tasking. It cannot establish that the assumed flight response time is achievable in the field.

### After the checkpoint

At 120 s in the original exercise, confirmation can contradict the early assessment. Preserve both. At 132 s, E-32 is dispatched under a standing run card. At 144 s, an intelligence packet is sent to E-32. The dispatch recipient and assigned crew are distinct. Do not use either event as proof the earlier packet was received. At 240 s, the original exercise launches FT-02. A denied or alternate branch must explicitly reconcile that event before continuing.

When the operator returns to AU-2214, restore the previous work exactly and keep a discreet live reference. Returning again to Live shows current assignments and changes since leaving. If this is a paused simulation, explicitly show the frozen clock instead of implying that monitoring continued.

## 4 · Where the activity lives

| Existing surface | First useful information | What stays behind a deliberate action |
|---|---|---|
| Map | Reported point, evidenced aircraft position, selected coverage gap | Prior track, alternate view and source geometry. Respect a manually moved camera. |
| Right workspace | One decision or one consequential change, named recipient, cost, unresolved condition and outcome | Why, Activity and prior decisions reuse the same workspace. Back restores draft, selection and focus. |
| Right 36-dot pill | Stable TALON identity and a count of the operator's unresolved decisions | Upper control keeps its conversation behavior. Middle dots open Activity. Permission checks and specialist count never inflate the badge. |
| Microphone | Explicit destination before listening or transmitting | Private question, reviewed outbound message and partner contact remain separate modes. A new incident never redirects speech. |
| 01 Drone feed | FT-01 · last usable frame or awaiting frame | Frame time, source, sensor, lost link, compare when useful |
| 02 Fire and weather | Heat observed · extent unknown | Mast record, wind source, time, disagreements |
| 03 Evacuation | No evacuation proposed | No predictive casualty or order figures during verification |
| 04 Resources | FT-01 diverted · sweep paused | Mission owner, FT-02 request, standby cost and alternate coverage |
| 05 Communications | Linked incident or link unknown · outstanding receipt | Recipient, packet changes, time, acknowledgement and contact |

**Attention and motion.** Reserve a single cue for a consequential change. A short localized change in the middle dots can indicate an actual lookup. Waiting on a human becomes a stable label such as “Aviation reviewing”. End motion when that lookup finishes, fails or becomes stale. Use text and a static state with reduced motion. Never indicate a flight, verified fire or transmission using animation alone.

**When TALON should say nothing.** The aircraft progresses normally, the same packet is acknowledged with no new obligation, or a specialist finishes a lookup that changes no decision. Update the relevant row. Interrupt again when an important assumption breaks, work loses its owner, a promised observation becomes unavailable or new evidence materially changes the required decision.

## 5 · What makes this AI-assisted?

Use the same permissions, sources and events in the comparison. In the manual condition the operator can inspect the feed, assignment, incident record and communication log and prepare an update. In the assisted condition TALON connects the displaced patrol to the mission, explains the missing view, checks whether someone already requested it, and prepares only the new evidence for the appropriate recipient.

One especially useful trial gives TALON a plausible but incorrect incident match. Can the operator notice the location mismatch, inspect both sources, correct it and continue without losing the coverage request? That is stronger evidence of human control than a flawless demonstration where every suggestion is accepted.
