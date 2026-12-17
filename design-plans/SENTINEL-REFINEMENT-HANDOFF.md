# Sentinel • Refinement brief for implementation review

13 December 2026 • Proposed work only • Preserve the current prototype

## What to protect

Keep the terrain as the main workspace, the five deck categories in their current order, and TALON’s original dotted capsule on the right. Preserve the orb, agent dots, microphone, badge, shortcuts, open and collapsed states, current default and access to Thread, Log and Review. Keep the decision card usable with the thread closed. Retain the two core type families. Do not add a second composer, relocate TALON, replace the header with floating pills or reset the working tree.

Start from the current working files. Capture the diff and a recoverable snapshot including untracked design work before editing. The last commit alone does not represent the current prototype. Separate correctness, layout and styling changes so each can be reviewed or rolled back independently. Keep this as a simulated exercise.

## Pass 1 • Make every surface agree

| Exercise | Required result |
|---|---|
| S-05 at T+6.5, compare A and B. Select B without approving. Then authorize. | Selection, local authorization, agency receipt and public issuance are separate. Show route and version in the action and receipt. Check card, map, deck, board, agency request, downstream messages, Review and export immediately and after the next fixture event. Repeat with A. |
| Approve A. Reject the north revision at T+90.5. Inspect T+92. Then repeat with approval, no answer and B already active. | A rejection retains A and the warning. An expired proposal cannot still look actionable. Never offer the current route as a new draft without a real change. Never infer approval from the existence of an earlier approved plan. |
| Acknowledge the forecast at T+89.5, advance to T+116, inspect history, resume Live, switch incidents and return. | Key acknowledgements by run, event and revision. Log who acknowledged what and when. A new hazard state needs its own record. Preserve valid acknowledgements on resume. Historical controls cannot mutate Live. Label the elapsed forecast separately from a field observation throughout the interface. |
| S-03 at T+6.4, plus S-04 permitted burn | Scope the county report to the correct gate. Never describe it as a pending evacuation. Unknown readings stay unknown. Distinguish dismiss, hold, rejection and timeout. |
| Promote the heat disagreement. Use Why, then change selection. | Bind the explanation to the clicked item, time and evidence. Keep the answer labeled even after focus moves. A late answer cannot overwrite a newer selection. |
| Switch theme and exercise lighting at the same moment. | The incident clock and recorded event times stay fixed. Check L, menu, video time, Review and export. If lighting is a separate simulation feature, label it separately. |

Check the generator as well as the generated exercise JSON. Inspect final map rendering for both themes and every route state. Use line pattern and explicit text alongside hue. Verify that an alternate can be geographically available while a different route is authorized. Do not infer road availability from authorization.

## Pass 2 • Repair the space before decorating it

