# TALON · UI, motion and sound

**Phase 6 design specification · 17 December 2026 · Study proposal, no implementation or test results**

[When to act and interrupt](SENTINEL-TALON-ATTENTION.md) · [Original interaction decision](../docs/TALON-INTERACTION-ARCHITECTURE.md) · [First 90 seconds](SENTINEL-FIRST-90-SECONDS.md) · [Implementation handoff](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md)

**Design intent.** You should be able to leave the desk for a moment, come back after every animation has finished and still know what changed, what is uncertain and who needs to act. Motion helps someone witness the change. The settled screen carries its meaning.

## 1 · How much of the interface should change?

| TALON response | Right capsule | Contextual workspace | Map and five-bay deck | Sound and focus |
|---|---|---|---|---|
| Quiet | Stable watch mark. No count change. | No new row in the decision list. | Refresh the underlying value or timestamp without emphasis. | Silent. No automatic announcement of telemetry. |
| Background action | One brief work cue if the operation is visible and meaningful. | Activity names the actual task, evidence, rule and owner. | Show the actual assignment transition in Resources or packet state in Communications. | Silent by default. Confirm an explicit user action in place. |
| Update | Preserve the dominant mark. | Replace the affected value, retain the previous value where it matters. | Emphasize one changed value or segment once. | Announce a relevant result politely when appropriate. |
| Ask or recommend | Triangle and count of personal work. | A bounded question, consequence, evidence access and full actions. Queue if another decision is in progress. | Show the affected object without taking the camera. | Quiet by default. No forced panel opening or cursor movement. |
| Interrupt | Immediate attention state with persistent label. Red only for a declared life-safety condition. | Use the existing urgent area with subject, consequence and a named next step. | One linked spatial cue if the location is supported. Show an off-screen reference when needed. | One audible cue when enabled and appropriate. Preserve the user's task. |
| Lost or unreliable support | Static broken arc if no higher-priority state is present. | Name the affected source, last good observation, affected decision and alternative owner. | Preserve and label the last known evidence. | Escalate according to lost capability and consequence. A disconnected feed is never displayed as a live loop. |

The primary 2560 × 1440 study retains the right edge, 400 px workspace, five existing bay positions and the same map controls. Test the 1920 × 1080 floor before adding visual density. Keep the 4K presentation state consistent. A quiet watch can use little vertical space. A new question can occupy available space but cannot move a control under the pointer. Reserve space for the urgent area and opaque action footer, including visible focus rings. Maintain scroll position when new rows arrive.

## 2 · Give the right pill a stable identity

