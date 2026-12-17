# Sentinel design audit
26 November 2026 · FlytBase Design Fusion S3 · Restored right-edge TALON

## Decision summary

**Keep the terrain-led console, five-bay crew deck, and original right-edge TALON capsule.** Sentinel's strongest design work is the relationship between a decision, its evidence and a location. The design is ready to explain in a portfolio walkthrough. The current build still has issues in review authority, evidence accuracy and scanability that would undermine an unqualified demonstration of the full workflow.

| Dimension | Score / 5 | Finding |
| --- | ---: | --- |
| Product identity | 4 | Contour-led Encinal Canyon, compact field instrumentation, and TALON's dot matrix form a coherent identity. |
| Composition and hierarchy | 3 | The map leads during watch. A plan, open thread, and expanded deck can compete for the same visual attention. |
| Typography and finish | 3 | Geist and Geist Mono give the interface a useful split between prose and readings. Small provenance, chart and map labels lose prominence. |
| Information and data visualization | 2 | Some widgets display numeric values before their supporting information is available. |
| Interaction and recovery | 2 | The route acknowledgement crosses the Review/Live boundary. Some explanation actions lose their item context. |
| Accessibility and input | 2 | Core controls have focus affordances. Confirmed switch and tab operation gaps remain. |

These scores are critique judgments. The evidence is source inspection, CSS geometry and browser walkthroughs. The working console is the baseline. Prior mockups and the standalone study are separate explorations. The 1280 desk view, 1920 control-room target, light theme, and selected 1440, 2560 and 3840 widths are sampled. Physical display distance, microphone permission on a user device, production communications, calibrated wildfire projections and field efficacy need their own validation. [Brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md) · [Design contract](../DESIGN.md) · [Current application](../index.html)

## What was restored

The saved design at `53a15a1` locates TALON in a 44 px capsule, 12 px from the right edge and centered vertically. The 36-dot orb opens the thread, log and review dock. The middle dots show active or waiting agents and open the agent list. The bottom microphone control shows muted, on-net or transmitting status. Clicking it toggles the net, or stops an active transmission. V invokes voice recognition. The existing composer mic remains a voice entry point. The face includes a count while decisions are waiting and shows the interrupt-budget pips when collapsed.