- Preserve the rail clearances and 44 px primary targets in the [late CSS rules](../console.css#L1532). Reconcile declarations one at a time. Map insets are already calculated in [updateInsets](../commandConsole.ts#L2054). Test their coverage when a drawer, inspector, comparison or timeline appears.
- At 1280 × 800, Resources → FT-01 exposes two verified defects in [one capture](../qa/precision/reference-check.png). The inspector occupies the center of Map tools. Battery percentages wrap into a 14 px column, while 81% and 100% need 20 and 26 px respectively. Keep a stable trailing metric slot for aircraft and ground crews. Combine related battery marks and text there. Test the smallest and largest values, missing data, ground ETA and long unit names. Check clipping ancestors as well as the text node.
- Treat the header, deck, timeline and right rail as measured boundaries. Keep mode visible at 1024. Reserve room for the timeline only when present. Prevent popovers, bearing labels, assignment toasts and inspector controls from occupying other active controls.
- Avoid simply deleting mutual exclusion. At 1280 × 800 the open thread puts the decision card at x=452. A 712 px drawer starting at x=12 ends at 724. When their heights intersect, 272 px of the drawer sits in the card’s horizontal range. Keep the chosen row and its timestamp visible beside the explanation in constrained layouts. Restore the same bay, selection, scroll and focus on return. Allow full simultaneous surfaces where measured space permits.
- Keep one focused decision and a visible queue summary with subjects, urgency and deadlines. An incoming urgent change must remain identifiable during comparison or dissent. Never silently change the destination of a numbered shortcut while the person is responding.

## Pass 3 • Prove the visual direction on one decision

Build a reversible study using the existing components and real fixture text. Compare the current P-1 state against the candidate under the same incident time, route, camera and viewport. Start at 1280 × 720 and 1440 × 900. Include a wide version and daylight. Review this small set before extending the styling across the app.

### Sample content hierarchy for the existing proposal

| Position | Example content |
|---|---|
| Header | P‑1 · Proposed · Decision due in 09:30 |
| Decision | Request a Zone 1 order and a Zone 2 warning |
| Scope | 37 Zone 1 homes · 345 Zone 2 homes |
| Comparison | Route A south · 16 min to clear Zone 1 · 37 homes via hairpin |
| Comparison | Route B split · 17 min to clear Zone 1 · 16 homes via hairpin |
| Difference | B adds 1 modeled minute and routes 21 fewer homes through the hairpin. |
| Basis | Show the selected route’s assumption, evidence age and unresolved road check. Keep Why and Show on map here. |
| Authority | Sheriff / County OES receives the request. Identify any separately authorized local action before submission. |
| Footer | Authorize P‑1 · Route B, when B is selected. Keep Reject plan visible alongside it. |
| Waiting | Mutual aid · 08:06 remaining / Heat disagreement · 05:30 remaining |

These values illustrate a single fixture moment. Bind values, time and recommendation to current state. Keep full channel estimates, source details, expiry consequences and local actions available before authorization. If a lower-priority request has an earlier deadline, explain the priority difference.

**Visual rules**

- Give the decision one quiet, sufficiently opaque surface. Use one aligned inset for title, comparison, basis and actions. Start with 16 px outer padding, 12 px between groups, 4–8 px within groups. Align figures by column. Use concentric radii for physically nested edges only.
- Reserve strong emphasis for the changed fact, selected option and consequential action. Keep the model’s recommendation distinct from the operator’s selection. A recommendation alone must never look like consent. Keep decline and cancel easy to find. Give disabled states a reason.
- Keep one deck with short inset dividers and stable locations. Show the strongest change per bay. For example, “FT-01 · 14% battery” is more actionable than “7 units · min 14%.” Use a trend only when its measure, interval and source are known. Use the open drawer for supporting detail. Allow short lists to use less height.
- Give the map one primary point of emphasis per question. The selected route, referenced evidence and unresolved hazards remain legible. Suppress colliding background labels before adding blur. Keep the current incident, mode, clock and operator together.
- During revision, lead with “Road impact projected 14 min earlier” and the two forecast times. Put the infrared source and field-confirmation status beside the changed estimate. Let the thread carry the longer explanation. Avoid repeating the same paragraph across three surfaces.

## References worth using

| Reference | Borrow | Leave behind |
|---|---|---|
| [Aerion](file:///D:/Downloads/Mobile%20Devices/sentinel%20references/Screenshot%202026-09-28%20023338.png) and [Fleety](file:///D:/Downloads/Mobile%20Devices/sentinel%20references/HUmKTphXkAAOqbW.jpg) | Clear terrain focus, aligned supporting data and stable selection | Cinematic lighting and tiny labels |
| [CityTransport](file:///D:/Downloads/design%20practise/designs/1e2bf828-63bb-4436-9e44-b4b0e6c2df45/source.html) and [VesselOps](file:///D:/Downloads/design%20practise/designs/1dea706e-a70b-4df4-a882-a5c52bd49ff7/source.html) | Quiet neighboring regions, selective callouts, borderless rows and inset seams | Global edge darkening, heavy blur and fixed generous gaps |
| [Muster](file:///D:/Downloads/design%20practise/designs/5cad2247-c44f-427f-ada9-310d19adc615/source.html) | One clear active question, separate outstanding work | Unlabeled pagination for urgent decisions and a second composer |
| [Fernhill](file:///D:/Downloads/design%20practise/designs/d17314d1-a456-4ed1-98cf-265dbf136b84/source.html) | Compact chronological checks, evidence and outcomes in the expanded thread | Generic agent progress and invented completion percentages |
| [Overseer](https://github.com/Adeebrq/overseer-dashboard#readme) | Design overlay, difference view, numeric checks and shared KPI container | Whole-screen proportional scaling and a third display face |

## Evidence to request before accepting the implementation

1. Matched screenshots for watch, P‑1, expanded comparison, refusal, corrected forecast and history. Include the default open thread and collapsed state. Show 1024 × 640 as a stress case, 1280 × 720, 1366 × 768, 1440 × 900, 1680 × 1050 and 1920 × 1080. Check both themes and zoom.
2. Run real pointer and keyboard paths for the failures above. Check hit targets after transitions, active focus, visible deadlines, parent clipping and whether a map feature remains visible. Test a new alert during typing. A successful programmatic click alone is insufficient.
3. Repeat the [45-option ledger](SENTINEL-PRECISION-CHOICES.md) and [journey checks](SENTINEL-JOURNEY-TESTS.md). Record unresolved failures. Update obsolete selectors only after checking that the intended behavior is still protected.
4. Time input, local feedback, recorded decision and visible result separately on a warm scene. Compare with a repeated run on the same hardware. The earlier 607 ms median measured a DOM text change across different choices. It cannot identify a rendering bottleneck or model latency.
5. Compare the implementation with an approved Sentinel frame using a translucent overlay and a difference view. Freeze scene time and camera. Mask genuinely variable pixels only. Keep a separate live run for occlusion, delayed responses and changing data.