Reuse the [36-point geometry](../commandConsole.ts#L119), current 26 px mark and existing capsule position. Treat the dots as samples of a terrain contour. Their identity comes from a consistent geometry and restrained emphasis. A shape must be recognizable as a static monochrome mark. Never require someone to decode it to find a hazard.

| Part | Meaning and form | Interaction |
|---|---|---|
| Upper control at rest | Quiet sampled ring. Steady neutral ink. | Existing click and T open or fold the contextual thread. The decision and urgent notice remain reachable. |
| Upper control with a personal decision | The existing 12-points-per-edge triangle, steady amber. The number is distinct from the dots. | Its accessible name includes the count. The adjacent named decision list provides direct access without opening a conversation. |
| Upper control with an urgent notice | Fixed outer emphasis around the mark. Reserve the serrated critical edge and red for declared life safety. Ordinary urgent interruptions use an amber edge and text. | The persistent notice carries the actual issue and control. Do not repurpose T or the upper control as an acknowledgement. |
| Upper control when support is unavailable | A small stable break in the ring plus a named source status. Never make the mark disappear. | Activity explains what TALON cannot currently assess and how to proceed manually. |
| Middle activity control | Reserve its footprint even when idle. Keep five positions in stable order for Recon, Spread, Egress, Dispatch and Notify. Quiet positions are faint, active positions solid, blocked positions outlined. | Treat the group as one usable control. Open Activity in place, with labels, owner, latest evidence, elapsed time and dependency. Back restores exact context. Individual 6 px dots are never separate targets. |
| Microphone | Dedicated state for muted, available, listening privately or transmitting to the named destination. Use the existing violet treatment for active speech. | Preserve the current channel and visible stop action. A live event cannot reroute audio. A private spoken request may prepare a draft. It cannot approve or send a consequential action. |

**When states overlap**, treat the outer edge as the notice, the inner mark as the decision or service state, the badge as the count, and the microphone as the channel. If the inner mark cannot show everything, personal decision takes precedence over degraded support, which takes precedence over background work and rest. Keep a separate visible degraded-source label even when the triangle wins. When urgent, the edge wins over any work sweep. At native size, drop optional detail before shrinking the mark or introducing more colors.

A pending external response gets a static Activity row. Remove attention-budget pips from the collapsed study pill and keep them in the existing drawer with a text label. Their meaning is separate from specialist activity. Preserve the current design in the comparison baseline.

## 3 · Motion specification

Use the [existing motion tokens](../console.css#L353) as initial design values. The durations below are visual hypotheses. They never set a response deadline, delay an event, or prove a task is running. No additional animation library is needed for this study.

| Transition | Normal motion | Settled state and reduced-motion equivalent |
|---|---|---|
| Watch → actual check | If the check remains active after 200 ms and has a visible consequence, carry one short band of emphasis across the fixed points over 320 ms. One pass per related work item. | Static active dot and text such as “Matching incident”. A fast lookup can complete without any animation. |
| Check → waiting on a person | End the sweep immediately. Let the activity mark settle over 120 ms. | “Aviation reviewing · sent 03:47:32”. No spinner, countdown or fake percentage. |
| Question becomes available | Crossfade the ring into the triangle over 200 ms. Set the count and text immediately. | Static triangle, exact count and named question. Further questions update the number without replaying the full transition. |
| Urgent condition arrives | Present the text, persistent edge and correct action state in the first update. A single 120 ms settling emphasis on the edge is optional. | Identical static notice. Never fade an urgent message up from invisible or wait for a previous animation. |
| Observation or forecast changes | Replace the number immediately using tabular digits. Use a 320 ms fade of the local highlight. A related map mark appears at the same time. | Previous → current, signed delta, units, source and time remain inspectable. No animated counting or simulated spread between estimates. |
| Open Activity, Why or comparison | Operator initiated. Crossfade content over 200 ms within the same container. Keep the subject header and actions stationary. | Immediate content change with logical focus and a visible return control. |
| Submit or select | Show the pressed or selected state immediately. Use a 120 ms release. Lock duplicate effects synchronously. | “Submitting”, “Sent”, or “Outcome unknown” according to evidence. The visual latch never represents partner approval. |
| Acknowledge or resolve | Remove only the resolved emphasis over 120 ms. Keep the source warning if it still applies. | Stable status and remaining count. If the control disappears, move focus to its same-subject result or heading. |
| Invalid action or failed send | Use a persistent inline reason and linked recovery. No shake, bounce or full-panel flash. | Same message and reachable fallback. Preserve entered content. |
| Review, seek and reconnect | Do not replay old cues or animate through every missed state. Reconcile the current state first. | One “Since you left” summary and any still-outstanding live notice. No historical chimes. |

Use the existing ease-out curve for brief UI feedback. For the work cue, move emphasis across fixed samples without spinning the pill or implying measured progress. If work finishes or fails mid-sweep, stop it. If a second version arrives during a highlight, show the newest verified value immediately and keep the superseded one in history. Run at most one attention-seeking motion at a time. A linked map mark can appear statically alongside it.

**Map rule.** A selected object may gain a static outline. Dotted or dashed proposal geometry and solid effective geometry keep their [existing route meanings](../DESIGN.md#L55). Distinguish predicted impact from observed conditions using text and shape. No automatic zoom, orbit, flight-path animation, map recenter or device vibration on an alert. **Locate** is a deliberate action with a way back to the prior view. Preserve the actual timing of observed movement.

**Sound rule.** In the study, a routine recommendation is quiet. For an unsolicited time-sensitive noncritical interruption, use the existing lighter cue once when enabled. Reserve the stronger cue for an explicitly designated critical condition. During transmission suppress noncritical audio and retain visible information. At release, show a summary of what still matters without playing a backlog. Keep critical visual warnings immediate, including while muted. When audio is enabled, critical cues follow the exercise's designated alert path. Never inject TALON speech onto the radio. Microphone mute, alert sound and reduced motion are independent settings. Audio patterns and operational priorities require specialist evaluation before any operational use.

## 4 · Three moments to design at full size

### A · The first alert while typing

~~~text
REVIEW · AU-2214                       Note saved locally
LIVE · Trancas ridge · Heat reported         [View live]

Earlier report
Permit boundary needs a second chec│
~~~

The caret stays in the earlier note. One cue accompanies the new live subject. FT-01's standing verification updates that same notice. On entry, surface the paused sweep and the coverage choice. While dispatch matching runs, only the middle activity group reflects that work. An existing match updates Communications. A mismatch that invalidates an open packet prevents sending to the old destination.

### B · A correction arrives mid-transmission

~~~text
LIVE · Encinal                          1 h 29 min elapsed
Road impact projected 14 min earlier        [Inspect change]
2 h 09 min → 1 h 55 min · Field status unknown

FT-01 handoff                           Draft preserved
Transmitting to Aviation desk                     [Stop]
~~~

Show the notice immediately. The critical edge, current destination and preserved draft can coexist. One mark identifies the affected road segment. No view switch, new microphone target or automatic acknowledgement. At minute 90 a revision is offered only when it changes the effective assignment and is not already pending. At minute 115 the elapsed projection is a distinct event even if the previous one was acknowledged.

### C · The operator sees the right outcome without opening chat

~~~text
FT-02 · Far-slope view requested
Aviation desk received request             03:47:32
Aircraft assignment pending                 [Track]

FT-01 · Still checking reported heat
Canyon sweep paused                       [Coverage]
~~~

The pending request is still visible. The operator badge can be zero if no other personal work exists. A new obligation appears only on a defined follow-up, a decision request or a material change. A second source supplying the missing view can remove the reason to recommend another flight. It cannot cancel a request already sent.

## 5 · Known differences from the current prototype

These are source observations for the next implementer. No fresh UI run was performed.

| Current source | Change proposed for the study |
|---|---|
| [Opening alert](../commandConsole.ts#L520) and [announcement loop](../commandConsole.ts#L765) can both originate cues. The loop also plays ordinary asks and suppresses historical-mode announcements. | Deduplicate by live event and stage. Give the active watch its own channel during Review. Keep replay silent. |
| [Rail rendering](../commandConsole.ts#L862) gives listening visual priority and conditionally inserts the activity group. | Separate microphone and warning states. Keep the group footprint stable so work beginning or ending never moves the mic. |
| [Current rank and mood](../talon.ts#L522) use level, proposal status, recency and a recent-interrupt window. | Derive the persistent state from unresolved obligations, exposure and owner. An elapsed animation or recent-event window cannot clear the issue. |
| [Current interruption allowance](../talon.ts#L449) grants mandatory events and includes their timestamps in the list used for ordinary limits. | Keep mandatory delivery independent of the study's optional limit. Log why an optional cue was omitted. |
| [Hazard state](../commandConsole.ts#L839) consults visible layers, labels and acknowledgement keys. | Use incident events and stage IDs. Hiding a layer or changing text cannot clear a warning. |
| [Current motion](../console.css#L623) and [mascot styles](../console.css#L744) include recurring attention, watch, work and alert animations. | Replace recurring attention loops with settled forms and a single event-driven cue. Replace the correction personality with the revised value and source. Verify reduced motion across the full cascade. |
| [Authority and issue language](../DESIGN.md#L63) describes a shaking input and an issued banner while awaiting acknowledgement. | Keep the free-text approval restriction. Use inline recovery and distinguish submission, receipt, authorization and publication in the new study. |

## 6 · Accessibility and first implementation checks

Use [W3C guidance for status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [alerts](https://www.w3.org/WAI/ARIA/apg/patterns/alert/). Announce the meaningful change once from one location. Keep the actionable button separate from the live announcement text. A critical text announcement may interrupt speech. Routine results can wait for a natural pause. No repeated reading of counters, map updates or every elapsed second. Preserve visible keyboard focus, accessible names and the operator's return point. Test the static state first, then add optional effects following [W3C guidance on interaction animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

Add these checks to [A01–A14](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md). No new test harness or full regression pass is required just to review this specification.

| Check | Exercise | Pass condition for the proposed interaction |
|---|---|---|
| M01 | Complete a lookup in under 200 ms, then run one for several seconds. | First result needs no sweep. Second gets at most one. A pending human response stays still. |
| M02 | Trigger detection, standing verification and a duplicate observation while editing a note. | One initial cue, no duplicate task, intact cursor, selection, map and draft. |
| M03 | Deliver a critical correction during radio use with alerts enabled, then muted. | Both runs preserve the destination, visible critical notice and stop control. Muted run is silent. |
| M04 | Exhaust optional cues, then deliver a mandatory condition and a distinct second one. | Both remain identifiable. No optional limit suppresses mandatory text, action protection or configured critical delivery. |
| M05 | Acknowledge the projection, hide the route layer, then reach its projected time. | The new elapsed stage appears independently. Neither acknowledgement nor layer visibility confirms a road closure. |
| M06 | Reopen the same comparison with A active, B pending and B effective. | Correct recommendation in each case. No duplicate request. No hidden exposure. |
| M07 | Suppress all optional motion and sound. Use keyboard, screen reader, monochrome and 200% zoom. | The operator can locate the obligation, understand its consequence, contact the owner and return. No action obscured by sticky controls. |
| M08 | Move from three personal obligations to two while a specialist starts work. | Badge becomes two once. Specialist activity cannot change the count. Mic position and active option stay fixed. |

Measure total cues per incident, duplicates, missed material changes, correct understanding of the next owner, accidental actions, and time to resume the original task. Pair each quiet intervention with a check that the operator still knew the relevant state. A lower cue count alone does not demonstrate better performance.

## 7 · Start here when implementation is authorized

**Planning is sufficient for a first bounded build.** Begin with the interrupted review, one coverage decision, an existing-incident evidence update, a lost-source variant and exact return. Wire the attention rules to the same records used for the badge, Activity and decisions. Show the correct still states first. Add the single work cue and urgent feedback only after focus and action binding hold. Use the correction-under-A/B pair as the next demonstration of restraint.

Keep the current exercises as a comparison. The unresolved field questions concern actual delegation, time pressure, sound recognition and what evidence operators require. These need observation and practitioner input. They do not require another speculative design phase before a clearly labeled prototype. No software changes or validation are implied by this document.
