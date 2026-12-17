# Sentinel interface actions and consequences

10 December 2026 · Operator controls, TALON response and verification

All **74** delegated action identifiers in the primary console are inventoried below, along with direct map and form interactions. I activated controls for **70** of those identifiers in browser. The four legacy paths `setslot`, `pin`, `openitem` and `wmin` have handlers but no ordinary reachable control in the audited build. The decisions appendix handles each authored option and its successors. A **browser** check exercised a rendered control. A **logic** check exercised the shipping player and TALON code with a recording adapter. **Source** means the handler was inspected and its outcome is mapped. A visible control can pass a click test while the outcome still fails a workflow requirement.

## 1. Entry, incident selection, and view

| Action | Where it leads and what TALON does | Verification |
| --- | --- | --- |
| Boot, open a deep link, or start a first visit | The console loads real-world terrain and an exercise. Direct links land on a given exercise/phase. The record-first path opens S-04 in Review, then S-05 interrupts with a bookmarked record. | Browser for all five exercise mounts, record journey below. |
| Choose a named incident or random assignment | Mounts that exercise and its TALON script. Clears time, selected entity and other view state. A route-acknowledgment flag is shared across mounts. | Named routes and random assignment clicked. Shared flag verified in source. |
| Open/close Watch, incident journey, Authority, agent activity, layer and Settings popovers | Shows view actions. Incident journey can navigate to available beats. Authority states who can do what, plus the command bridge when present. Opening a menu does not execute an incident action. | Browser Watch, layers, settings, agents and journey code reviewed. |
| Open live incident or follow the preemption | Bookmarks record time and opens a new Live exercise. TALON highlights the new 911 heat report. | Record-to-Live browser path. |
| Resume a bookmarked record and return to incident | Carries the live player overrides and return time. Rebuilds the old incident at its bookmark, then reconstructs live state with the carried decisions. | Record round trip in browser follow-up. Source carries the overrides and decision anchor. |
| Open shortcuts, close overlay, replay introduction, Back/Next/Skip/Start watch | Explains authority and shortcuts. Intro completion persists in browser storage. | Browser shortcuts and forward steps. Back/Skip share the source handlers. |
| Set 2D/3D, zoom in or out, north, fit, thermal | Changes the spatial view only. Fit uses the phase camera. Thermal map is distinct from the aircraft EO/IR selector. | Browser map checks and render state. |
| Toggle a group or base layer | Changes visibility and updates the switch state. Group visibility reapplies to the exercise layers. | Selected group and base nodes toggled in browser. Other entries use the same handler. |
| Drag, orbit, zoom, click a map feature or unit | Spatial navigation; selecting an object opens the relevant inspector. Route hits can expose a proposal edit when in Live. | Real pointer hit on Route B, plus browser map checks and existing avionics suite. |
| Right-click terrain, ask about point, use +60 min lens, pin or close | The probe retrieves location and terrain information. Ask sends a point question, the lens highlights a model horizon when a compare card is present, and the pin adds an authored focus marker. | Browser right-click and all four probe actions. |
| Select a deck bay or close it | Opens the two matching widgets; opening a bay collapses the TALON panel. The camera feed may relocate into Recon or close when another drawer opens. | Browser clicked each bay and close. All ten widget mounts observed. |
| Change aircraft or EO/IR | Updates the selected feed and effective gimbal mode. | Browser both aircraft and both sensor modes. |
| Unit/Show, Message, Open feed, Ask TALON, Close inspector | Focus/zoom opens the inspector, Message pre-fills an addressed command, Open feed selects the drone, and Ask pre-fills a contextual question. Help and inspection alone do not send a message. | Browser unit, Show, message, feed, question and close. |
| Expand or collapse projected structures | Changes visible table scope. Risk is based on model projection. Opening a drawer creates no incident event. | Browser list toggle. |
| Pin or replace a widget, minimize a widget | Older source handlers update the selected slots or minimize flag. The five-bay renderer no longer exposes these generic actions in the normal console. Ground probe pin remains a current action. | Source and rendered surface. No active generic control to click. |