The working build now restores that capsule and removes the substitute header voice button and deck Activity button. The TALON panel again starts expanded to the left of the capsule. The orb or T collapses it and `?talon=shut` opens the console in the compact state. The decision stack shifts to the left of the panel while it is open. The terrain inset accounts for the occupied right-side surfaces. The restoration maintains focus on the capsule control when its status updates. The agent popover wraps its source text within a 340 px panel when opened from the capsule. This keeps its long source description from placing the popover over the capsule. I scoped these changes to TALON and its layout. [Original default restored](../commandConsole.ts#L321) · [Capsule code](../commandConsole.ts#L602) · [Capsule styles](../console.css#L590) · [Map insets](../commandConsole.ts#L2054)

## A. Brief, roles and workflow

The brief proposes moving an operator from fragmented detection, confirmation and coordination to a shared incident picture. The exercise's manual baseline and 90-second narrative are scenario premises. A portfolio can show the process difference by mapping the same information and authority handoffs in both flows. A time-saving claim requires comparable measured runs. The prototype fixtures simulate inputs and effects. Optional model responses use the situation context and guard, while the scripted exercise supplies incident progress and acknowledgements.

| Stage | Operator's job | What Sentinel provides | Design test |
| --- | --- | --- | --- |
| Watch | Establish conditions, available assets and readiness | Quiet terrain, mast and dock markers, weather, status deck and TALON capsule | Read readiness with the TALON dock collapsed. |
| Detection and triage | Distinguish reported heat, corroboration and confirmed fire | Mast and drone, EO/IR feed, heat pin, first assessment proposal | Trace each claim to the right capture and see what remains unknown. |
| Sizing | Understand the footprint, direction and data disagreements | Weather, growth projection, sensor conflict, additional drone tasking and dispatch | Read issue time, horizon and source at the point of use. |
| Plan | Compare the courses of action and decide whether to authorize | P-1, zones, Route A/B, modeled clearance, bottleneck, expiry and authority split | Explain why the selected course is preferred and which assumption would overturn it. |
| Response | Watch acknowledgements, resources, remaining risk and changing routes | Egress, field bridge, battery handover, degraded sensing, route revision and cut alert | Distinguish suggested, approved, sent, acknowledged and assigned. |
| Review | Reconstruct what the operator knew and what happened later | Review mode, scrubber, decision log, dissent, hindsight and export | Preserve live state while reviewing, then return to the same live head. |

The canonical entry can begin in the permitted-burn record, then preempt to S-05 and preserve a bookmark. Direct scenario URLs land on a specific exercise. The incident picker offers S-01 Standby, S-02 Small incident, S-03 Containable, S-04 Permitted burn and S-05 WUI breakout, plus random assignment. These exercise differences are part of the design. A confirmed-fire visual belongs only in a confirmed-fire state. [Scenario lifecycle](../commandConsole.ts#L389) · [WUI exercise](../data/scenarios/wui-breakout.json)

## B. Shell and map component inventory

| Surface | Components and states | Visual and interaction assessment |
| --- | --- | --- |
| Entry and overlays | Loading state, boot error, intro scrim and steps, keyboard shortcut sheet, live interruption, bookmark and resume, toast stack and action toast | Good narrative scope. Intro focus lands on Next. Containment and focus restoration need a dedicated keyboard pass. |
| Header | Brand mark and wordmark, divider, incident picker with ID/coordinates/exercise type, phase and incident journey, airspace, optional model chip, scene/wall clock, A. Rao authority, Back to live, watch menu | Strong compact rhythm. The header can carry mode and incident identity while the capsule carries TALON. Test longest incident title with optional chips. The clock formatter rounds minute values, so the smallest cross-panel time offsets can appear as the same displayed time. |
| Watch and menus | After-action review, incident timeline, authority and airspace, TALON agent access, display and sound, shortcuts, dev controls | Overflow keeps secondary functions together. Opening and dismissal need consistent focus ownership, and each dialog surface needs a name. |
| Incident journey | Finished, current and upcoming beats with references and time | Explains phase changes without covering the full map. Limited space warrants putting the current change first. |
| Map controls | Layers and legend, 2D/3D, zoom, fit/overview, terrain/thermal and lighting controls, compass, heading/range and scale | The view has a recognizable surveying language. Custom switches block keyboard use in some menus. Scale and projection text should stay readable behind docked surfaces. |
| Terrain substrate | Elevation, coast, water, contours, vegetation, roads, buildings, place names, relief and haze | Strongest signature. Dark contour/emphasis balance aids the selected incident in quiet states. Under plan density, nearby markers and contour strokes compete. |
| Tactical overlay | Ignition, heat mast, docks, aircraft, ground units, labels, projection front and isolines, zones, choke point, proposed/committed/alternate/draft/cut routes and staging points | Color and geometry often reinforce each other. At every time, verify that a styled line and its written state agree. Fix domain labels before adding diagnostic decoration. |
| Unit, feature and ground inspection | Layer and unit inspectors, source and age, battery and task, point readout, right-click probe, latitude/longitude, elevation/slope/aspect/cover/fire, route draft, feed, message and ask | Spatial inspection is a product strength. Map-derived state needs provenance. The Ground Probe can label a modeled burn outcome as measured. Map-only controls also need a keyboard path. |
| Evidence linkage | Evidence button, hover/highlight, tether, target marker, camera flight, timeline mark and references | Retain the link. Test that selecting a reference, returning from it and promoting a card preserve one selected item and prevent surprise camera jumps. |

[Shell](../commandConsole.ts#L2990) · [Header](../commandConsole.ts#L563) · [Menus](../commandConsole.ts#L1886) · [Probe](../commandConsole.ts#L1013) · [Terrain implementation](../terrainEngine.ts)

## C. Crew deck and every widget

Fixed category order is an asset. A collapsed bay should answer a concrete question in one glance and open the same location. In the current cascade, secondary context and provenance disappear below 1560 px. The two-up drawer holds an invariant 320 px height and treats every pair alike. That consistency helps orientation. Equal columns make the narrow resource tables clip readings while other areas remain sparse.

| Bay | Component | Details, states and design implications |
| --- | --- | --- |
| Drone feed | Drone gimbal | Airframe picker, EO/IR selector, rendered crop, HUD, reticle, capture/location/time, altitude, speed, heading and pitch. Frame, HUD and deck should identify the same channel. Audit captures showed channel disagreement at triage. |
| Drone feed | Sensor and link ISR | Mast, drones and docks, sensor/mesh/link status and detections. Present unreported battery as unknown. Current fallback can display 100%. |
| Fire and weather | Fire weather | Wind direction and gust, RH and temperature, fuel, danger, spread and observation history. Keep observation timestamp and station visible. Consider the wind rose a direction panel with direct readings. |
| Fire and weather | Fire growth | Current estimate, projected area, horizons, trace and comparison. The early 4 ac readout can predate usable evidence. The chart draws fixed illustrative bounds and derives both sides of its trace from modeled data. |
| Evacuation | Evacuation and routes | Order, warning and safe assembly, household scope, cleared status, alternatives, choke and handoffs. Keep proposed scope apart from alert receipts and actual clearance. |
| Evacuation | Structures at risk | Exposure dots, list, impact time and 60-minute tally. Missing projection can become zero and `No structures threatened`. The tally and household scope answer different questions and need their horizons attached. |
| Resources | Autonomous UAS | Fleet status, battery pips and history, ready/airborne state, detail and device identity. Reserve direct room for percentages and compare by the same unit. QA captures show ellipsized readings despite available drawer space. |
| Resources | Ground divisions | Typed units, operational posture and ETA, row details. Pair the unit's identifier with dispatch/assigned status and last update. |
| Communications | ICS-205 command bridge | Named crews, command nets, radio status, drone brushing, Hail and ATAK sync. Hail uses a fixture acknowledgment. `TAK Synced` is local prototype state. Demo labels should make that explicit. |
| Communications | Timeline marks | Mark list and jump-to-time actions. A jump can enter historic context. The mode and held live time should remain clear after every jump. |

When no bay is open, the drone PiP sits above the lower-left deck. In Recon it moves into the gimbal. Other drawers can remove it altogether. If the camera is evidence for the pending decision, losing the feed on a category switch makes the two surface states harder to compare. Use explicit names such as **Alert unsent**, **Spread estimate pending**, **FT-01 infrared** and **Traffic control awaiting receipt** wherever the fixture supports those states. [Deck and drawers](../commandConsole.ts#L1451) · [Widget rendering](../commandConsole.ts#L1643) · [Responsive rules](../console.css#L900)

## D. TALON, decision cards and field handoff

| Component | Anatomy | Design assessment |
| --- | --- | --- |
| Right-edge capsule | 44 px housing, orb and mic, pending badge, active-only dots, interrupt pips | Keep its saved position and identity. Acknowledgement state should be readable through labels as well as color. The 36 px controls and compact status button merit a target-size pass with operators. |
| Copilot panel | Dotted mascot, status and cadence, waiting count, interrupt budget, collapse, Thread/Log/Review, composer | Quiet and active states are distinct. The separate panel and decision stack cost map width when both open. The intended first look remains the decision. |
| Agent task popover | Agent name, activity, pending work, agent-specific log | The active-only list keeps the capsule quiet. Use consistent focus when moving between the popover and filtered log. |
| Composer and voice | Named input, quick prompts, send, microphone states, permission fallback, PTT indication | Existing controls communicate state. Verify permission denied, no input, cancel/stop, and recognition results on an actual microphone. The presence mic and the composer turn have different actions. |
| Decision stack | Time and origin, expiry, proposal, embedded instructions and option keys, evidence chips, `Why?`, show on map, queued alternatives | Active proposal and pending queue make the workload visible. A promoted heat-conflict card can still get the plan's explanation because the generic request can select a different item. |
| Plan gate and comparison | Recommended course, alternate, household and delivery scope, dependency, expiry behavior, authority split, explicit option | Keep human authorization. Move comparison axes, assumptions and the current recipient into the first scan. Model clearance and field readiness need visibly different labels. |
| Escalation and dissent | Ask vs interrupt, time-bound gate, alternate rationale, dissent input and chips, re-raise with new evidence, review history | The fixture models a principled alternative to accepting every AI suggestion. Show the actor and next owner at each step. |
| Field request and receipt | Draft, sending path, queued/pending state, acknowledgement and route-cut action | Distinct stages are appropriate. An acknowledgement in replay currently changes a shared live alert flag. |
| Authority and policy | Standing order vs operator, authority dialog, ICS-205, interrupt budget, optional grounded model | Keep the authority split legible in the proposed action. Scripted timing, simulated receipts and the optional adapter belong in the case study's implementation description. |

[Panel and composer](../commandConsole.ts#L622) · [Decisions](../commandConsole.ts#L1081) · [Acknowledgement handler](../commandConsole.ts#L2436) · [Explanation handler](../commandConsole.ts#L2543) · [Authority model](../talon.ts)

## E. Review, replay and adjacent surfaces

| Component | Review finding |
| --- | --- |
| Mode and clock | Header distinguishes Live, Viewing, Review and Replay. The panel Review tab alone can show a record and enable hindsight while the header says Live. Tie mode, semantic affordances and the data snapshot to the same state. |
| Timeline | Existing marks, head, future region, scrub tip, keyboard arrows/Home/End and exercise playback controls. `TimeScale` intentionally compresses phases nonlinearly. Keep it as a milestone navigator or introduce a clearly labeled linear ruler when comparing elapsed intervals. |
| Review summary | KPIs, decisions, outcome and operator dissent. The decision and exact time are valuable and currently sit behind the dense summary. |
| Hindsight | Forecast correction and later facts. Distinguish what was available at the selected time from information learned after it. Preserve both views when exporting. |
| Exports | JSON, Markdown and digest. Useful for an audit narrative. Review an exported record against its onscreen sequence including expiry, dissent and receipt. |
| Resident and first-responder concepts | Bilingual resident alert and companion acknowledgement surfaces in `docs/artifacts`. They illustrate delivery and response. The source UI feedback uses the simulation and does not validate field adoption. |
| Internal design tools | `tokens.html` for primitives and live specimens, `screens.html` for screen navigation, `harness.html` for terrain bench, anatomy references for handoff. Confirm that any portfolio image comes from the intended build and mode. |

[Review renderer](../commandConsole.ts#L1229) · [Timeline](../commandConsole.ts#L1276) · [Time scaling](../commandConsole.ts#L3044) · [Resident concept](../docs/artifacts/resident-wea.html) · [Token sheet](../tokens.html) · [Screen navigator](../screens.html) · [Terrain harness](../harness.html)

## F. Pixel geometry and responsive behavior

Measured from Chrome in CSS pixels at WUI Plan P-1, with the drawer open and TALON collapsed. Rectangles are `x / y / width / height`. Browser scale was 1 for these measurements. Physical screens and display scaling can produce different apparent text sizes.

| Viewport | Deck | Bay width | Capsule | Decision stack | Drawer |
| --- | --- | ---: | --- | --- | --- |
| 1280 × 800 | 12 / 732 / 1256 / 60 | 250.8 | 1224 / 330 / 44 / 140 | 836 / 68 / 376 / 666 | 12 / 410 / 712 / 320 |
| 1920 × 1080 | 12 / 1012 / 1896 / 60 | 378.8 | 1864 / 470 / 44 / 140 | 1476 / 68 / 376 / 793 | 12 / 690 / 712 / 320 |
| 2560 × 1440 | 12 / 1372 / 2536 / 60 | 506.8 | 2504 / 650 / 44 / 140 | 2116 / 68 / 376 / 793 | 12 / 1050 / 712 / 320 |
| 3840 × 2160 | 12 / 2092 / 3816 / 60 | 762.8 | 3784 / 1010 / 44 / 140 | 3396 / 68 / 376 / 793 | 12 / 1764 / 712 / 320 |

- No horizontal document overflow in these four geometry samples. At 1280 × 800, the decision stack rectangle ends 2 px into the deck's vertical band. Check its scroll and hit area there, especially with the queue open.
- At 1920 × 1080 the top bar measures 1896 × 48 at (12, 12). Map tools start at (12, 72) and measure roughly 111 × 44. In the closed-drawer state the PiP measures 288 × 197 at approximately (12, 815). The first decision option measures 342 × 44, while a sample evidence chip measures 65 × 22. The orb and microphone are 36 × 36 at all tested desktop widths.
- Drawer and decision widths are stable while the map grows. At 4K, a full screen downscaled into a portfolio hero will make the fixed-size detail look far smaller. Pair that image with a native-resolution detail crop.
- At 1280 × 800, the expanded TALON panel and decision stack leave roughly 452 px of unobstructed map width to their left in the Plan capture. The bottom-left gimbal takes additional space in that strip. The proposal remains readable, but the map is harder to use while the operator also inspects TALON's thread.
- Bottom spacing alternates between intentional edge alignment and fixed special cases. The deck is 8 px from the bottom, the drawer sits 2 px above it, and the rail/panel/card assembly uses 12 px seams. Align internal drawer headers and numeric baselines. Review overlap at the intended laptop floor with long content and scrolling.
- The 1280 layout hides deck qualifiers specifically when those qualifiers would help interpret a number. Give high-value context space before adding lower-priority telemetry. No mobile operator layout is defined in the design contract.

[Layout tokens](../console.css#L360) · [Responsive rules](../console.css#L1218) · [Viewport contract](../DESIGN.md#8--viewport-contract--owner-rulings-2026-11-01)

## G. Design system audit

| Layer | Actual values and semantics | Craft assessment |
| --- | --- | --- |
| Primitives | Slate ramp, signal hues, alpha overlays, warm/cool state fills | Neutral substrate makes location and change stand out. Keep hue differences tied to a job. |
| Semantic surfaces | Dark backdrop, raised surface, surfaces for dock, widget and glass, pressed, borders and text levels; daylight porcelain, recessed wells and persistent obsidian capsule | Treat the capsule as the identity anchor through both modes. The stylesheet's final overrides flatten deck and card material, ahead of some documentation. |
| Semantic status | Needs amber, attention/compromised red, done green, working/selected cyan, authored/measured/modeled/inferred provenance labels | Dark TALON cyan and committed route cyan are close in luminance. Placement, marker geometry and labels carry meaning. Verify semantic contrast in final compositing. |
| Plan grammar | Dashed/hollow proposed, solid committed, orange draft, cut/compromised vermilion | Redundant coding is sound. Fixture-pinned colors and map palette precedence have exceptions to the documented mappings. Audit the legend, route rendering and panel swatch together in each theme. |
| Typography | Geist 400/500/600/700. Geist Mono 400/500/600. 11 px micro/badge/chart/harness, 12 caption, 13 body, 15 title, 17 heading, 22 display/readout. Numeric measurements use tabular forms. | Basemap labels and deck caret reach 10 px. Plan countdown renders at 12 px due to the final override. Preserve the distinction between metadata and decisions. Token sheet annotations include earlier values. |
| Spacing and radius | 4/8/12/16/20/24/32/40 px spacing. 4/6/8/10/12 px radii, 11 px deck and pill 999 px. | Good common scaffold. Align geometry on repeated components before tuning the outlines individually. |
| Icons and targets | 16 px main at 1.7 px stroke, 14 small, 12 extra small. Buttons use 32 or 26 px nominal heights, chips 22 px, some segmented options 24 px and gimbal toggles 22 px. Map tools and proposal options reach 44 px. | Tiny actions should have enough visible focus and physical room to select without slipping onto another action. |
| Material | One-pixel seams, glass with roughly 10 px blur and subtle texture, restrained raised surfaces, opaque modes via preferences | Great for over-map surfaces when underlying terrain is quiet. Test high-contrast and daylight for translucency and label readability. |
| Timing and feedback | 120/200/320 ms intervals and ease-out or expo. Reduced motion 80/120/120 ms plus stopped state loops. | Distinguish informational motion from urgency. Verify camera flights, thermal view and tooltips separately from CSS transitions. |
| Layering | 10 map UI, 15 feed, 20 deck, 30 TALON, 40 topbar, 60 popover, 70 toast, 80 modal, 90 boot | Clear stacking ladder. Input ownership and spatial overlap require tests beyond z-index. |
| CSS to map | Computed semantic variables feed the Three.js palette. Engine HUD, shaders, and authored fixtures also define local styling. | Console token conventions are only one part of the map. Capture proof for state coupling across 2D, 3D, daylight, dark and IR. |

Sample calculated text contrast ratios for text levels 1 through 4: dark `#ECEEF2 / #B6BDCB / #9099AC / #8691A4` on `#101218` measures **16.12 / 9.92 / 6.54 / 5.88:1**. Daylight `#0E131B / #4A5565 / #525E70 / #5B6779` on white measures **18.62 / 7.56 / 6.58 / 5.74:1**. These are opaque token pairs. Axe identified one daylight contrast failure on the modeled provenance badge in a widget header. It flagged more dark and daylight elements for manual examination, including over-map text. The token page's contrast examples evaluate against hardcoded dark surfaces even after changing skins. [Register of 418 token declarations](SENTINEL-TOKEN-REGISTER.md) · [Theme and palette bridge](../commandConsole.ts#L262) · [Map overlay style](../terrainEngine.ts#L3861) · [Token sheet](../tokens.html)

## H. Findings to resolve before a flagship walkthrough

| Priority | Finding and evidence | Acceptance condition |
| --- | --- | --- |
| P0 | **Review dismisses a live alert.** At exercise T+116 in Review, Route A shows **Acknowledge**. Activating it dismisses the card from Review and Live at the same head. The handler writes the shared acknowledgement flag. | In both Review and historical Viewing, live acknowledgement is disabled and the receipt state remains identical on return. |
| P1 | **Early or missing data appears definitive.** At triage, the card says perimeter and rate are unknown while Fire & Weather can show 4 ac. Structures can show zero on unavailable projection. Recon can show 100% on missing charge. Probe can show modeled burn as measured. | Every reading has a known source, issue/sample time and units. Unavailable is shown as such. Early future samples remain unavailable until their issue time. |
| P1 | **Explanation can refer to the wrong decision.** The promoted heat-conflict card dispatches a generic `why` command. | Proposal identifier, explanation, map evidence, selected event and counts match for every queued decision. |
| P1 | **Mode boundary is inconsistent.** Panel Review and its hindsight data can be accessed while the console still indicates Live. | Live, historic and review predicates gate shared mutation consistently. Each mode has one visible time and a deterministic return action. |
| P1 | **Chart implies certainty the fixture does not provide.** Fire growth draws an arbitrary widening ±18% band and uses the modeled field for both elapsed and projected series. | Clearly label model history and forecast. Show uncertainty only where a source supplies it. Show model issue or revision as an event. |
| P1 | **Some keyboards reach controls they cannot operate.** Settings switches landed focus but ignored Enter and Space. TALON tabs failed arrow navigation. | Switches work with both keys, tabs move as a group, popovers transfer and restore focus, and global playback leaves focused controls alone. |
| P2 | **Evacuation totals leave the user to reconcile different populations.** 37 households in the proposed order and 345 in warning can appear beside 0 structures within the selected projection horizon. | Explicitly label population and horizon. Keep requested scope, projected exposure and field-confirmed clearance distinct. |
| P2 | **Data density is uneven.** A tall stacked proposal and open thread outweigh the map at laptop width. Resources abbreviates values and deck context disappears. | Keep all critical numbers legible at 1280 and 1920. Compare map safe areas and clip/ellipsis inventory for each drawer. |
| P2 | **Communication success language overstates implementation.** TAK sync is a local UI flag and Hail uses a script. | Every simulated effect is readable as an exercise outcome. UI distinguishes request, receipt and assignment at each stage. |
| P2 | **Design specs have drifted.** Token sheet, DESIGN.md, README phase times and old verification assumptions differ from the runtime. | Current source and a dated browser plate establish the truth for every component shown in the case study. |

[Audit captures and browser measurements](../qa/restored-design-audit/) · [Previous visual audit and reference study](SENTINEL-VISUAL-AUDIT.md)

### Capture set and verification

| Evidence | Browser captures |
| --- | --- |
| WUI watch and detection | [Restored default](../qa/restored-design-audit/00-original-default.png) · [Quiet watch, TALON collapsed](../qa/restored-design-audit/01-watch-dark.png) · [Assessment proposal](../qa/restored-design-audit/02-detection-dark.png) · [Agent status popover](../qa/restored-design-audit/03-agent-popover.png) |
| WUI plan and every deck bay | [Plan P-1](../qa/restored-design-audit/04-plan-dark.png) · [Recon](../qa/restored-design-audit/05-recon.png) · [Fire and weather](../qa/restored-design-audit/06-fire-weather.png) · [Evacuation](../qa/restored-design-audit/07-evacuation.png) · [Resources](../qa/restored-design-audit/08-resources.png) · [Communications](../qa/restored-design-audit/09-comms.png) |
| TALON, replay and breakpoints | [Expanded TALON](../qa/restored-design-audit/10-talon-expanded.png) · [Review](../qa/restored-design-audit/11-review-dark.png) · [1280 plan](../qa/restored-design-audit/12-plan-1280.png) · [1280 TALON](../qa/restored-design-audit/13-expanded-1280.png) · [Daylight plan](../qa/restored-design-audit/14-plan-daylight.png) |
| All other exercises | [Standby](../qa/restored-design-audit/15-standby.png) · [Small incident](../qa/restored-design-audit/16-small.png) · [Containable](../qa/restored-design-audit/17-contain.png) · [Permitted burn](../qa/restored-design-audit/18-permitted.png) |
| Foundations | [Dark token sheet](../qa/restored-design-audit/19-tokens-dark.png) · [Daylight token sheet](../qa/restored-design-audit/20-tokens-daylight.png) · [Browser measurements and targeted checks](../qa/restored-design-audit/measurements.json) |

The TypeScript compile succeeded. The Chrome audit served the installed Three.js version in place of its matching CDN request. All 15 targeted checks passed with zero page errors across the sampled states. The legacy suite recorded passing checks for authorization geometry, lapse, dissent, interrupt budget, sensor and battery failure injects, and rewind. Its older review check aborts when it looks for the former top-level Review control without opening Watch. The browser audit enters Review through Watch. These results do not constitute a complete regression pass. [Legacy verification source](../tools/verify.mjs) · [Observed run](../qa/restored-design-audit/regression.log)

## I. Portfolio presentation and what to do with the audit

The strongest lead image is the **actual dark Live console at Plan P-1** with the restored TALON capsule. Follow it with a readable crop of the recommendation, Encinal hairpin and the comparison. The model predicts 16 minutes to clear Zone 1 on Route A versus 17 on Route B. Route A sends 37 homes through the single-lane hairpin versus 16 on Route B. The modeled advantage and the field dependency are the design story. A frame of the same plan in Review should show proposal time, the human decision and the recorded acknowledgment statuses.

Show the reasoning as a change to the work: the same operator moves from integrating different reports to inspecting one proposed action with evidence, conditions and a named recipient. Treat the 38-minute manual-evacuation figure and the 90-second concept as brief context. Report any observed comparison with the scenario, task, participant pool and measure. Keep the original console's terrain, right-edge TALON and crew-deck identity as the visual reference for subsequent changes. [FlytBase brief](../docs/brief/FlytBase-Problem-Statement-Design-Fusion-S3-PD-and-Branding.md)