[Console shell and map actions](../commandConsole.ts#L2352) · [Inspector actions](../commandConsole.ts#L1808) · [Deck layout](../commandConsole.ts#L1579)

## 2. TALON, decision, and field interaction

| Action | Where it leads and what TALON does | Verification |
| --- | --- | --- |
| Orb or T; panel chevron | Opens or collapses Thread, Log and Review beside the map. The orb reflects wait count and mic state. | Browser and [restoration test evidence](../qa/restored-design-audit/measurements.json). |
| Agent activity dots or Watch agent list; choose an agent | Opens task context. Selecting an agent opens the log filtered to that agent. | Browser agent panel, log and filter. |
| Thread, Log, Review tabs | Switches displayed TALON content; the panel Review tab can open while the global console remains Live. | Browser tab activation; global Review tested separately. |
| Filter Log | Focuses entries by agent or expands to all. View changes only. | Browser Recon and All filters. |
| Type or select suggested command | Status summarizes, What changed compares the last checkpoint, Help lists examples, named requests use structured facts. Unsupported asks receive a scripted fallback. The strict reply boundary is tested without a provider. | Browser submits actual composer/suggestion controls. Logic and source for supported language patterns. |
| Address a unit or agent | Unit name plus text simulates radio-to-text and a scripted reply. Agent names scope a TALON query. Unknown addressee prompts with available units. | E-31 browser and legacy harness; other commands source. |
| Voice or V | Starts recognition, shows listening, passes recognized text into the same command pipeline. Permission, no-speech and unsupported browser follow fallback. | Browser with a local recognition test double. Physical microphone and real speech service were not exercised. |
| Mic capsule or M | Toggles muted/on-net, or releases an active transmit. It does not send a command. | Browser and prior restoration checks. |
| Open a toast or select an agent's waiting item | The dormant toast Open handler opens TALON Thread. Agent waiting-item rows use the existing toggle. Neither handler targets the specific item's rationale. | Source. Queue promotion below is the tested targeted path. |
| Promote waiting item, Alt+1/2 | Makes the named queued issue the focus card. P0 can lock reordering. | Browser queued sensor conflict. |
| Why?, evidence chip, Show on map, evidence hover | Why requests reasoning. Evidence click/focus flies to the linked area, while hover highlights geometry and draws its tether. Why currently routes through the generic command and may answer a different card. | Browser selected heat conflict and received Plan P-1 rationale. Existing avionics test exercises tether on/off. |
| Select a numeric or visible decision option | Records an authorized choice through the item and effect guards. Only relevant gate actions commit a plan or revision. Typed/voice approval is refused. | All 45 authored options accounted for by the dedicated browser and logic runs. |
| Dissent reason chips, free-text note, cancel, explicit record | Inserts rationale, preserves the recommendation and operator response, and records the selected alternate. Cancel leaves the decision open. | Browser reason chip, Cancel, and typed dissent commit. |
| Re-raise or rule on dissent | TALON packages new evidence for the Regional Duty Supervisor. The in-console operator cannot impersonate the supervisor. The scenario script can record a later ruling. | Both supervisor-only choices are withheld in UI and rejected by the operator API. Scripted ruling covered by logic. |
| Expand/collapse course comparison; select A or B; choose NOW/+15/+30/+60 | View expands, selected horizon highlights model, and the open gated proposal can change primary. No packet sent solely by inspecting or selecting a route. | Browser proposal edit and +30 lens; legacy horizon reset; source for other stops. |
| Make primary from inspector or propose alternate after commit | Before commit, edits proposal. After commit, creates a draft alongside current geometry. A manual draft can have no immediate TALON approval card. | Pointer-selected map Route B and proposal edit. Logic for manual draft, cancellation and reversion. |
| Compare earlier and corrected projection | Toggles layer emphasis and alternative projection display. The compared surfaces are models. | Browser pressed-state toggle and logical correction. |
| Acknowledge route threat | Sets one shared dismissal flag. It creates no separate record of forecast versus later threshold, and it is callable from Review. | Both failure paths reproduced in browser. |
| Hail; push to ATAK | Hail starts the local simulated radio patch. The fixture delivers a canned reply. TAK marks a local success flag. The indicator can stay transmitting after the reply until released. | Browser simulated Hail and manual release; ATAK marker source and dedicated probe. No provider round trip. |

[TALON runtime and commands](../talon.ts#L614) · [Decision actions](../commandConsole.ts#L2112) · [Route inspector](../commandConsole.ts#L1824)

## 3. Time, settings, and exports

| Action | Where it leads and what TALON does | Verification |
| --- | --- | --- |
| Incident timeline, event mark, drag or keyboard scrub, Back to live | Timeline navigation moves the selected moment and can show Viewing. Back to live seeks to the saved head. It should leave decisions and alerts intact. | Browser Home, End, mark and return. Legacy seek determinism. |
| Enter or exit global Review | Stops exercise playback and opens Review. Exit resets the hindsight toggle and restores the live cursor. Most decision inputs guard this mode. The route acknowledgment bypasses that guard. | Browser read-only failure at the cut. |
| Overlay what we know now | Toggles hindsight data and overlays. It does not authorize a decision. The same control on the panel tab can affect the Live map. | Browser hindsight and reset on return. |
| Replay, run/pause, speed, next beat, autopilot | Exercise-only controls advance time and can apply preset choices. TALON reacts to fixture time and authored inputs. Replaying under autopilot does not establish human approval. | Engine canonical replays for all five and browser playback control probe. |
| Export evidence | Generates incident JSON and Markdown handoff with decisions, dissent and counts plus SHA-256 digest of the JSON. The digest compares file integrity. It does not identify an attesting authority. | Browser export action and independent byte/digest check in follow-up. |
| Camera follows exercise, sound, lighting, Darkroom and Field High-Lux | Updates view or playback settings. No incident decision. Several focusable switches do not activate by keyboard in the prior audit. | Browser settings actions and previous keyboard audit. |
| Switch model provider, apply, return to scripted replies | Selects optional provider parameters and stores them locally. Blank fields retain the scripted path. Returning to scripted clears the configured adapter. | Browser provider selector, blank apply, dummy configuration and clear. Actual provider exchange was outside the local test. |

The resident WEA and ATAK companion are presentation artifacts. They express the intended public/field handoff. They do not carry a live decision path or a deployment integration into this console. [Resident WEA concept](../docs/artifacts/resident-wea.html) · [ATAK concept](../docs/artifacts/atak-companion.html)

## 4. Browser evidence and interpretation

| Finding or check | Observed result |
| --- | --- |
| All authored decision controls | 42 options recorded an operator choice through rendered buttons, including required dissent confirmations. One edited the Route B proposal through the comparison tile. The two supervisor choices were correctly absent from operator controls. This matches all 45 outcomes in the reducer suite. |
| Navigate all scenarios, ten widgets, map tools, probe | The five named incidents and random assignment loaded. All bay pairs opened and closed. Browser state reflected aircraft/sensor and map changes. |
| Route B edit and approval | Clicked the Route B terrain geometry and changed the proposal. Independently used the COA B tile with +30 min horizon, then authorized. Runtime primary was B while the displayed evacuation board still said A was primary. |
| Reject P-1 and later reject the north draft | P-1 did not authorize after rejection. The rejected north draft left A as primary and cleared the draft, but the route threat still stated the north reroute was in force. The first browser driver's string matcher missed the wording, so the recorded state and rendered sentence govern this finding. |
| Earlier acknowledgment and later route threat | At T+89.5 the card describes a projection. At T+116 the shared flag removes the more urgent alert. This persists after switching to Standby and loading WUI again in the same session. Without prior acknowledgment, the later card explicitly says ground confirmation is still absent. [Incident scope reproduction](../qa/journey-audit/browser-route-scope.json) |
| Acknowledge in Review | Forecast-based T+116 alert had an actionable button in Review. Clicking it removed the alert in both Review and Live at the same head. |
| Why and status | Promoted Heat Conflict then Why returned Plan P-1. Status appeared in Thread and in the log once the browser had rendered the response. An E-31 addressed message and approval refusal were both recorded. |
| Voice, bookmark and evidence export | Local speech double exercised recognition, permission denial and unavailable-service states. Returned from S-04 Review to S-05 with the earlier authorization preserved. Both evidence downloads were generated and the SHA-256 matched. |
| Comms | The local ATAK control settles to Synced and shows a delivery toast. The browser made no field delivery. Hail sent the fixture reply while the transmit indicator remained on until manual release. |
| Legacy suite | 33/35 checks passed. Both V3 failures measured seven descendants within the closed Map tools disclosure as covered. The visible disclosure is tested independently. Those failures indicate a stale assertion for hidden controls. |

The route test screenshots are more informative at native size. The first shows the mismatched board, the second the rejected reroute's success wording, and the last pair shows the Review action affecting Live. [Route B contradiction](../qa/journey-audit/route-b-contradiction.png) · [Rejected reroute](../qa/journey-audit/reject-reroute.png) · [Review alert before](../qa/journey-audit/review-ack-before.png) · [Live after Review acknowledgment](../qa/journey-audit/review-ack-after.png)

[All browser option outcomes](../qa/journey-audit/options-ui.json) · [Initial browser results](../qa/journey-audit/browser.json) · [Follow-up results](../qa/journey-audit/browser-followup.json) · [Remaining control results](../qa/journey-audit/browser-extras.json) · [Status and ATAK settled-state results](../qa/journey-audit/browser-settle.json) · [Legacy suite results](../qa/journey-audit/legacy-e2e.log) · [All logic traces](../qa/sentinel-journey/branches.json)
